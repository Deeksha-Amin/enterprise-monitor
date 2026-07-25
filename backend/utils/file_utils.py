import gzip
import hashlib
import io
import json
import os
import shutil
from datetime import datetime

from config.db import get_db_connection
from utils.helper import format_bytes, get_project_root

SKIP_DIRS = {
    'node_modules',
    '.git',
    '.venv',
    '__pycache__',
    'dist',
    'backups',
    'repository_backups',
    'restored_data',
}


def get_default_source_path():
    path = os.path.join(get_project_root(), 'company_data')
    os.makedirs(path, exist_ok=True)
    sample_file = os.path.join(path, 'enterprise_backup_sample.txt')
    if not os.path.exists(sample_file):
        with open(sample_file, 'w', encoding='utf-8') as f:
            f.write(
                f'Enterprise DataProtect Sample Source File\nCreated: {datetime.now().isoformat()}\nStatus: Active'
            )
    return path


def resolve_source_path(path):
    if not path or not str(path).strip():
        return get_default_source_path()
    path_str = str(path).strip()

    if os.path.exists(path_str):
        return os.path.normpath(path_str)

    # Translate WSL paths like /home/deeksha/... -> \\wsl.localhost\Ubuntu\home\deeksha\...
    if path_str.startswith('/home/'):
        wsl_path = r'\\wsl.localhost\Ubuntu' + path_str.replace('/', '\\')
        if os.path.exists(wsl_path):
            return wsl_path
        wsl_alt = r'\\wsl$\Ubuntu' + path_str.replace('/', '\\')
        if os.path.exists(wsl_alt):
            return wsl_alt

    # Translate WSL mount paths like /mnt/c/Users/... -> C:\Users\...
    if path_str.startswith('/mnt/') and len(path_str) > 6 and path_str[6] == '/':
        drive_letter = path_str[5].upper()
        win_path = f"{drive_letter}:{path_str[6:].replace('/', '\\')}"
        if os.path.exists(win_path):
            return win_path

    # Check relative to project root
    rel_project_path = os.path.join(get_project_root(), path_str.lstrip('/\\'))
    if os.path.exists(rel_project_path):
        return rel_project_path

    # Fallback to company_data inside project root if path doesn't exist
    cd_path = get_default_source_path()
    if 'company_data' in path_str or not os.path.exists(path_str):
        return cd_path

    return path_str


def walk_directory(path, skip_dirs=SKIP_DIRS):
    """Walk directory and return file metadata keyed by relative path."""
    files = {}
    path = resolve_source_path(path)
    if not path or not os.path.exists(path):
        return files

    for dirpath, dirnames, filenames in os.walk(path):
        dirnames[:] = [d for d in dirnames if d not in skip_dirs]
        for filename in filenames:
            filepath = os.path.join(dirpath, filename)
            rel_path = os.path.relpath(filepath, path).replace('\\', '/')
            try:
                stat = os.stat(filepath)
                files[rel_path] = {
                    'size': stat.st_size,
                    'mtime': stat.st_mtime,
                    'hash': compute_file_hash(filepath),
                }
            except OSError:
                continue
    return files


def compute_file_hash(filepath, block_size=65536):
    hasher = hashlib.sha256()
    try:
        with open(filepath, 'rb') as f:
            while True:
                chunk = f.read(block_size)
                if not chunk:
                    break
                hasher.update(chunk)
    except OSError:
        return ''
    return hasher.hexdigest()


def count_files_and_folders(path, skip_dirs=SKIP_DIRS):
    file_count = 0
    folder_count = 0
    path = resolve_source_path(path)
    if not path or not os.path.exists(path):
        return 0, 0

    for dirpath, dirnames, filenames in os.walk(path):
        dirnames[:] = [d for d in dirnames if d not in skip_dirs]
        folder_count += len(dirnames)
        file_count += len(filenames)
    return file_count, folder_count


def calculate_directory_size(path, skip_dirs=SKIP_DIRS):
    total = 0
    path = resolve_source_path(path)
    if not path or not os.path.exists(path):
        return 0
    for dirpath, dirnames, filenames in os.walk(path):
        dirnames[:] = [d for d in dirnames if d not in skip_dirs]
        for filename in filenames:
            filepath = os.path.join(dirpath, filename)
            try:
                total += os.path.getsize(filepath)
            except OSError:
                continue
    return total


def estimate_gzip_size(path, skip_dirs=SKIP_DIRS):
    """Estimate compressed size by gzip-compressing file contents in memory."""
    total = 0
    path = resolve_source_path(path)
    if not path or not os.path.exists(path):
        return 0

    for dirpath, dirnames, filenames in os.walk(path):
        dirnames[:] = [d for d in dirnames if d not in skip_dirs]
        for filename in filenames:
            filepath = os.path.join(dirpath, filename)
            try:
                with open(filepath, 'rb') as f:
                    data = f.read()
                buf = io.BytesIO()
                with gzip.GzipFile(fileobj=buf, mode='wb', compresslevel=6) as gz:
                    gz.write(data)

                total += buf.tell()
            except OSError:
                continue
    return total


