from flask import Blueprint, jsonify, request
from services.retention_service import RetentionService

retention_bp = Blueprint('retention', __name__)
retention_service = RetentionService()


@retention_bp.route('/', methods=['GET'])
def get_retention_settings():
    try:
        return jsonify(retention_service.get_settings())
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@retention_bp.route('/', methods=['PUT'])
def update_retention_settings():
    try:
        data = request.get_json() or {}
        settings = retention_service.update_settings(
            enabled=data.get('enabled', False),
            days_to_retain=data.get('days_to_retain', 30),
            max_backups=data.get('max_backups', 10),
        )
        return jsonify(settings)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@retention_bp.route('/cleanup', methods=['POST'])
def run_cleanup():
    try:
        result = retention_service.run_cleanup()
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
