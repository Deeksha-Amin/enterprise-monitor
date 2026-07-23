from flask import Blueprint, jsonify, request
from services.alert_service import AlertService

alerts_bp = Blueprint('alerts', __name__)
alert_service = AlertService()

@alerts_bp.route('/', methods=['GET'])
def get_alerts():
    try:
        alerts = alert_service.get_all_alerts()
        return jsonify(alerts)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@alerts_bp.route('/<int:alert_id>/resolve', methods=['POST'])
def resolve_alert(alert_id):
    try:
        alert_service.resolve_alert(alert_id)
        return jsonify({'message': 'Alert resolved successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
