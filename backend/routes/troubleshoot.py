from flask import Blueprint, jsonify, request
from utils.linux_commands import LinuxCommands

troubleshoot_bp = Blueprint('troubleshoot', __name__)
linux_commands = LinuxCommands()


@troubleshoot_bp.route('/', methods=['POST'])
def run_troubleshoot():
    try:
        data = request.get_json()
        check_type = data.get('check_type')

        check_map = {
            'disk_space': linux_commands.check_disk_space,
            'memory': linux_commands.check_memory,
            'cpu': linux_commands.check_cpu,
            'services': linux_commands.check_services,
            'network': linux_commands.check_network,
            'logs': linux_commands.check_logs,
        }

        if check_type not in check_map:
            return jsonify({'error': 'Invalid check type'}), 400

        results = check_map[check_type]()
        return jsonify({'results': results})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
