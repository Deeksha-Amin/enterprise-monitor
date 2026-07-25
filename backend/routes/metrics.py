from flask import Blueprint, jsonify
from services.monitor_service import get_system_metrics

metrics_bp = Blueprint('metrics', __name__)


@metrics_bp.route('/', methods=['GET'])
def get_metrics():
    data = get_system_metrics()
    return jsonify({
        'cpu': data['cpu'],
        'cpu_trend': 0,
        'memory': data['memory'],
        'memory_trend': 0,
        'disk': data['disk'],
        'disk_trend': 0,
        'network': 0,
    })


@metrics_bp.route('/servers', methods=['GET'])
def get_servers():
    import psutil
    data = get_system_metrics()
    hostname = 'localhost'
    try:
        import socket
        hostname = socket.gethostname()
    except Exception:
        pass

    return jsonify([{
        'id': 1,
        'name': hostname,
        'ip': '127.0.0.1',
        'status': 'online' if data['cpu'] < 90 else 'warning',
        'cpu': data['cpu'],
        'memory': data['memory'],
        'disk': data['disk'],
    }])