def compute_backup_checksum(backup_data_path):
    hasher = hashlib.sha256()
    if not os.path.exists(backup_data_path):
        return hasher.hexdigest()

    for dirpath, _, filenames in sorted(os.walk(backup_data_path)):
        for filename in sorted(filenames):
            filepath = os.path.join(dirpath, filename)
            rel = os.path.relpath(filepath, backup_data_path)
            hasher.update(rel.encode())
            try:
                with open(filepath, 'rb') as f:
                    while True:
                        chunk = f.read(65536)
                        if not chunk:
                            break
                        hasher.update(chunk)
            except OSError:
                continue
    return hasher.hexdigest()


def save_manifest(backup_path, manifest):
    manifest_path = os.path.join(backup_path, 'manifest.json')
    with open(manifest_path, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, indent=2)


def load_manifest(backup_path):
    manifest_path = os.path.join(backup_path, 'manifest.json')
    if not os.path.exists(manifest_path):
        return {}
    with open(manifest_path, 'r', encoding='utf-8') as f:
        return json.load(f)


def copy_files(source_path, dest_data_path, files_to_copy):
    """Copy specific relative files from source to backup data directory."""
    copied = 0
    for rel_path in files_to_copy:
        src = os.path.join(source_path, rel_path.replace('/', os.sep))
        dst = os.path.join(dest_data_path, rel_path.replace('/', os.sep))
        if not os.path.exists(src):
            continue
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst)
        copied += 1
    return copied


def copy_all_files(source_path, dest_data_path, skip_dirs=SKIP_DIRS):
    if not os.path.exists(source_path):
        return 0
    os.makedirs(dest_data_path, exist_ok=True)
    count = 0
    for dirpath, dirnames, filenames in os.walk(source_path):
        dirnames[:] = [d for d in dirnames if d not in skip_dirs]
        rel_dir = os.path.relpath(dirpath, source_path)
        if rel_dir == '.':
            rel_dir = ''
        for filename in filenames:
            src = os.path.join(dirpath, filename)
            rel = os.path.join(rel_dir, filename).replace('\\', '/').lstrip('./')
            dst = os.path.join(dest_data_path, rel.replace('/', os.sep))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(src, dst)
            count += 1
    return count


def get_changed_files(current_files, reference_files):
    changed = []
    for rel_path, meta in current_files.items():
        ref = reference_files.get(rel_path)
        if ref is None or ref.get('mtime') != meta['mtime'] or ref.get('size') != meta['size']:
            changed.append(rel_path)
    return changed


def list_backup_files(backup_path):
    """List all files available in a backup (including chained parents)."""
    data_path = os.path.join(backup_path, 'data')
    files = set()
    if os.path.exists(data_path):
        for dirpath, _, filenames in os.walk(data_path):
            for filename in filenames:
                rel = os.path.relpath(os.path.join(dirpath, filename), data_path)
                files.add(rel.replace('\\', '/'))
    return sorted(files)


def restore_files_from_backup(backup_record, backup_path, dest_path, selected_files=None):
    """Restore files from backup chain. Returns count of restored files."""
    chain = _build_backup_chain(backup_record)
    os.makedirs(dest_path, exist_ok=True)
    restored = 0

    for record, path in chain:
        data_path = os.path.join(path, 'data')
        if not os.path.exists(data_path):
            continue
        for dirpath, _, filenames in os.walk(data_path):
            for filename in filenames:
                src = os.path.join(dirpath, filename)
                rel = os.path.relpath(src, data_path).replace('\\', '/')
                if selected_files is not None and rel not in selected_files:
                    continue
                dst = os.path.join(dest_path, rel.replace('/', os.sep))
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                shutil.copy2(src, dst)
                restored += 1

    return restored


def _build_backup_chain(backup_record):
    conn = get_db_connection()
    chain = []
    current = backup_record
    visited = set()

    while current and current['id'] not in visited:
        visited.add(current['id'])
        chain.insert(0, (dict(current), current['path']))
        parent_id = current.get('parent_backup_id') or current.get('full_backup_id')
        if not parent_id or current.get('backup_type') == 'full':
            break
        row = conn.execute('SELECT * FROM backups WHERE id = ?', (parent_id,)).fetchone()
        current = dict(row) if row else None

    conn.close()
    return chain


def format_size_bytes(size_bytes):
    return format_bytes(size_bytes)
