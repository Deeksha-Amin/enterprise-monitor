import json
from datetime import datetime, timedelta

from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from croniter import croniter

from config.db import get_db_connection
from services.backup_service import BackupService


class SchedulerService:
    SCHEDULE_TYPES = ('daily', 'weekly', 'monthly', 'custom')

    CRON_MAP = {
        'daily': '0 2 * * *',
        'weekly': '0 2 * * 0',
        'monthly': '0 2 1 * *',
    }

    def __init__(self):
        self.backup_service = BackupService()
        self.scheduler = BackgroundScheduler()
        self._job_map = {}

    def start(self, app=None):
        if not self.scheduler.running:
            self.scheduler.start()
        self.reload_schedules()

    def reload_schedules(self):
        for job_id in list(self._job_map.keys()):
            try:
                self.scheduler.remove_job(job_id)
            except Exception:
                pass
        self._job_map.clear()

        conn = get_db_connection()
        schedules = conn.execute('SELECT * FROM backup_schedules WHERE enabled = 1').fetchall()
        conn.close()

        for schedule in schedules:
            self._register_job(dict(schedule))

    def _register_job(self, schedule):
        cron_expr = schedule['schedule']
        if schedule['schedule_type'] in self.CRON_MAP:
            cron_expr = self.CRON_MAP[schedule['schedule_type']]

        job_id = f'backup_schedule_{schedule["id"]}'

        def run_scheduled_backup(sched_id=schedule['id']):
            conn = get_db_connection()
            s = conn.execute('SELECT * FROM backup_schedules WHERE id = ?', (sched_id,)).fetchone()
            if s and s['enabled']:
                try:
                    self.backup_service.create_backup(
                        backup_type=s['backup_type'],
                        source_path=s['source_path'],
                    )
                    next_run = self._compute_next_run(s['schedule_type'], s['schedule'])
                    conn.execute(
                        'UPDATE backup_schedules SET last_run = ?, next_run = ? WHERE id = ?',
                        (datetime.now().isoformat(), next_run, sched_id),
                    )
                    conn.commit()
                except Exception:
                    pass
            conn.close()

        parts = cron_expr.split()
        if len(parts) == 5:
            trigger = CronTrigger(
                minute=parts[0], hour=parts[1], day=parts[2],
                month=parts[3], day_of_week=parts[4],
            )
            self.scheduler.add_job(run_scheduled_backup, trigger, id=job_id, replace_existing=True)
            self._job_map[job_id] = schedule['id']

    def get_all(self):
        conn = get_db_connection()
        rows = conn.execute('SELECT * FROM backup_schedules ORDER BY created_at DESC').fetchall()
        conn.close()
        return [self._format(r) for r in rows]

    def get_by_id(self, schedule_id):
        conn = get_db_connection()
        row = conn.execute('SELECT * FROM backup_schedules WHERE id = ?', (schedule_id,)).fetchone()
        conn.close()
        return self._format(row) if row else None

    def create(self, name, source_path, backup_type='full', schedule_type='daily', schedule=None, enabled=True):
        cron = schedule or self.CRON_MAP.get(schedule_type, '0 2 * * *')
        next_run = self._compute_next_run(schedule_type, cron)

        conn = get_db_connection()
        conn.execute(
            '''INSERT INTO backup_schedules
               (name, source_path, backup_type, schedule_type, schedule, enabled, next_run)
               VALUES (?, ?, ?, ?, ?, ?, ?)''',
            (name, source_path, backup_type, schedule_type, cron, int(enabled), next_run),
        )
        schedule_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
        conn.commit()
        row = conn.execute('SELECT * FROM backup_schedules WHERE id = ?', (schedule_id,)).fetchone()
        conn.commit()
        conn.close()

        self.reload_schedules()
        return self._format(row)

    def update(self, schedule_id, **kwargs):
        conn = get_db_connection()
        row = conn.execute('SELECT * FROM backup_schedules WHERE id = ?', (schedule_id,)).fetchone()
        if not row:
            conn.close()
            raise ValueError('Schedule not found')

        fields = {
            'name': kwargs.get('name', row['name']),
            'source_path': kwargs.get('source_path', row['source_path']),
            'backup_type': kwargs.get('backup_type', row['backup_type']),
            'schedule_type': kwargs.get('schedule_type', row['schedule_type']),
            'schedule': kwargs.get('schedule', row['schedule']),
            'enabled': int(kwargs.get('enabled', row['enabled'])),
        }
        fields['next_run'] = self._compute_next_run(fields['schedule_type'], fields['schedule'])

        conn.execute(
            '''UPDATE backup_schedules SET name=?, source_path=?, backup_type=?,
               schedule_type=?, schedule=?, enabled=?, next_run=? WHERE id=?''',
            (fields['name'], fields['source_path'], fields['backup_type'],
             fields['schedule_type'], fields['schedule'], fields['enabled'],
             fields['next_run'], schedule_id),
        )
        conn.commit()
        updated = conn.execute('SELECT * FROM backup_schedules WHERE id = ?', (schedule_id,)).fetchone()
        conn.commit()
        conn.close()

        self.reload_schedules()
        return self._format(updated)

    def delete(self, schedule_id):
        conn = get_db_connection()
        conn.execute('DELETE FROM backup_schedules WHERE id = ?', (schedule_id,))
        conn.commit()
        conn.close()
        self.reload_schedules()
        return {'success': True}

    def toggle(self, schedule_id, enabled):
        return self.update(schedule_id, enabled=enabled)

    def _compute_next_run(self, schedule_type, cron_expr):
        cron = cron_expr or self.CRON_MAP.get(schedule_type, '0 2 * * *')
        try:
            cron_iter = croniter(cron, datetime.now())
            return cron_iter.get_next(datetime).isoformat()
        except Exception:
            return (datetime.now() + timedelta(days=1)).isoformat()

    def _format(self, row):
        if not row:
            return None
        r = dict(row)
        return {
            'id': r['id'],
            'name': r['name'],
            'source_path': r['source_path'],
            'backup_type': r['backup_type'],
            'schedule_type': r['schedule_type'],
            'schedule': r['schedule'],
            'enabled': bool(r['enabled']),
            'last_run': r.get('last_run'),
            'next_run': r.get('next_run') or self._compute_next_run(r['schedule_type'], r['schedule']),
            'created_at': r.get('created_at'),
        }
