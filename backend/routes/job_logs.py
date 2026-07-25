from flask import Blueprint, jsonify, request, Response
from services.job_log_service import JobLogService

job_logs_bp = Blueprint('job_logs', __name__)
job_log_service = JobLogService()


@job_logs_bp.route('/', methods=['GET'])
def get_job_logs():
    try:
        search = request.args.get('search', '')
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 20))
        result = job_log_service.get_all(search, page, per_page)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@job_logs_bp.route('/<int:log_id>', methods=['GET'])
def get_job_log(log_id):
    try:
        log = job_log_service.get_by_id(log_id)
        if not log:
            return jsonify({'error': 'Log not found'}), 404
        return jsonify(log)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@job_logs_bp.route('/<int:log_id>/download', methods=['GET'])
def download_job_log(log_id):
    try:
        log_text = job_log_service.download_log(log_id)
        return Response(
            log_text,
            mimetype='text/plain',
            headers={'Content-Disposition': f'attachment; filename=job_log_{log_id}.txt'},
        )
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@job_logs_bp.route('/backup/<int:backup_id>', methods=['GET'])
def get_logs_for_backup(backup_id):
    try:
        logs = job_log_service.get_by_backup_id(backup_id)
        return jsonify(logs)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
