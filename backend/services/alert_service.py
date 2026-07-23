from datetime import datetime
from config.db import get_db_connection

class AlertService:
    def create_alert(self, title, message, severity='info'):
        conn = get_db_connection()
        conn.execute(
            'INSERT INTO alerts (title, message, severity) VALUES (?, ?, ?)',
            (title, message, severity)
        )
        conn.commit()
        conn.close()
    
    def get_all_alerts(self):
        conn = get_db_connection()
        alerts = conn.execute(
            'SELECT * FROM alerts WHERE resolved = FALSE ORDER BY timestamp DESC'
        ).fetchall()
        conn.close()
        
        return [{
            'id': alert['id'],
            'title': alert['title'],
            'message': alert['message'],
            'severity': alert['severity'],
            'timestamp': alert['timestamp']
        } for alert in alerts]
    
    def resolve_alert(self, alert_id):
        conn = get_db_connection()
        conn.execute(
            'UPDATE alerts SET resolved = TRUE WHERE id = ?',
            (alert_id,)
        )
        conn.commit()
        conn.close()
