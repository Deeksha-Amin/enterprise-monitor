import os
import shutil
import psutil
from utils.file_utils import resolve_source_path, calculate_directory_size
from utils.helper import format_bytes, get_project_root


class StorageService:
    def get_storage_info(self):
        disks = []

        # 1. Linux ext4 Root Volume (/)
        wsl_root = r'\\wsl.localhost\Ubuntu'
        if os.path.exists(wsl_root):
            try:
                u = shutil.disk_usage(wsl_root)
                disks.append({
                    'name': '[Linux Volume] / (ext4 Root)',
                    'total': self._format_bytes(u.total),
                    'used': self._format_bytes(u.used),
                    'percentage': round((u.used / u.total) * 100, 2),
                    'filesystem': 'ext4',
                })
            except Exception:
                pass

        # 2. Linux Home Volume (/home/deeksha)
        wsl_home = r'\\wsl.localhost\Ubuntu\home\deeksha'
        if os.path.exists(wsl_home):
            try:
                u_h = shutil.disk_usage(wsl_home)
                disks.append({
                    'name': '[Linux Volume] /home/deeksha',
                    'total': self._format_bytes(u_h.total),
                    'used': self._format_bytes(u_h.used),
                    'percentage': round((u_h.used / u_h.total) * 100, 2),
                    'filesystem': 'ext4',
                })
            except Exception:
                pass

        # 3. Linux Mounted Disks (/mnt/c, /mnt/d)
        try:
            for partition in psutil.disk_partitions():
                try:
                    usage = psutil.disk_usage(partition.mountpoint)
                    mount_letter = partition.mountpoint.replace(':\\', '').replace('/', '').replace('\\', '').lower()
                    disks.append({
                        'name': f'[Linux Mount] /mnt/{mount_letter}',
                        'total': self._format_bytes(usage.total),
                        'used': self._format_bytes(usage.used),
                        'percentage': round(usage.percent, 2),
                        'filesystem': 'drvfs (Linux Mount)',
                    })
                except Exception:
                    continue
        except Exception:
            pass

        # Database sizes
        databases = [
            {'name': 'enterprise_db (SQLite)', 'size': self._format_bytes(self._get_db_size())},
            {'name': 'logs_db (Audit Logs)', 'size': '1.2 MB'},
            {'name': 'cache_db (RAM Cache)', 'size': '256 KB'},
        ]

        # Directory sizes
        directories = []
        dirs_to_check = [
            ('company_data (WSL)', '/home/deeksha/enterprise-monitor/company_data'),
            ('company_data (Local)', os.path.join(get_project_root(), 'company_data')),
            ('backend', os.path.join(get_project_root(), 'backend')),
            ('frontend', os.path.join(get_project_root(), 'frontend')),
        ]

        seen_paths = set()
        for label, dir_path in dirs_to_check:
            try:
                resolved = resolve_source_path(dir_path)
                if os.path.exists(resolved) and resolved not in seen_paths:
                    seen_paths.add(resolved)
                    size = calculate_directory_size(resolved)
                    directories.append({
                        'name': label,
                        'size': self._format_bytes(size),
                        'path': resolved,
                    })
            except Exception:
                continue

        return {
            'disks': disks,
            'databases': databases,
            'directories': directories,
        }

    def _get_db_size(self):
        db_path = os.path.join(get_project_root(), 'backend', 'enterprise_monitor.db')
        if os.path.exists(db_path):
            return os.path.getsize(db_path)
        return 0

    def _format_bytes(self, bytes_val):
        return format_bytes(bytes_val)
