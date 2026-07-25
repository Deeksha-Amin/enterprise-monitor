from utils.file_utils import get_default_source_path, walk_directory
from utils.helper import format_bytes


class DeduplicationService:
    def analyze(self, source_path=None):
        if not source_path or not str(source_path).strip():
            raise ValueError('Source path is mandatory')
        source_path = str(source_path).strip()

        files = walk_directory(source_path)

        hash_map = {}
        duplicates = []
        total_duplicate_size = 0

        for rel_path, meta in files.items():
            file_hash = meta.get('hash')
            if not file_hash:
                continue
            if file_hash in hash_map:
                original = hash_map[file_hash]
                duplicates.append({
                    'original': original,
                    'duplicate': rel_path,
                    'size': meta['size'],
                    'size_formatted': format_bytes(meta['size']),
                    'hash': file_hash[:16] + '...',
                })
                total_duplicate_size += meta['size']
            else:
                hash_map[file_hash] = rel_path

        total_size = sum(m['size'] for m in files.values())
        potential_savings = total_duplicate_size
        savings_percent = round((potential_savings / total_size) * 100, 2) if total_size > 0 else 0

        return {
            'source_path': source_path,
            'files_scanned': len(files),
            'duplicates_found': len(duplicates),
            'duplicate_size': total_duplicate_size,
            'duplicate_size_formatted': format_bytes(total_duplicate_size),
            'potential_savings': potential_savings,
            'potential_savings_formatted': format_bytes(potential_savings),
            'savings_percent': savings_percent,
            'duplicates': duplicates[:100],
        }
