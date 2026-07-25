import hashlib
import json
import secrets
from config.db import get_db_connection


class AuthService:
    def _hash_password(self, password):
        return hashlib.sha256(password.encode('utf-8')).hexdigest()

    def signup(self, email, password, name=None):
        if not email or not str(email).strip():
            raise ValueError('Email address is mandatory')
        if not password or len(str(password)) < 4:
            raise ValueError('Password must be at least 4 characters long')

        email = str(email).strip().lower()
        name = (name or email.split('@')[0]).strip()
        pwd_hash = self._hash_password(password)

        conn = get_db_connection()
        try:
            existing = conn.execute('SELECT id FROM users WHERE email = ?', (email,)).fetchone()
            if existing:
                raise ValueError('An account with this email already exists')

            conn.execute(
                '''INSERT INTO users (email, password_hash, name, provider, avatar_url)
                   VALUES (?, ?, ?, ?, ?)''',
                (email, pwd_hash, name, 'email', f'https://ui-avatars.com/api/?name={name}&background=2563eb&color=fff'),
            )
            user_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
            conn.commit()

            user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
            return self._format_user_with_token(user)
        finally:
            conn.close()

    def login(self, email, password):
        if not email or not password:
            raise ValueError('Email and password are required')

        email = str(email).strip().lower()
        pwd_hash = self._hash_password(password)

        conn = get_db_connection()
        try:
            user = conn.execute(
                'SELECT * FROM users WHERE email = ? AND password_hash = ?',
                (email, pwd_hash),
            ).fetchone()

            if not user:
                raise ValueError('Invalid email or password')

            return self._format_user_with_token(user)
        finally:
            conn.close()

    def google_login(self, email, name=None, avatar_url=None):
        if not email:
            raise ValueError('Google account email is required')

        email = str(email).strip().lower()
        name = name or email.split('@')[0]
        avatar = avatar_url or f'https://ui-avatars.com/api/?name={name}&background=ea4335&color=fff'

        conn = get_db_connection()
        try:
            user = conn.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
            if not user:
                conn.execute(
                    '''INSERT INTO users (email, name, provider, avatar_url)
                       VALUES (?, ?, ?, ?)''',
                    (email, name, 'google', avatar),
                )
                user_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
                conn.commit()
                user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
            else:
                # Update avatar if missing
                conn.execute(
                    'UPDATE users SET avatar_url = ? WHERE id = ?',
                    (avatar, user['id']),
                )
                conn.commit()
                user = conn.execute('SELECT * FROM users WHERE id = ?', (user['id'],)).fetchone()

            return self._format_user_with_token(user)
        finally:
            conn.close()

    def get_user_by_id(self, user_id):
        conn = get_db_connection()
        try:
            user = conn.execute('SELECT id, email, name, provider, avatar_url, created_at FROM users WHERE id = ?', (user_id,)).fetchone()
            if not user:
                return None
            return dict(user)
        finally:
            conn.close()

    def _format_user_with_token(self, user_row):
        u = dict(user_row)
        token = f'token_{u["id"]}_{secrets.token_hex(8)}'
        return {
            'user': {
                'id': u['id'],
                'email': u['email'],
                'name': u['name'],
                'provider': u['provider'],
                'avatar_url': u.get('avatar_url'),
                'created_at': u['created_at'],
            },
            'token': token,
        }
