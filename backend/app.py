import os
import atexit

from apscheduler.schedulers.background import BackgroundScheduler
from flask import Flask, jsonify
from flask_cors import CORS

from config.db import init_db
from routes.metrics import metrics_bp
from routes.alerts import alerts_bp
from routes.backups import backups_bp
from routes.storage import storage_bp
from routes.troubleshoot import troubleshoot_bp
from routes.recovery import recovery_bp
from routes.schedules import schedules_bp
from routes.retention import retention_bp
from routes.dashboard import dashboard_bp
from routes.job_logs import job_logs_bp
from routes.auth import auth_bp
from services.retention_service import RetentionService
from services.scheduler_service import SchedulerService

app = Flask(__name__)
CORS(app)

API_PREFIX = '/api'

app.register_blueprint(metrics_bp, url_prefix=f'{API_PREFIX}/metrics')
app.register_blueprint(alerts_bp, url_prefix=f'{API_PREFIX}/alerts')
app.register_blueprint(backups_bp, url_prefix=f'{API_PREFIX}/backups')
app.register_blueprint(storage_bp, url_prefix=f'{API_PREFIX}/storage')
app.register_blueprint(troubleshoot_bp, url_prefix=f'{API_PREFIX}/troubleshoot')
app.register_blueprint(recovery_bp, url_prefix=f'{API_PREFIX}/recovery')
app.register_blueprint(schedules_bp, url_prefix=f'{API_PREFIX}/schedules')
app.register_blueprint(retention_bp, url_prefix=f'{API_PREFIX}/retention')
app.register_blueprint(dashboard_bp, url_prefix=f'{API_PREFIX}/dashboard')
app.register_blueprint(job_logs_bp, url_prefix=f'{API_PREFIX}/job-logs')
app.register_blueprint(auth_bp, url_prefix=f'{API_PREFIX}/auth')



@app.route('/api/health')
def health_check():
    return jsonify({'status': 'ok'})


retention_service = RetentionService()
scheduler_service = SchedulerService()
cleanup_scheduler = BackgroundScheduler()


def run_retention_cleanup():
    try:
        retention_service.run_cleanup()
    except Exception:
        pass


init_db()
scheduler_service.start(app)
cleanup_scheduler.add_job(run_retention_cleanup, 'interval', hours=6, id='retention_cleanup')
cleanup_scheduler.start()
atexit.register(lambda: cleanup_scheduler.shutdown(wait=False))


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

