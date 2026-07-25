import json
from datetime import datetime, timedelta

from config.db import get_db_connection
from utils.helper import format_bytes


class JobLogService:
    def create_log(
        self,
        backup_id,
        backup_name,
        start_time,
        end_time,
        duration_seconds,
        files_processed,
        errors,
        log_text,
        user_id=1,
    ):
        conn = get_db_connection()
        try:
            conn.execute(
                '''INSERT INTO backup_job_logs
                   (backup_id, backup_name, start_time, end_time, duration_seconds,
                    files_processed, errors, log_text, user_id)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''',
                (
                    backup_id,
                    backup_name,
                    start_time,
                    end_time,
                    duration_seconds,
                    files_processed,
                    json.dumps(errors),
                    log_text,
                    user_id,
                ),
            )
            conn.commit()
        finally:
            conn.close()

    def get_all(self, search='', page=1, per_page=20, user_id=None):
        conn = get_db_connection()
        query = 'SELECT * FROM backup_job_logs WHERE 1=1'
        params = []

        if user_id:
            query += ' AND user_id = ?'
            params.append(user_id)

        if search:
            query += ' AND (backup_name LIKE ? OR log_text LIKE ?)'
            params.extend([f'%{search}%', f'%{search}%'])

        count_q = query.replace('SELECT *', 'SELECT COUNT(*)')
        total = conn.execute(count_q, params).fetchone()[0]

        query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
        offset = (page - 1) * per_page
        params.extend([per_page, offset])

        rows = conn.execute(query, params).fetchall()
        conn.close()

        return {
            'items': [self._format(r) for r in rows],
            'total': total,
            'page': page,
            'per_page': per_page,
        }

    def get_by_id(self, log_id):
        conn = get_db_connection()
        row = conn.execute('SELECT * FROM backup_job_logs WHERE id = ?', (log_id,)).fetchone()
        conn.close()
        return self._format(row) if row else None

    def get_by_backup_id(self, backup_id):
        conn = get_db_connection()
        rows = conn.execute(
            'SELECT * FROM backup_job_logs WHERE backup_id = ? ORDER BY created_at DESC',
            (backup_id,),
        ).fetchall()
        conn.close()
        return [self._format(r) for r in rows]

    def download_log(self, log_id):
        log = self.get_by_id(log_id)
        if not log:
            raise ValueError('Log not found')
        return log['log_text']

    def _format(self, row):
        if not row:
            return None
        r = dict(row)
        errors = r.get('errors', '[]')
        if isinstance(errors, str):
            try:
                errors = json.loads(errors)
            except json.JSONDecodeError:
                errors = []
        return {
            'id': r['id'],
            'backup_id': r.get('backup_id'),
            'backup_name': r['backup_name'],
            'start_time': r.get('start_time'),
            'end_time': r.get('end_time'),
            'duration_seconds': r.get('duration_seconds', 0),
            'duration_formatted': f"{r.get('duration_seconds', 0):.1f}s",
            'files_processed': r.get('files_processed', 0),
            'errors': errors,
            'error_count': len(errors),
            'log_text': r.get('log_text', ''),
            'created_at': r.get('created_at'),
        }
