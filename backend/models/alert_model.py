from config.db import get_db_connection

class AlertModel:
    @staticmethod
    def create(title, message, severity):
        conn = get_db_connection()
        conn.execute(
            'INSERT INTO alerts (title, message, severity) VALUES (?, ?, ?)',
            (title, message, severity)
        )
        conn.commit()
        conn.close()
    
    @staticmethod
    def get_all(unresolved_only=True):
        conn = get_db_connection()
        if unresolved_only:
            alerts = conn.execute(
                'SELECT * FROM alerts WHERE resolved = FALSE ORDER BY timestamp DESC'
            ).fetchall()
        else:
            alerts = conn.execute(
                'SELECT * FROM alerts ORDER BY timestamp DESC'
            ).fetchall()
        conn.close()
        return [dict(alert) for alert in alerts]
    
    @staticmethod
    def resolve(alert_id):
        conn = get_db_connection()
        conn.execute(
            'UPDATE alerts SET resolved = TRUE WHERE id = ?',
            (alert_id,)
        )
        conn.commit()
        conn.close()
