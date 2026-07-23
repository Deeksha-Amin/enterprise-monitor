import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

export const apiEndpoints = {
  // Metrics
  getMetrics: () => api.get('/metrics'),
  getServers: () => api.get('/metrics/servers'),
  
  // Alerts
  getAlerts: () => api.get('/alerts'),
  
  // Backups
  getBackups: () => api.get('/backups'),
  createBackup: () => api.post('/backups'),
  restoreBackup: (id) => api.post(`/backups/${id}/restore`),
  
  // Storage
  getStorage: () => api.get('/storage'),
  
  // Troubleshooting
  runTroubleshoot: (checkType) => api.post('/troubleshoot', { check_type: checkType }),
}

// Add the methods to the api object
Object.assign(api, apiEndpoints)

export default api
