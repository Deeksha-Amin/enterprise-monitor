import json
import os
import shutil
from datetime import datetime, timedelta

from config.db import get_db_connection


class RetentionService:
    def get_settings(self):
        conn = get_db_connection()
        row = conn.execute('SELECT * FROM retention_settings WHERE id = 1').fetchone()
        conn.close()
        if not row:
            return {'enabled': False, 'days_to_retain': 30, 'max_backups': 10}
        return {
            'enabled': bool(row['enabled']),
            'days_to_retain': row['days_to_retain'],
            'max_backups': row['max_backups'],
        }

    def update_settings(self, enabled, days_to_retain, max_backups):
        conn = get_db_connection()
        conn.execute(
            '''INSERT INTO retention_settings (id, enabled, days_to_retain, max_backups, updated_at)
               VALUES (1, ?, ?, ?, ?)
               ON CONFLICT(id) DO UPDATE SET
               enabled = excluded.enabled,
               days_to_retain = excluded.days_to_retain,
               max_backups = excluded.max_backups,
               updated_at = excluded.updated_at''',
            (int(enabled), days_to_retain, max_backups, datetime.now().isoformat()),
        )
        conn.commit()
        conn.close()
        return self.get_settings()

    def run_cleanup(self):
        settings = self.get_settings()
        if not settings['enabled']:
            return {'deleted': 0, 'message': 'Retention disabled'}

        conn = get_db_connection()
        deleted = 0
        cutoff = datetime.now() - timedelta(days=settings['days_to_retain'])

        old_backups = conn.execute(
            'SELECT * FROM backups WHERE created_at < ? ORDER BY created_at ASC',
            (cutoff.isoformat(),),
        ).fetchall()

        for backup in old_backups:
            self._delete_backup_record(conn, backup)
            deleted += 1

        all_backups = conn.execute('SELECT * FROM backups ORDER BY created_at DESC').fetchall()
        if len(all_backups) > settings['max_backups']:
            for backup in all_backups[settings['max_backups']:]:
                self._delete_backup_record(conn, backup)
                deleted += 1

        conn.commit()
        conn.close()
        return {'deleted': deleted, 'message': f'Cleaned up {deleted} backup(s)'}

    def _delete_backup_record(self, conn, backup):
        if os.path.exists(backup['path']):
            shutil.rmtree(backup['path'], ignore_errors=True)
        conn.execute('DELETE FROM backup_job_logs WHERE backup_id = ?', (backup['id'],))
        conn.execute('DELETE FROM backups WHERE id = ?', (backup['id'],))
