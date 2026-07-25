from datetime import datetime, timedelta

from config.db import get_db_connection
from utils.helper import format_bytes


class DashboardService:
    def get_health_stats(self):
        conn = get_db_connection()

        total_backups = conn.execute('SELECT COUNT(*) FROM backups').fetchone()[0]
        successful = conn.execute("SELECT COUNT(*) FROM backups WHERE status = 'completed'").fetchone()[0]
        failed = conn.execute("SELECT COUNT(*) FROM backups WHERE status = 'failed'").fetchone()[0]
        scheduled = conn.execute('SELECT COUNT(*) FROM backup_schedules WHERE enabled = 1').fetchone()[0]
        total_restores = conn.execute('SELECT COUNT(*) FROM recovery_history').fetchone()[0]
        failed_restores = conn.execute("SELECT COUNT(*) FROM recovery_history WHERE status = 'failed'").fetchone()[0]

        compression_row = conn.execute(
            'SELECT SUM(original_size) as orig, SUM(compressed_size) as comp FROM backups WHERE status = "completed"'
        ).fetchone()
        orig = compression_row['orig'] or 0
        comp = compression_row['comp'] or 0
        compression_savings = max(0, orig - comp)

        storage_saved = conn.execute(
            'SELECT SUM(original_size * storage_saved_percent / 100.0) FROM backups WHERE backup_type != "full"'
        ).fetchone()[0] or 0

        conn.close()

        return {
            'total_backups': total_backups,
            'successful_backups': successful,
            'failed_backups': failed,
            'scheduled_backups': scheduled,
            'total_restores': total_restores,
            'failed_restores': failed_restores,
            'compression_savings': compression_savings,
            'compression_savings_formatted': format_bytes(compression_savings),
            'deduplication_savings': storage_saved,
            'deduplication_savings_formatted': format_bytes(storage_saved),
            'total_storage_saved': compression_savings + storage_saved,
            'total_storage_saved_formatted': format_bytes(compression_savings + storage_saved),
        }

    def get_charts(self):
        conn = get_db_connection()
        today = datetime.now()

        backups_per_day = []
        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            day_str = day.strftime('%Y-%m-%d')
            count = conn.execute(
                "SELECT COUNT(*) FROM backups WHERE date(created_at) = ?",
                (day_str,),
            ).fetchone()[0]
            backups_per_day.append({'date': day.strftime('%b %d'), 'count': count})

        restore_activity = []
        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            day_str = day.strftime('%Y-%m-%d')
            count = conn.execute(
                "SELECT COUNT(*) FROM recovery_history WHERE date(restored_at) = ?",
                (day_str,),
            ).fetchone()[0]
            restore_activity.append({'date': day.strftime('%b %d'), 'count': count})

        savings_trend = []
        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            day_str = day.strftime('%Y-%m-%d')
            row = conn.execute(
                '''SELECT SUM(original_size - compressed_size) as saved
                   FROM backups WHERE date(created_at) = ? AND status = 'completed' ''',
                (day_str,),
            ).fetchone()
            saved = row['saved'] or 0
            savings_trend.append({'date': day.strftime('%b %d'), 'saved_mb': round(saved / (1024 * 1024), 2)})

        conn.close()

        return {
            'backups_per_day': backups_per_day,
            'restore_activity': restore_activity,
            'storage_savings_trend': savings_trend,
        }
