from flask import Blueprint, jsonify
from services.storage_service import StorageService

storage_bp = Blueprint('storage', __name__)
storage_service = StorageService()

@storage_bp.route('/', methods=['GET'])
def get_storage():
    try:
        storage_info = storage_service.get_storage_info()
        return jsonify(storage_info)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
