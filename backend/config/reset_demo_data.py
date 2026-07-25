import os
import shutil
import sqlite3


def reset_data():
    project_root = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    db_path = os.path.join(project_root, 'backend', 'enterprise_monitor.db')

    # 1. Clean up backup folders on disk
    folders_to_clean = [
        os.path.join(project_root, 'repository_backups'),
        os.path.join(project_root, 'backend', 'backups'),
        os.path.join(project_root, 'backend', 'restored_data'),
    ]

    for folder in folders_to_clean:
        if os.path.exists(folder):
            print(f"Cleaning directory: {folder}")
            shutil.rmtree(folder, ignore_errors=True)
            os.makedirs(folder, exist_ok=True)

    # 2. Reset test data in SQLite database
    if os.path.exists(db_path):
        conn = sqlite3.connect(db_path)
        tables_to_clear = [
            'backups',
            'recovery_history',
            'backup_job_logs',
            'alerts',
            'backup_schedules',
        ]
        for table in tables_to_clear:
            try:
                conn.execute(f"DELETE FROM {table}")
                print(f"Cleared database table: {table}")
            except sqlite3.OperationalError:
                pass
        conn.commit()
        conn.close()

    print("✅ Test data successfully cleared! Platform is fresh and ready for deployment.")


if __name__ == '__main__':
    reset_data()
