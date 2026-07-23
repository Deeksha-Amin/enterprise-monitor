from flask import Blueprint, jsonify, request
from services.backup_service import BackupService
from services.restore_service import RestoreService

backups_bp = Blueprint('backups', __name__)
backup_service = BackupService()
restore_service = RestoreService()

@backups_bp.route('/', methods=['GET'])
def get_backups():
    try:
        backups = backup_service.get_all_backups()
        return jsonify(backups)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@backups_bp.route('/', methods=['POST'])
def create_backup():
    try:
        backup = backup_service.create_backup()
        return jsonify(backup)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@backups_bp.route('/<int:backup_id>/restore', methods=['POST'])
def restore_backup(backup_id):
    try:
        result = restore_service.restore_backup(backup_id)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
