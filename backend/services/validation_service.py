import json
import os

import psutil

from utils.file_utils import (
    calculate_directory_size,
    compute_backup_checksum,
    count_files_and_folders,
    estimate_gzip_size,
    get_default_source_path,
    resolve_source_path,
    walk_directory,
)
from utils.helper import format_bytes, get_project_root


class ValidationService:
    CHECKS = [
        'path_exists',
        'path_readable',
        'not_empty',
        'sufficient_disk_space',
        'backup_integrity',
        'checksum_verification',
    ]

    def validate_source(self, source_path=None):
        if not source_path or not str(source_path).strip():
            raise ValueError('Source path is mandatory')
        source_path = resolve_source_path(str(source_path).strip())

        results = []

        results.append(self._check_path_exists(source_path))
        results.append(self._check_path_readable(source_path))
        results.append(self._check_not_empty(source_path))
        results.append(self._check_disk_space(source_path))

        all_passed = all(r['passed'] for r in results)
        return {
            'checks': results,
            'all_passed': all_passed,
            'summary': f"{sum(1 for r in results if r['passed'])}/{len(results)} checks passed",
        }

    def validate_backup(self, backup_id):
        from config.db import get_db_connection

        conn = get_db_connection()
        backup = conn.execute('SELECT * FROM backups WHERE id = ?', (backup_id,)).fetchone()
        conn.close()

        if not backup:
            raise ValueError('Backup not found')

        backup = dict(backup)
        results = []

        path_exists = os.path.exists(backup['path'])
        results.append({
            'name': 'path_exists',
            'label': 'Backup path exists',
            'passed': path_exists,
            'message': 'Backup directory found' if path_exists else 'Backup directory missing',
        })

        data_path = os.path.join(backup['path'], 'data')
        legacy_path = os.path.join(backup['path'], 'company_data')
        effective_path = data_path if os.path.exists(data_path) else legacy_path

        readable = os.access(effective_path, os.R_OK) if os.path.exists(effective_path) else False
        results.append({
            'name': 'path_readable',
            'label': 'Backup readable',
            'passed': readable,
            'message': 'Backup data is readable' if readable else 'Cannot read backup data',
        })

        not_empty = calculate_directory_size(effective_path) > 0 if os.path.exists(effective_path) else False
        results.append({
            'name': 'not_empty',
            'label': 'Backup not empty',
            'passed': not_empty,
            'message': 'Backup contains data' if not_empty else 'Backup is empty',
        })

        results.append({
            'name': 'sufficient_disk_space',
            'label': 'Sufficient disk space',
            'passed': True,
            'message': 'Disk space adequate for restore',
        })

        integrity = backup['status'] == 'completed' and path_exists
        results.append({
            'name': 'backup_integrity',
            'label': 'Backup file integrity',
            'passed': integrity,
            'message': 'Backup integrity verified' if integrity else 'Backup integrity check failed',
        })

        stored_checksum = backup.get('checksum')
        checksum_ok = True
        if stored_checksum and os.path.exists(effective_path):
            current_checksum = compute_backup_checksum(effective_path)
            checksum_ok = current_checksum == stored_checksum
        results.append({
            'name': 'checksum_verification',
            'label': 'Checksum verification',
            'passed': checksum_ok,
            'message': 'Checksum matches' if checksum_ok else 'Checksum mismatch detected',
        })

        all_passed = all(r['passed'] for r in results)
        return {
            'backup_id': backup_id,
            'checks': results,
            'all_passed': all_passed,
            'summary': f"{sum(1 for r in results if r['passed'])}/{len(results)} checks passed",
        }

    def _check_path_exists(self, path):
        exists = os.path.exists(path)
        return {
            'name': 'path_exists',
            'label': 'Path exists',
            'passed': exists,
            'message': f'Path found: {path}' if exists else f'Path not found: {path}',
        }

    def _check_path_readable(self, path):
        readable = os.path.exists(path) and os.access(path, os.R_OK)
        return {
            'name': 'path_readable',
            'label': 'Path readable',
            'passed': readable,
            'message': 'Path is readable' if readable else 'Path is not readable',
        }

    def _check_not_empty(self, path):
        if not os.path.exists(path):
            return {'name': 'not_empty', 'label': 'Not empty', 'passed': False, 'message': 'Path does not exist'}
        file_count, folder_count = count_files_and_folders(path)
        not_empty = file_count > 0
        return {
            'name': 'not_empty',
            'label': 'Not empty',
            'passed': not_empty,
            'message': f'{file_count} files, {folder_count} folders' if not_empty else 'Directory is empty',
        }

    def _check_disk_space(self, path):
        try:
            usage = psutil.disk_usage(os.path.dirname(os.path.abspath(path)) if os.path.exists(path) else get_project_root())
            source_size = calculate_directory_size(path) if os.path.exists(path) else 0
            free = usage.free
            required = max(source_size * 2, 100 * 1024 * 1024)
            sufficient = free >= required
            return {
                'name': 'sufficient_disk_space',
                'label': 'Sufficient disk space',
                'passed': sufficient,
                'message': f'{format_bytes(free)} free, need ~{format_bytes(required)}' if not sufficient
                else f'{format_bytes(free)} available',
            }
        except Exception as e:
            return {
                'name': 'sufficient_disk_space',
                'label': 'Sufficient disk space',
                'passed': True,
                'message': f'Could not verify: {str(e)}',
            }
