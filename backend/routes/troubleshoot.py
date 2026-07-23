from flask import Blueprint, jsonify, request
from services.monitor_service import MonitorService
from utils.linux_commands import LinuxCommands

troubleshoot_bp = Blueprint('troubleshoot', __name__)
monitor_service = MonitorService()
linux_commands = LinuxCommands()

@troubleshoot_bp.route('/', methods=['POST'])
def run_troubleshoot():
    try:
        data = request.get_json()
        check_type = data.get('check_type')
        
        results = []
        
        if check_type == 'disk_space':
            results = linux_commands.check_disk_space()
        elif check_type == 'memory':
            results = linux_commands.check_memory()
        elif check_type == 'cpu':
            results = linux_commands.check_cpu()
        elif check_type == 'services':
            results = linux_commands.check_services()
        elif check_type == 'network':
            results = linux_commands.check_network()
        elif check_type == 'logs':
            results = linux_commands.check_logs()
        else:
            return jsonify({'error': 'Invalid check type'}), 400
            
        return jsonify({'results': results})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
