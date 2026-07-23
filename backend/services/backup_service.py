import os
import shutil
from datetime import datetime
from config.db import get_db_connection

class BackupService:
    def __init__(self):
        self.backup_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'backups')
        os.makedirs(self.backup_dir, exist_ok=True)
    
    def create_backup(self):
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        backup_name = f'backup_{timestamp}'
        backup_path = os.path.join(self.backup_dir, backup_name)
        
        try:
            # Create backup directory
            os.makedirs(backup_path, exist_ok=True)
            
            # Backup company data
            source_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'company_data')
            if os.path.exists(source_dir):
                dest_dir = os.path.join(backup_path, 'company_data')
                shutil.copytree(source_dir, dest_dir)
            
            # Save to database
            conn = get_db_connection()
            conn.execute(
                'INSERT INTO backups (name, path, size, status) VALUES (?, ?, ?, ?)',
                (backup_name, backup_path, 'Calculating...', 'in_progress')
            )
            backup_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
            conn.commit()
            conn.close()
            
            # Calculate size
            size = self._calculate_size(backup_path)
            
            # Update database
            conn = get_db_connection()
            conn.execute(
                'UPDATE backups SET size = ?, status = ? WHERE id = ?',
                (size, 'completed', backup_id)
            )
            conn.commit()
            conn.close()
            
            return {
                'id': backup_id,
                'name': backup_name,
                'path': backup_path,
                'size': size,
                'status': 'completed',
                'date': timestamp
            }
        except Exception as e:
            # Update status to failed
            conn = get_db_connection()
            conn.execute(
                'UPDATE backups SET status = ? WHERE name = ?',
                ('failed', backup_name)
            )
            conn.commit()
            conn.close()
            raise e
    
    def get_all_backups(self):
        conn = get_db_connection()
        backups = conn.execute('SELECT * FROM backups ORDER BY created_at DESC').fetchall()
        conn.close()
        
        return [{
            'id': backup['id'],
            'name': backup['name'],
            'path': backup['path'],
            'size': backup['size'],
            'status': backup['status'],
            'date': backup['created_at']
        } for backup in backups]
    
    def _calculate_size(self, path):
        total_size = 0
        for dirpath, dirnames, filenames in os.walk(path):
            for filename in filenames:
                filepath = os.path.join(dirpath, filename)
                total_size += os.path.getsize(filepath)
        
        # Convert to human readable format
        for unit in ['B', 'KB', 'MB', 'GB']:
            if total_size < 1024:
                return f'{round(total_size, 2)} {unit}'
            total_size /= 1024
        return f'{round(total_size, 2)} TB'
