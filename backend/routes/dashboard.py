from flask import Blueprint, jsonify, request, Response
from services.dashboard_service import DashboardService

dashboard_bp = Blueprint('dashboard', __name__)
dashboard_service = DashboardService()


@dashboard_bp.route('/health', methods=['GET'])
def get_health_stats():
    try:
        return jsonify(dashboard_service.get_health_stats())
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@dashboard_bp.route('/charts', methods=['GET'])
def get_charts():
    try:
        return jsonify(dashboard_service.get_charts())
    except Exception as e:
        return jsonify({'error': str(e)}), 500
