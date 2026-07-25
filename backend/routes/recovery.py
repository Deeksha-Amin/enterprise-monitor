from flask import Blueprint, jsonify, request
from services.restore_service import RestoreService

recovery_bp = Blueprint('recovery', __name__)
restore_service = RestoreService()


@recovery_bp.route('/history', methods=['GET'])
def get_recovery_history():
    try:
        search = request.args.get('search', '')
        status = request.args.get('status', '')
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 10))
        result = restore_service.get_recovery_history(search, status, page, per_page)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@recovery_bp.route('/history/<int:recovery_id>', methods=['DELETE'])
def delete_recovery_record(recovery_id):
    try:
        result = restore_service.delete_recovery_record(recovery_id)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
