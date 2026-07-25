from datetime import datetime
from config.db import get_db_connection


class AlertService:
    def create_alert(self, title, message, severity='info'):
        conn = get_db_connection()
        try:
            conn.execute(
                'INSERT INTO alerts (title, message, severity) VALUES (?, ?, ?)',
                (title, message, severity),
            )
            conn.commit()
            return {'success': True}
        finally:
            conn.close()

    def get_all_alerts(self):
        conn = get_db_connection()
        try:
            alerts = conn.execute(
                'SELECT * FROM alerts WHERE resolved = 0 OR resolved IS FALSE ORDER BY id DESC'
            ).fetchall()
            return [
                {
                    'id': alert['id'],
                    'title': alert['title'],
                    'message': alert['message'],
                    'severity': alert['severity'],
                    'timestamp': alert['timestamp'],
                    'resolved': bool(alert['resolved']),
                }
                for alert in alerts
            ]
        finally:
            conn.close()

    def resolve_alert(self, alert_id):
        conn = get_db_connection()
        try:
            conn.execute('UPDATE alerts SET resolved = 1 WHERE id = ?', (alert_id,))
            conn.commit()
            return {'success': True}
        finally:
            conn.close()
