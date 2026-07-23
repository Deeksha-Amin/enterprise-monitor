from config.db import get_db_connection

class BackupModel:
    @staticmethod
    def create(name, path, size, status):
        conn = get_db_connection()
        conn.execute(
            'INSERT INTO backups (name, path, size, status) VALUES (?, ?, ?, ?)',
            (name, path, size, status)
        )
        conn.commit()
        backup_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
        conn.close()
        return backup_id
    
    @staticmethod
    def get_all():
        conn = get_db_connection()
        backups = conn.execute(
            'SELECT * FROM backups ORDER BY created_at DESC'
        ).fetchall()
        conn.close()
        return [dict(backup) for backup in backups]
    
    @staticmethod
    def get_by_id(backup_id):
        conn = get_db_connection()
        backup = conn.execute(
            'SELECT * FROM backups WHERE id = ?',
            (backup_id,)
        ).fetchone()
        conn.close()
        return dict(backup) if backup else None
    
    @staticmethod
    def update_status(backup_id, status):
        conn = get_db_connection()
        conn.execute(
            'UPDATE backups SET status = ? WHERE id = ?',
            (status, backup_id)
        )
        conn.commit()
        conn.close()
