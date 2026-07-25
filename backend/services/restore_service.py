import json
import os
import shutil
from datetime import datetime

from config.db import get_db_connection
from utils.file_utils import get_default_source_path, restore_files_from_backup
from utils.helper import get_project_root


class RestoreService:
    RESTORE_TYPES = ('full', 'file', 'folder')

    def restore_backup(self, backup_id, restore_path=None, restore_type='full', selected_files=None, previous_recovery_id=None):
        conn = get_db_connection()
        backup = conn.execute('SELECT * FROM backups WHERE id = ?', (backup_id,)).fetchone()

        if not backup:
            conn.close()
            raise ValueError('Backup not found')

        backup = dict(backup)
        backup_path = backup['path']

        if not os.path.exists(backup_path):
            conn.close()
            raise ValueError('Backup file not found on disk')

        restore_path = restore_path or get_default_source_path()
        restore_type = restore_type or 'full'

        try:
            if restore_type == 'full':
                files_restored = self._full_restore(backup, backup_path, restore_path)
            elif restore_type == 'file':
                if not selected_files:
                    raise ValueError('No files selected for restore')
                files_restored = restore_files_from_backup(backup, backup_path, restore_path, selected_files)
            elif restore_type == 'folder':
                if not selected_files:
                    raise ValueError('No folder selected for restore')
                folder_files = self._expand_folder_files(backup_id, selected_files[0])
                files_restored = restore_files_from_backup(backup, backup_path, restore_path, folder_files)
            else:
                raise ValueError(f'Invalid restore type: {restore_type}')

            # ON SUCCESS ONLY: Auto-delete the previous failed recovery record
            if previous_recovery_id:
                conn.execute('DELETE FROM recovery_history WHERE id = ?', (previous_recovery_id,))
            else:
                conn.execute("DELETE FROM recovery_history WHERE backup_id = ? AND status = 'failed'", (backup_id,))

            self._record_recovery(conn, backup, restore_path, restore_type, 'success', files_restored)
            conn.commit()
            conn.close()

            return {
                'success': True,
                'message': f'Backup {backup["name"]} restored successfully',
                'files_restored': files_restored,
                'restore_type': restore_type,
            }
        except Exception as e:
            # On failure: Do NOT delete previous failed record, log the failed attempt
            self._record_recovery(conn, backup, restore_path, restore_type, 'failed', 0, str(e))
            conn.commit()
            conn.close()
            return {
                'success': False,
                'message': f'Failed to restore backup: {str(e)}',
                'files_restored': 0,
            }

    def delete_recovery_record(self, recovery_id):
        conn = get_db_connection()
        conn.execute('DELETE FROM recovery_history WHERE id = ?', (recovery_id,))
        conn.commit()
        conn.close()
        return {'success': True, 'message': f'Recovery record {recovery_id} deleted'}

    def _full_restore(self, backup, backup_path, restore_path):
        # Legacy path support
        legacy_source = os.path.join(backup_path, 'company_data')
        data_source = os.path.join(backup_path, 'data')

        if backup.get('backup_type') == 'full' and os.path.exists(legacy_source) and not os.path.exists(data_source):
            if os.path.exists(restore_path):
                shutil.rmtree(restore_path)
            shutil.copytree(legacy_source, restore_path)
            return sum(len(f) for _, _, f in os.walk(restore_path))

        if os.path.exists(restore_path):
            shutil.rmtree(restore_path)
        os.makedirs(restore_path, exist_ok=True)
        return restore_files_from_backup(backup, backup_path, restore_path)

    def _expand_folder_files(self, backup_id, folder_path):
        from services.backup_service import BackupService
        contents = BackupService().get_backup_contents(backup_id)
        prefix = folder_path.rstrip('/') + '/'
        return [f['path'] for f in contents['files']
                if f['path'] == folder_path.rstrip('/') or f['path'].startswith(prefix)]

    def _record_recovery(self, conn, backup, restore_path, restore_type, status, files_restored, message=''):
        conn.execute(
            '''INSERT INTO recovery_history
               (backup_id, backup_name, backup_type, restore_path, restore_type, status, files_restored, message)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
            (backup['id'], backup['name'], backup.get('backup_type', 'full'),
             restore_path, restore_type, status, files_restored, message),
        )

    def get_recovery_history(self, search='', status='', page=1, per_page=10):
        conn = get_db_connection()
        query = 'SELECT * FROM recovery_history WHERE 1=1'
        params = []

        if search:
            query += ' AND (backup_name LIKE ? OR restore_path LIKE ?)'
            params.extend([f'%{search}%', f'%{search}%'])
        if status:
            query += ' AND status = ?'
            params.append(status)

        count_query = query.replace('SELECT *', 'SELECT COUNT(*)')
        total = conn.execute(count_query, params).fetchone()[0]

        query += ' ORDER BY restored_at DESC LIMIT ? OFFSET ?'
        offset = (page - 1) * per_page
        params.extend([per_page, offset])

        rows = conn.execute(query, params).fetchall()
        conn.close()

        return {
            'items': [self._format_recovery(r) for r in rows],
            'total': total,
            'page': page,
            'per_page': per_page,
            'total_pages': max(1, (total + per_page - 1) // per_page),
        }

    def _format_recovery(self, row):
        r = dict(row)
        return {
            'id': r['id'],
            'backup_id': r['backup_id'],
            'backup_name': r['backup_name'],
            'backup_type': r.get('backup_type', 'full'),
            'restore_path': r['restore_path'],
            'restore_type': r.get('restore_type', 'full'),
            'restored_at': r['restored_at'],
            'status': r['status'],
            'files_restored': r.get('files_restored', 0),
            'message': r.get('message', ''),
        }
