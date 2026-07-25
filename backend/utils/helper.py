import os
from datetime import datetime

def get_project_root():
    return os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def format_timestamp(timestamp):
    if isinstance(timestamp, str):
        return timestamp
    return timestamp.strftime('%Y-%m-%d %H:%M:%S')

def format_bytes(bytes_value):
    for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
        if bytes_value < 1024:
            return f'{round(bytes_value, 2)} {unit}'
        bytes_value /= 1024
    return f'{round(bytes_value, 2)} PB'

def ensure_directory_exists(path):
    if not os.path.exists(path):
        os.makedirs(path)
