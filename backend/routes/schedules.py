from flask import Blueprint, jsonify, request
from services.scheduler_service import SchedulerService

schedules_bp = Blueprint('schedules', __name__)
scheduler_service = SchedulerService()


@schedules_bp.route('/', methods=['GET'])
def get_schedules():
    try:
        return jsonify(scheduler_service.get_all())
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@schedules_bp.route('/', methods=['POST'])
def create_schedule():
    try:
        data = request.get_json() or {}
        schedule = scheduler_service.create(
            name=data['name'],
            source_path=data['source_path'],
            backup_type=data.get('backup_type', 'full'),
            schedule_type=data.get('schedule_type', 'daily'),
            schedule=data.get('schedule'),
            enabled=data.get('enabled', True),
        )
        return jsonify(schedule), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@schedules_bp.route('/<int:schedule_id>', methods=['PUT'])
def update_schedule(schedule_id):
    try:
        data = request.get_json() or {}
        schedule = scheduler_service.update(schedule_id, **data)
        return jsonify(schedule)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@schedules_bp.route('/<int:schedule_id>', methods=['DELETE'])
def delete_schedule(schedule_id):
    try:
        result = scheduler_service.delete(schedule_id)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@schedules_bp.route('/<int:schedule_id>/toggle', methods=['POST'])
def toggle_schedule(schedule_id):
    try:
        data = request.get_json() or {}
        schedule = scheduler_service.toggle(schedule_id, data.get('enabled', True))
        return jsonify(schedule)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
