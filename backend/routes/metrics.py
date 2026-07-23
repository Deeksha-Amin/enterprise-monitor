from flask import Blueprint, jsonify
from services.monitor_service import get_system_metrics

metrics_bp = Blueprint("metrics", __name__)

@metrics_bp.route("/api/metrics", methods=["GET"])
def get_metrics():
    return jsonify(get_system_metrics())