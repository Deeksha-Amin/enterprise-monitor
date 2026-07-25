"""Safe SQLite schema migrations — adds missing columns/tables without breaking existing data."""

MIGRATIONS = [
    {
        'version': 1,
        'description': 'Add advanced backup columns',
        'backup_columns': [
            ('backup_type', "TEXT DEFAULT 'full'"),
            ('parent_backup_id', 'INTEGER'),
            ('full_backup_id', 'INTEGER'),
            ('changed_files', 'INTEGER DEFAULT 0'),
            ('original_size', 'REAL DEFAULT 0'),
            ('compressed_size', 'REAL DEFAULT 0'),
            ('storage_saved_percent', 'REAL DEFAULT 0'),
            ('source_path', 'TEXT'),
            ('checksum', 'TEXT'),
            ('file_count', 'INTEGER DEFAULT 0'),
        ],
    },
    {
        'version': 2,
        'description': 'Create backup_job_logs table',
        'create_tables': [
            '''CREATE TABLE IF NOT EXISTS backup_job_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                backup_id INTEGER,
                backup_name TEXT NOT NULL,
                start_time DATETIME,
                end_time DATETIME,
                duration_seconds REAL DEFAULT 0,
                files_processed INTEGER DEFAULT 0,
                errors TEXT DEFAULT '[]',
                log_text TEXT DEFAULT '',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (backup_id) REFERENCES backups(id)
            )''',
        ],
    },
    {
        'version': 3,
        'description': 'Create recovery_history table',
        'create_tables': [
            '''CREATE TABLE IF NOT EXISTS recovery_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                backup_id INTEGER,
                backup_name TEXT NOT NULL,
                backup_type TEXT DEFAULT 'full',
                restore_path TEXT NOT NULL,
                restore_type TEXT DEFAULT 'full',
                restored_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                status TEXT NOT NULL,
                files_restored INTEGER DEFAULT 0,
                message TEXT DEFAULT '',
                FOREIGN KEY (backup_id) REFERENCES backups(id)
            )''',
        ],
    },
    {
        'version': 4,
        'description': 'Create retention_settings and backup_schedules tables',
        'create_tables': [
            '''CREATE TABLE IF NOT EXISTS retention_settings (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                enabled INTEGER DEFAULT 0,
                days_to_retain INTEGER DEFAULT 30,
                max_backups INTEGER DEFAULT 10,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )''',
            '''CREATE TABLE IF NOT EXISTS backup_schedules (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                source_path TEXT NOT NULL,
                backup_type TEXT DEFAULT 'full',
                schedule_type TEXT DEFAULT 'daily',
                schedule TEXT NOT NULL,
                enabled INTEGER DEFAULT 1,
                last_run DATETIME,
                next_run DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )''',
        ],
    },
    {
        'version': 5,
        'description': 'Create schema_migrations tracking table',
        'create_tables': [
            '''CREATE TABLE IF NOT EXISTS schema_migrations (
                version INTEGER PRIMARY KEY,
                description TEXT,
                applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )''',
        ],
    },
    {
        'version': 6,
        'description': 'Create users table for email/password and Google authentication',
        'create_tables': [
            '''CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT,
                name TEXT,
                provider TEXT DEFAULT 'email',
                avatar_url TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )''',
        ],
    },
]



def _column_exists(cursor, table, column):
    cursor.execute(f'PRAGMA table_info({table})')
    return any(row[1] == column for row in cursor.fetchall())


def _table_exists(cursor, table):
    cursor.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name=?",
        (table,),
    )
    return cursor.fetchone() is not None


def run_migrations(conn):
    cursor = conn.cursor()

    if not _table_exists(cursor, 'schema_migrations'):
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS schema_migrations (
                version INTEGER PRIMARY KEY,
                description TEXT,
                applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')

    cursor.execute('SELECT version FROM schema_migrations')
    applied = {row[0] for row in cursor.fetchall()}

    for migration in MIGRATIONS:
        version = migration['version']
        if version in applied:
            continue

        for table_sql in migration.get('create_tables', []):
            cursor.execute(table_sql)

        for column, col_type in migration.get('backup_columns', []):
            if not _column_exists(cursor, 'backups', column):
                cursor.execute(f'ALTER TABLE backups ADD COLUMN {column} {col_type}')

        cursor.execute(
            'INSERT OR IGNORE INTO schema_migrations (version, description) VALUES (?, ?)',
            (version, migration['description']),
        )

    if not cursor.execute('SELECT id FROM retention_settings WHERE id = 1').fetchone():
        cursor.execute(
            'INSERT INTO retention_settings (id, enabled, days_to_retain, max_backups) VALUES (1, 0, 30, 10)'
        )

    # Ensure user_id column exists on user-scoped tables
    for table in ['backups', 'recovery_history', 'backup_schedules', 'backup_job_logs']:
        if _table_exists(cursor, table) and not _column_exists(cursor, table, 'user_id'):
            try:
                cursor.execute(f'ALTER TABLE {table} ADD COLUMN user_id INTEGER DEFAULT 1')
            except Exception:
                pass

    conn.commit()


