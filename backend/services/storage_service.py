import os
import psutil

class StorageService:
    def get_storage_info(self):
        disk_partitions = psutil.disk_partitions()
        disks = []
        
        for partition in disk_partitions:
            try:
                usage = psutil.disk_usage(partition.mountpoint)
                disks.append({
                    'name': partition.mountpoint,
                    'total': self._format_bytes(usage.total),
                    'used': self._format_bytes(usage.used),
                    'percentage': round(usage.percent, 2)
                })
            except:
                continue
        
        # Get database sizes (simulated)
        databases = [
            {'name': 'enterprise_db', 'size': '2.5 GB'},
            {'name': 'logs_db', 'size': '500 MB'},
            {'name': 'cache_db', 'size': '100 MB'}
        ]
        
        # Get directory sizes
        base_dir = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
        directories = []
        
        dirs_to_check = ['company_data', 'backend', 'frontend', 'scripts']
        for dir_name in dirs_to_check:
            dir_path = os.path.join(base_dir, dir_name)
            if os.path.exists(dir_path):
                size = self._get_dir_size(dir_path)
                directories.append({
                    'name': dir_name,
                    'size': self._format_bytes(size)
                })
        
        return {
            'disks': disks,
            'databases': databases,
            'directories': directories
        }
    
    def _format_bytes(self, bytes):
        for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
            if bytes < 1024:
                return f'{round(bytes, 2)} {unit}'
            bytes /= 1024
        return f'{round(bytes, 2)} PB'
    
    def _get_dir_size(self, path):
        total_size = 0
        for dirpath, dirnames, filenames in os.walk(path):
            for filename in filenames:
                filepath = os.path.join(dirpath, filename)
                try:
                    total_size += os.path.getsize(filepath)
                except:
                    continue
        return total_size
