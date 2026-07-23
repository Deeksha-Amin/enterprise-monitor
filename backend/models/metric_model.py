from config.db import get_db_connection

class MetricModel:
    @staticmethod
    def create(cpu_usage, memory_usage, disk_usage, network_usage):
        conn = get_db_connection()
        conn.execute(
            'INSERT INTO metrics (cpu_usage, memory_usage, disk_usage, network_usage) VALUES (?, ?, ?, ?)',
            (cpu_usage, memory_usage, disk_usage, network_usage)
        )
        conn.commit()
        conn.close()
    
    @staticmethod
    def get_all(limit=100):
        conn = get_db_connection()
        metrics = conn.execute(
            'SELECT * FROM metrics ORDER BY timestamp DESC LIMIT ?',
            (limit,)
        ).fetchall()
        conn.close()
        return [dict(metric) for metric in metrics]
    
    @staticmethod
    def get_latest():
        conn = get_db_connection()
        metric = conn.execute(
            'SELECT * FROM metrics ORDER BY timestamp DESC LIMIT 1'
        ).fetchone()
        conn.close()
        return dict(metric) if metric else None
