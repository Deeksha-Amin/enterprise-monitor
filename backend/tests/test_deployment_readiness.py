import sys
import os
import json
import urllib.request
import urllib.error

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

BASE_URL = 'http://127.0.0.1:5000/api'

def run_tests():
    print("==================================================")
    print("ENTERPRISE DATAPROTECT - PRE-DEPLOYMENT TEST SUITE")
    print("==================================================\n")

    passed = 0
    failed = 0

    def test(name, fn):
        nonlocal passed, failed
        print(f"[TEST] {name} ...", end=" ")
        try:
            fn()
            print("PASSED")
            passed += 1
        except Exception as e:
            print(f"FAILED ({str(e)})")
            failed += 1

    # 1. Health Endpoint
    def test_health():
        req = urllib.request.urlopen(f"{BASE_URL}/health")
        data = json.loads(req.read().decode('utf-8'))
        assert data.get('status') == 'ok', "Health check status not ok"

    test("1. Platform Health Check Endpoint (/api/health)", test_health)

    # 2. Auth Endpoints
    auth_token = None
    user_email = f"testuser_{os.urandom(4).hex()}@example.com"
    
    def test_signup():
        nonlocal user_email
        payload = json.dumps({
            "name": "Deployment Tester",
            "email": user_email,
            "password": "SecurePassword123!"
        }).encode('utf-8')
        req = urllib.request.Request(
            f"{BASE_URL}/auth/signup",
            data=payload,
            headers={'Content-Type': 'application/json'}
        )
        res = urllib.request.urlopen(req)
        assert res.status in (200, 201), f"Unexpected status {res.status}"

    test("2. User Registration API (/api/auth/signup)", test_signup)

    def test_login():
        nonlocal auth_token, user_email
        payload = json.dumps({
            "email": user_email,
            "password": "SecurePassword123!"
        }).encode('utf-8')
        req = urllib.request.Request(
            f"{BASE_URL}/auth/login",
            data=payload,
            headers={'Content-Type': 'application/json'}
        )
        res = urllib.request.urlopen(req)
        data = json.loads(res.read().decode('utf-8'))
        assert 'token' in data, "Token missing in login response"
        auth_token = data['token']

    test("3. User Login & Token Issuance (/api/auth/login)", test_login)

    def test_get_me():
        nonlocal auth_token
        req = urllib.request.Request(
            f"{BASE_URL}/auth/me",
            headers={'Authorization': f"Bearer {auth_token}"}
        )
        res = urllib.request.urlopen(req)
        data = json.loads(res.read().decode('utf-8'))
        assert data.get('user') is not None, "User profile not returned"
        assert data['user']['email'] == user_email, "User email mismatch"

    test("4. Authenticated User Profile Retrieval (/api/auth/me)", test_get_me)

    # 3. Source Path Validation & Estimation
    def test_validate_path():
        payload = json.dumps({"source_path": "company_data"}).encode('utf-8')
        req = urllib.request.Request(
            f"{BASE_URL}/backups/validate",
            data=payload,
            headers={'Content-Type': 'application/json'}
        )
        res = urllib.request.urlopen(req)
        data = json.loads(res.read().decode('utf-8'))
        assert data.get('all_passed') is True, "Pre-backup path validation failed"

    test("5. Pre-Backup Path Validation Engine (/api/backups/validate)", test_validate_path)

    def test_estimate_backup():
        payload = json.dumps({"source_path": "company_data"}).encode('utf-8')
        req = urllib.request.Request(
            f"{BASE_URL}/backups/estimate",
            data=payload,
            headers={'Content-Type': 'application/json'}
        )
        res = urllib.request.urlopen(req)
        data = json.loads(res.read().decode('utf-8'))
        assert 'total_bytes' in data, "Total bytes missing in estimate"

    test("6. Pre-Backup Size Estimation Engine (/api/backups/estimate)", test_estimate_backup)

    # 4. Backup Execution Suite (Full, Incremental, Differential)
    created_backup_id = None

    def test_create_full_backup():
        nonlocal created_backup_id, auth_token
        payload = json.dumps({
            "backup_type": "full",
            "source_path": "company_data"
        }).encode('utf-8')
        req = urllib.request.Request(
            f"{BASE_URL}/backups/",
            data=payload,
            headers={
                'Content-Type': 'application/json',
                'Authorization': f"Bearer {auth_token}"
            }
        )
        res = urllib.request.urlopen(req)
        data = json.loads(res.read().decode('utf-8'))
        assert data.get('status') == 'completed', f"Backup failed with status {data.get('status')}"
        assert data.get('backup_type') == 'full', "Backup type mismatch"
        created_backup_id = data['id']

    test("7. Full Backup Execution Engine (/api/backups/)", test_create_full_backup)

    def test_create_incremental_backup():
        nonlocal auth_token
        payload = json.dumps({
            "backup_type": "incremental",
            "source_path": "company_data"
        }).encode('utf-8')
        req = urllib.request.Request(
            f"{BASE_URL}/backups/",
            data=payload,
            headers={
                'Content-Type': 'application/json',
                'Authorization': f"Bearer {auth_token}"
            }
        )
        res = urllib.request.urlopen(req)
        data = json.loads(res.read().decode('utf-8'))
        assert data.get('status') == 'completed', f"Incremental backup failed with status {data.get('status')}"
        assert data.get('backup_type') == 'incremental', "Backup type mismatch"

    test("8. Incremental Delta Backup Engine (/api/backups/)", test_create_incremental_backup)

    def test_get_backup_contents():
        nonlocal created_backup_id
        req = urllib.request.urlopen(f"{BASE_URL}/backups/{created_backup_id}/contents")
        data = json.loads(req.read().decode('utf-8'))
        assert 'files' in data, "Backup contents files array missing"

    test("9. Backup Manifest & File Contents Reader (/api/backups/<id>/contents)", test_get_backup_contents)

    def test_download_archive():
        nonlocal created_backup_id
        req = urllib.request.urlopen(f"{BASE_URL}/backups/{created_backup_id}/download")
        content = req.read()
        assert len(content) > 0, "Downloaded archive binary content empty"

    test("10. 1-Click Backup Archive Stream Download (/api/backups/<id>/download)", test_download_archive)

    # 5. Restore & Recovery Suite
    def test_restore_backup():
        nonlocal created_backup_id
        payload = json.dumps({
            "restore_type": "full"
        }).encode('utf-8')
        req = urllib.request.Request(
            f"{BASE_URL}/backups/{created_backup_id}/restore",
            data=payload,
            headers={'Content-Type': 'application/json'}
        )
        res = urllib.request.urlopen(req)
        data = json.loads(res.read().decode('utf-8'))
        assert data.get('success') is True, f"Restore failed: {data.get('message')}"

    test("11. 1-Click Recovery & Restore Engine (/api/backups/<id>/restore)", test_restore_backup)

    def test_recovery_history():
        req = urllib.request.urlopen(f"{BASE_URL}/recovery/history")
        data = json.loads(req.read().decode('utf-8'))
        assert 'items' in data, "Items missing in recovery history response"
        assert len(data['items']) > 0, "No recovery history items logged"

    test("12. Recovery Audit Log Engine (/api/recovery/history)", test_recovery_history)

    # 6. Dashboard & Analytics Suite
    def test_dashboard_health():
        req = urllib.request.urlopen(f"{BASE_URL}/dashboard/health")
        data = json.loads(req.read().decode('utf-8'))
        assert 'total_backups' in data, "Total backups metric missing"

    test("13. Live Dashboard Health Metrics Engine (/api/dashboard/health)", test_dashboard_health)

    def test_dashboard_charts():
        req = urllib.request.urlopen(f"{BASE_URL}/dashboard/charts")
        data = json.loads(req.read().decode('utf-8'))
        assert 'backups_per_day' in data, "Backups per day chart missing"

    test("14. Real-time Recharts Analytics Engine (/api/dashboard/charts)", test_dashboard_charts)

    # 7. Job Logs & Diagnostics
    def test_job_logs():
        req = urllib.request.urlopen(f"{BASE_URL}/job-logs/")
        data = json.loads(req.read().decode('utf-8'))
        assert 'items' in data, "Items missing in job logs response"

    test("15. Execution Job Logs & Trace Engine (/api/job-logs/)", test_job_logs)

    print("\n==================================================")
    print(f"SUMMARY: {passed} PASSED | {failed} FAILED out of {passed + failed} tests")
    print("==================================================")
    if failed == 0:
        print("ALL SYSTEMS ARE 100% OPERATIONAL & READY FOR DEPLOYMENT!")
    else:
        print("SOME TESTS FAILED. PLEASE REVIEW TRACEBACKS ABOVE.")

if __name__ == '__main__':
    run_tests()
