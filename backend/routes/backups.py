from flask import Blueprint, jsonify, request, Response, send_file
from services.backup_service import BackupService
from services.restore_service import RestoreService
from services.validation_service import ValidationService
from services.estimation_service import EstimationService
from services.deduplication_service import DeduplicationService

from utils.auth_utils import get_current_user_id

backups_bp = Blueprint('backups', __name__)
backup_service = BackupService()
restore_service = RestoreService()
validation_service = ValidationService()
estimation_service = EstimationService()
dedup_service = DeduplicationService()



@backups_bp.route('/', methods=['GET'])
def get_backups():
    try:
        user_id = get_current_user_id()
        return jsonify(backup_service.get_all_backups(user_id=user_id))
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@backups_bp.route('/', methods=['POST'])
def create_backup():
    try:
        data = request.get_json(silent=True) or {}
        backup_type = data.get('backup_type', 'full')
        source_path = data.get('source_path')
        if not source_path or not str(source_path).strip():
            return jsonify({'error': 'Source path is mandatory to create a backup'}), 400
        user_id = get_current_user_id()
        backup = backup_service.create_backup(backup_type=backup_type, source_path=source_path, user_id=user_id)
        return jsonify(backup)
    except Exception as e:
        return jsonify({'error': str(e)}), 400




@backups_bp.route('/<int:backup_id>', methods=['GET'])
def get_backup(backup_id):
    try:
        backup = backup_service.get_backup_by_id(backup_id)
        if not backup:
            return jsonify({'error': 'Backup not found'}), 404
        return jsonify(backup)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@backups_bp.route('/<int:backup_id>', methods=['DELETE'])
def delete_backup(backup_id):
    try:
        result = backup_service.delete_backup(backup_id)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@backups_bp.route('/<int:backup_id>/restore', methods=['POST'])
def restore_backup(backup_id):
    try:
        data = request.get_json(silent=True) or {}
        result = restore_service.restore_backup(
            backup_id,
            restore_path=data.get('restore_path'),
            restore_type=data.get('restore_type', 'full'),
            selected_files=data.get('selected_files'),
            previous_recovery_id=data.get('previous_recovery_id'),
        )

        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@backups_bp.route('/<int:backup_id>/contents', methods=['GET'])
def get_backup_contents(backup_id):
    try:
        contents = backup_service.get_backup_contents(backup_id)
        return jsonify(contents)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@backups_bp.route('/<int:backup_id>/download', methods=['GET'])
def download_backup_archive(backup_id):
    try:
        archive_path = backup_service.create_backup_zip(backup_id)
        return send_file(archive_path, as_attachment=True)
    except Exception as e:
        return jsonify({'error': str(e)}), 400



@backups_bp.route('/validate', methods=['POST'])
def validate_source():
    try:
        data = request.get_json(silent=True) or {}
        source_path = data.get('source_path')
        if not source_path or not str(source_path).strip():
            return jsonify({'error': 'Source path is mandatory'}), 400
        result = validation_service.validate_source(source_path)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@backups_bp.route('/<int:backup_id>/validate', methods=['POST'])
def validate_backup(backup_id):
    try:
        result = validation_service.validate_backup(backup_id)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@backups_bp.route('/estimate', methods=['POST'])
def estimate_backup():
    try:
        data = request.get_json(silent=True) or {}
        source_path = data.get('source_path')
        if not source_path or not str(source_path).strip():
            return jsonify({'error': 'Source path is mandatory'}), 400
        result = estimation_service.estimate(source_path)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@backups_bp.route('/deduplication', methods=['POST'])
def deduplication_report():
    try:
        data = request.get_json(silent=True) or {}
        source_path = data.get('source_path')
        if not source_path or not str(source_path).strip():
            return jsonify({'error': 'Source path is mandatory'}), 400
        result = dedup_service.analyze(source_path)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 400

