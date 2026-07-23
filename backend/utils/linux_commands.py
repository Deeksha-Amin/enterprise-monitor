import subprocess
import psutil

class LinuxCommands:
    def check_disk_space(self):
        results = []
        try:
            disk_usage = psutil.disk_usage('/')
            percentage = disk_usage.percent
            
            if percentage > 90:
                results.append({
                    'status': 'error',
                    'message': f'Critical: Disk usage is at {percentage}%'
                })
            elif percentage > 70:
                results.append({
                    'status': 'warning',
                    'message': f'Warning: Disk usage is at {percentage}%'
                })
            else:
                results.append({
                    'status': 'success',
                    'message': f'Disk usage is healthy at {percentage}%'
                })
        except Exception as e:
            results.append({
                'status': 'error',
                'message': f'Failed to check disk space: {str(e)}'
            })
        
        return results
    
    def check_memory(self):
        results = []
        try:
            memory = psutil.virtual_memory()
            percentage = memory.percent
            
            if percentage > 90:
                results.append({
                    'status': 'error',
                    'message': f'Critical: Memory usage is at {percentage}%'
                })
            elif percentage > 70:
                results.append({
                    'status': 'warning',
                    'message': f'Warning: Memory usage is at {percentage}%'
                })
            else:
                results.append({
                    'status': 'success',
                    'message': f'Memory usage is healthy at {percentage}%'
                })
        except Exception as e:
            results.append({
                'status': 'error',
                'message': f'Failed to check memory: {str(e)}'
            })
        
        return results
    
    def check_cpu(self):
        results = []
        try:
            cpu_percent = psutil.cpu_percent(interval=1)
            
            if cpu_percent > 90:
                results.append({
                    'status': 'error',
                    'message': f'Critical: CPU usage is at {cpu_percent}%'
                })
            elif cpu_percent > 70:
                results.append({
                    'status': 'warning',
                    'message': f'Warning: CPU usage is at {cpu_percent}%'
                })
            else:
                results.append({
                    'status': 'success',
                    'message': f'CPU usage is healthy at {cpu_percent}%'
                })
        except Exception as e:
            results.append({
                'status': 'error',
                'message': f'Failed to check CPU: {str(e)}'
            })
        
        return results
    
    def check_services(self):
        results = []
        services_to_check = ['nginx', 'apache2', 'mysql', 'postgresql']
        
        for service in services_to_check:
            try:
                result = subprocess.run(
                    ['systemctl', 'is-active', service],
                    capture_output=True,
                    text=True
                )
                if result.returncode == 0:
                    results.append({
                        'status': 'success',
                        'message': f'Service {service} is running'
                    })
                else:
                    results.append({
                        'status': 'warning',
                        'message': f'Service {service} is not running'
                    })
            except:
                results.append({
                    'status': 'info',
                    'message': f'Could not check service {service} (may not be installed)'
                })
        
        return results
    
    def check_network(self):
        results = []
        try:
            # Check network interfaces
            interfaces = psutil.net_if_addrs()
            if interfaces:
                results.append({
                    'status': 'success',
                    'message': f'Found {len(interfaces)} network interfaces'
                })
            else:
                results.append({
                    'status': 'error',
                    'message': 'No network interfaces found'
                })
            
            # Check network connections
            connections = psutil.net_connections()
            results.append({
                'status': 'success',
                'message': f'Active network connections: {len(connections)}'
            })
        except Exception as e:
            results.append({
                'status': 'error',
                'message': f'Failed to check network: {str(e)}'
            })
        
        return results
    
    def check_logs(self):
        results = []
        try:
            # Check system log file
            log_files = ['/var/log/syslog', '/var/log/messages']
            found_logs = False
            
            for log_file in log_files:
                try:
                    with open(log_file, 'r') as f:
                        lines = f.readlines()
                        if lines:
                            results.append({
                                'status': 'success',
                                'message': f'Log file {log_file} has {len(lines)} lines'
                            })
                            found_logs = True
                            break
                except:
                    continue
            
            if not found_logs:
                results.append({
                    'status': 'warning',
                    'message': 'No system log files found'
                })
        except Exception as e:
            results.append({
                'status': 'error',
                'message': f'Failed to check logs: {str(e)}'
            })
        
        return results
