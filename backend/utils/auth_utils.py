from flask import request


def get_current_user_id():
    """Extracts the logged-in user ID from the Authorization Bearer header.

    Returns 1 as default fallback if unauthenticated.
    """
    auth_header = request.headers.get('Authorization', '')
    if auth_header.startswith('Bearer token_'):
        try:
            parts = auth_header.split('_')
            if len(parts) >= 2:
                return int(parts[1])
        except (ValueError, IndexError):
            pass
    return 1
