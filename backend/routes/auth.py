from flask import Blueprint, jsonify, request
from services.auth_service import AuthService

auth_bp = Blueprint('auth', __name__)
auth_service = AuthService()


@auth_bp.route('/signup', methods=['POST'])
def signup():
    try:
        data = request.get_json(silent=True) or {}
        email = data.get('email')
        password = data.get('password')
        name = data.get('name')

        result = auth_service.signup(email=email, password=password, name=name)
        return jsonify(result), 201
    except ValueError as ve:
        return jsonify({'error': str(ve)}), 400
    except Exception as e:
        return jsonify({'error': f'Signup failed: {str(e)}'}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json(silent=True) or {}
        email = data.get('email')
        password = data.get('password')

        result = auth_service.login(email=email, password=password)
        return jsonify(result), 200
    except ValueError as ve:
        return jsonify({'error': str(ve)}), 400
    except Exception as e:
        return jsonify({'error': f'Login failed: {str(e)}'}), 500


@auth_bp.route('/google', methods=['POST'])
def google_sso():
    try:
        data = request.get_json(silent=True) or {}
        email = data.get('email')
        name = data.get('name')
        avatar_url = data.get('avatar_url')

        result = auth_service.google_login(email=email, name=name, avatar_url=avatar_url)
        return jsonify(result), 200
    except ValueError as ve:
        return jsonify({'error': str(ve)}), 400
    except Exception as e:
        return jsonify({'error': f'Google authentication failed: {str(e)}'}), 500


@auth_bp.route('/me', methods=['GET'])
def get_me():
    try:
        auth_header = request.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer token_'):
            return jsonify({'user': None})

        try:
            parts = auth_header.split('_')
            user_id = int(parts[1])
            user = auth_service.get_user_by_id(user_id)
            return jsonify({'user': user})
        except Exception:
            return jsonify({'user': None})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

