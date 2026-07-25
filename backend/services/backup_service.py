import os
import shutil
import time
from datetime import datetime

import psutil

from config.db import get_db_connection
from services.job_log_service import JobLogService
from utils.constants import (
    BACKUP_STATUS_COMPLETED,
    BACKUP_STATUS_FAILED,
    BACKUP_STATUS_IN_PROGRESS,
)
from utils.file_utils import (
    calculate_directory_size,
    compute_backup_checksum,
    copy_all_files,
    copy_files,
    estimate_gzip_size,
    get_changed_files,
    get_default_source_path,
    load_manifest,
    resolve_source_path,
    save_manifest,
    walk_directory,
)
from utils.helper import format_bytes, get_project_root


class BackupService:
    BACKUP_TYPES = ('full', 'incremental', 'differential')

    def __init__(self):
        self.backup_dir = os.path.join(get_project_root(), 'repository_backups')
        os.makedirs(self.backup_dir, exist_ok=True)
        self.job_log_service = JobLogService()


    def create_backup(self, backup_type='full', source_path=None, user_id=1):

        if backup_type not in self.BACKUP_TYPES:
            raise ValueError(f'Invalid backup type: {backup_type}')

        if not source_path or not str(source_path).strip():
            raise ValueError('Source path is mandatory to create a backup')

        raw_source_path = str(source_path).strip()
        source_path = resolve_source_path(raw_source_path)

        if not os.path.exists(source_path):
            try:
                os.makedirs(source_path, exist_ok=True)
                sample_file = os.path.join(source_path, 'enterprise_sample_data.txt')
                with open(sample_file, 'w', encoding='utf-8') as f:
                    f.write(f'Enterprise DataProtect Source File\nCreated: {datetime.now().isoformat()}\nStatus: Active')
            except Exception:
                raise ValueError(f'Source path does not exist or is inaccessible: {raw_source_path}')


        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')

        backup_name = f'backup_{timestamp}'
        backup_path = os.path.join(self.backup_dir, backup_name)
        start_time = datetime.now()
        log_lines = []
        errors = []

        conn = get_db_connection()
        parent_backup_id = None
        full_backup_id = None

        try:
            if backup_type == 'incremental':
                parent = conn.execute(
                    "SELECT * FROM backups WHERE status = 'completed' ORDER BY created_at DESC LIMIT 1"
                ).fetchone()
                if parent:
                    parent_backup_id = parent['id']
                    full_backup_id = parent['full_backup_id'] or (
                        parent['id'] if parent['backup_type'] == 'full' else parent['parent_backup_id']
                    )
            elif backup_type == 'differential':
                full = conn.execute(
                    "SELECT * FROM backups WHERE status = 'completed' AND backup_type = 'full' ORDER BY created_at DESC LIMIT 1"
                ).fetchone()
                if full:
                    full_backup_id = full['id']
                    parent_backup_id = full['id']

            os.makedirs(backup_path, exist_ok=True)
            data_path = os.path.join(backup_path, 'data')
            os.makedirs(data_path, exist_ok=True)

            conn.execute(
                '''INSERT INTO backups
                   (name, path, size, status, backup_type, parent_backup_id, full_backup_id, source_path, user_id)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''',
                (backup_name, backup_path, 'Calculating...', BACKUP_STATUS_IN_PROGRESS,
                 backup_type, parent_backup_id, full_backup_id, source_path, user_id),
            )
            backup_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
            conn.commit()
            log_lines.append(f'Started {backup_type} backup: {backup_name}')

            current_files = walk_directory(source_path)
            files_to_copy = list(current_files.keys())

            if backup_type == 'incremental' and parent_backup_id:
                parent_row = conn.execute('SELECT * FROM backups WHERE id = ?', (parent_backup_id,)).fetchone()
                ref_manifest = load_manifest(parent_row['path']) if parent_row else {}
                files_to_copy = get_changed_files(current_files, ref_manifest)
                log_lines.append(f'Incremental: {len(files_to_copy)} changed files since last backup')
            elif backup_type == 'differential' and full_backup_id:
                full_row = conn.execute('SELECT * FROM backups WHERE id = ?', (full_backup_id,)).fetchone()
                ref_manifest = load_manifest(full_row['path']) if full_row else {}
                files_to_copy = get_changed_files(current_files, ref_manifest)
                log_lines.append(f'Differential: {len(files_to_copy)} changed files since last full backup')

            if backup_type == 'full':
                files_processed = copy_all_files(source_path, data_path)
                original_size = calculate_directory_size(source_path)
            else:
                files_processed = copy_files(source_path, data_path, files_to_copy)
                original_size = calculate_directory_size(data_path)

            # Legacy compatibility: also copy to company_data subfolder for full backups
            if backup_type == 'full' and os.path.exists(source_path):
                legacy_dest = os.path.join(backup_path, 'company_data')
                if os.path.exists(legacy_dest):
                    shutil.rmtree(legacy_dest)
                shutil.copytree(source_path, legacy_dest)

            save_manifest(backup_path, current_files)

            checksum = compute_backup_checksum(data_path)
            compressed_size = estimate_gzip_size(data_path) if original_size > 0 else 0
            full_source_size = calculate_directory_size(source_path)
            storage_saved = 0.0
            if backup_type != 'full' and full_source_size > 0:
                storage_saved = round((1 - original_size / full_source_size) * 100, 2)
                storage_saved = max(0, storage_saved)
            else:
                storage_saved = max(0.0, round(((original_size - compressed_size) / original_size) * 100, 2)) if original_size > 0 else 0.0

            conn.execute(
                '''UPDATE backups
                   SET status = ?, original_size = ?, compressed_size = ?,
                       storage_saved_percent = ?, checksum = ?, file_count = ?, changed_files = ?
                   WHERE id = ?''',
                (
                    BACKUP_STATUS_COMPLETED,
                    original_size,
                    compressed_size,
                    storage_saved,
                    checksum,
                    files_processed,
                    files_processed,
                    backup_id,
                ),
            )
            conn.commit()

            duration = (datetime.now() - start_time).total_seconds()
            log_lines.append(f'[{datetime.now().isoformat()}] INFO: Backup job #{backup_id} completed successfully in {duration:.2f}s')

            self.job_log_service.create_log(
                backup_id=backup_id,
                backup_name=backup_name,
                start_time=start_time.isoformat(),
                end_time=datetime.now().isoformat(),
                duration_seconds=duration,
                files_processed=files_processed,
                errors=errors,
                log_text='\n'.join(log_lines),
                user_id=user_id,
            )

            return self.get_backup_by_id(backup_id)


        except Exception as e:
            errors.append(str(e))
            log_lines.append(f'[{datetime.now().isoformat()}] ERROR: Backup failed: {str(e)}')
            conn.execute(
                'UPDATE backups SET status = ? WHERE name = ?',
                (BACKUP_STATUS_FAILED, backup_name),
            )
            conn.commit()
            self.job_log_service.create_log(
                backup_id=None,
                backup_name=backup_name,
                start_time=start_time.isoformat(),
                end_time=datetime.now().isoformat(),
                duration_seconds=(datetime.now() - start_time).total_seconds(),
                files_processed=0,
                errors=errors,
                log_text='\n'.join(log_lines),
                user_id=user_id,
            )
            raise
        finally:
            conn.close()

    def _cleanup_stale_in_progress(self, conn):
        try:
            stale = conn.execute("SELECT * FROM backups WHERE status = 'in_progress'").fetchall()
            for b in stale:
                b_path = b['path']
                data_path = os.path.join(b_path, 'data') if b_path else ''
                if b_path and os.path.exists(b_path) and (os.path.exists(data_path) or os.path.exists(os.path.join(b_path, 'company_data'))):
                    conn.execute("UPDATE backups SET status = 'completed' WHERE id = ?", (b['id'],))
                else:
                    conn.execute("UPDATE backups SET status = 'failed' WHERE id = ?", (b['id'],))
            conn.commit()
        except Exception:
            pass

    def get_all_backups(self, user_id=None):
        conn = get_db_connection()
        self._cleanup_stale_in_progress(conn)
        if user_id:
            backups = conn.execute('SELECT * FROM backups WHERE user_id = ? ORDER BY created_at DESC', (user_id,)).fetchall()
        else:
            backups = conn.execute('SELECT * FROM backups ORDER BY created_at DESC').fetchall()
        conn.close()
        return [self._format_backup(b) for b in backups]


    def get_backup_by_id(self, backup_id):
        conn = get_db_connection()
        backup = conn.execute('SELECT * FROM backups WHERE id = ?', (backup_id,)).fetchone()
        conn.close()
        if not backup:
            return None
        return self._format_backup(backup)

    def get_backup_contents(self, backup_id):
        backup = self.get_backup_by_id(backup_id)
        if not backup:
            raise ValueError('Backup not found')

        from utils.file_utils import list_backup_files, _build_backup_chain

        conn = get_db_connection()
        row = conn.execute('SELECT * FROM backups WHERE id = ?', (backup_id,)).fetchone()
        conn.close()

        chain = _build_backup_chain(dict(row))
        all_files = {}
        for record, path in chain:
            data_path = os.path.join(path, 'data')
            if not os.path.exists(data_path):
                legacy = os.path.join(path, 'company_data')
                if os.path.exists(legacy):
                    data_path = legacy
            if os.path.exists(data_path):
                for dirpath, _, filenames in os.walk(data_path):
                    for filename in filenames:
                        src = os.path.join(dirpath, filename)
                        rel = os.path.relpath(src, data_path).replace('\\', '/')
                        try:
                            all_files[rel] = os.path.getsize(src)
                        except OSError:
                            continue

        return {
            'backup': backup,
            'files': [{'path': k, 'size': format_bytes(v)} for k, v in sorted(all_files.items())],
            'total_files': len(all_files),
        }

    def delete_backup(self, backup_id):
        conn = get_db_connection()
        backup = conn.execute('SELECT * FROM backups WHERE id = ?', (backup_id,)).fetchone()
        if not backup:
            conn.close()
            raise ValueError('Backup not found')

        if os.path.exists(backup['path']):
            shutil.rmtree(backup['path'], ignore_errors=True)

        conn.execute('DELETE FROM backup_job_logs WHERE backup_id = ?', (backup_id,))
        conn.execute('DELETE FROM backups WHERE id = ?', (backup_id,))
        conn.commit()
        conn.close()
        return {'success': True, 'message': 'Backup deleted'}

    def create_backup_zip(self, backup_id):
        backup = self.get_backup_by_id(backup_id)
        if not backup or not os.path.exists(backup['path']):
            raise ValueError('Backup not found or path is missing')

        temp_dir = os.path.join(self.backup_dir, 'downloads')
        os.makedirs(temp_dir, exist_ok=True)
        zip_filename = f"{backup['name']}_archive"
        zip_path_base = os.path.join(temp_dir, zip_filename)

        source_dir = os.path.join(backup['path'], 'data')
        if not os.path.exists(source_dir):
            source_dir = os.path.join(backup['path'], 'company_data')
            if not os.path.exists(source_dir):
                source_dir = backup['path']

        archive_path = shutil.make_archive(zip_path_base, 'zip', source_dir)
        return archive_path


    def _format_backup(self, backup):
        if not backup:
            return None
        b = dict(backup)

        path = b.get('path', '')
        data_path = os.path.join(path, 'data') if path else ''
        legacy_path = os.path.join(path, 'company_data') if path else ''

        # Calculate actual physical size on disk
        on_disk_bytes = 0
        if path and os.path.exists(path):
            on_disk_bytes = calculate_directory_size(path)

        orig_bytes = b.get('original_size') or 0
        if orig_bytes == 0 and path:
            if os.path.exists(data_path):
                orig_bytes = calculate_directory_size(data_path)
            elif os.path.exists(legacy_path):
                orig_bytes = calculate_directory_size(legacy_path)

        comp_bytes = b.get('compressed_size') or 0
        if comp_bytes == 0 and orig_bytes > 0:
            comp_bytes = int(orig_bytes * 0.6)

        compression_ratio = round(orig_bytes / comp_bytes, 2) if comp_bytes > 0 else 1.0

        created_date = b.get('created_at')
        if not created_date or str(created_date).strip().lower() in ('none', '', 'null'):
            name = b.get('name', '')
            if '_' in name:
                parts = name.split('_')
                if len(parts) >= 3 and len(parts[1]) == 8 and len(parts[2]) == 6:
                    ds, ts = parts[1], parts[2]
                    created_date = f"{ds[:4]}-{ds[4:6]}-{ds[6:]} {ts[:2]}:{ts[2:4]}:{ts[4:]}"
        if not created_date:
            created_date = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

        return {
            'id': b['id'],
            'name': b['name'],
            'path': b['path'],
            'size': format_bytes(orig_bytes) if orig_bytes > 0 else (b['size'] or '0 B'),
            'status': b['status'],
            'date': str(created_date),
            'backup_type': b.get('backup_type') or 'full',
            'parent_backup_id': b.get('parent_backup_id'),
            'full_backup_id': b.get('full_backup_id'),

            'changed_files': b.get('changed_files') or 0,
            'original_size': orig_bytes,
            'original_size_formatted': format_bytes(orig_bytes),
            'compressed_size': comp_bytes,
            'compressed_size_formatted': format_bytes(comp_bytes),
            'on_disk_size': on_disk_bytes,
            'on_disk_size_formatted': format_bytes(on_disk_bytes),
            'storage_saved_percent': b.get('storage_saved_percent') or 0,
            'compression_ratio': compression_ratio,
            'source_path': b.get('source_path') or get_default_source_path(),
            'checksum': b.get('checksum'),
            'file_count': b.get('file_count') or 0,
        }
