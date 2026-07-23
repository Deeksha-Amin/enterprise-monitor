import os
import shutil
from config.db import get_db_connection

class RestoreService:
    def restore_backup(self, backup_id):
        conn = get_db_connection()
        backup = conn.execute('SELECT * FROM backups WHERE id = ?', (backup_id,)).fetchone()
        conn.close()
        
        if not backup:
            raise Exception('Backup not found')
        
        backup_path = backup['path']
        
        if not os.path.exists(backup_path):
            raise Exception('Backup file not found on disk')
        
        try:
            # Restore company data
            source_dir = os.path.join(backup_path, 'company_data')
            dest_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'company_data')
            
            if os.path.exists(source_dir):
                # Remove existing directory
                if os.path.exists(dest_dir):
                    shutil.rmtree(dest_dir)
                # Restore from backup
                shutil.copytree(source_dir, dest_dir)
            
            return {
                'success': True,
                'message': f'Backup {backup["name"]} restored successfully'
            }
        except Exception as e:
            return {
                'success': False,
                'message': f'Failed to restore backup: {str(e)}'
            }
