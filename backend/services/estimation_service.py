from utils.file_utils import (
    calculate_directory_size,
    count_files_and_folders,
    estimate_gzip_size,
    get_default_source_path,
    resolve_source_path,
)
from utils.helper import format_bytes


class EstimationService:
    def estimate(self, source_path=None):
        if not source_path or not str(source_path).strip():
            raise ValueError('Source path is mandatory')
        resolved_path = resolve_source_path(str(source_path).strip())

        file_count, folder_count = count_files_and_folders(resolved_path)
        original_size = calculate_directory_size(resolved_path)
        compressed_size = estimate_gzip_size(resolved_path) if original_size > 0 else 0
        compression_ratio = round(original_size / compressed_size, 2) if compressed_size > 0 else 1.0

        return {
            'source_path': source_path,
            'resolved_path': resolved_path,
            'file_count': file_count,
            'folder_count': folder_count,
            'total_bytes': original_size,
            'estimated_size': original_size,
            'estimated_size_formatted': format_bytes(original_size),
            'estimated_compressed_size': compressed_size,
            'estimated_compressed_size_formatted': format_bytes(compressed_size),
            'estimated_compression_ratio': compression_ratio,
        }
