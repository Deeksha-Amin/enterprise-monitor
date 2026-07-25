import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})


export const apiEndpoints = {
  // Auth
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  googleLogin: (data) => api.post('/auth/google', data),
  getMe: () => api.get('/auth/me'),

  // Metrics

  getMetrics: () => api.get('/metrics'),
  getServers: () => api.get('/metrics/servers'),

  // Alerts
  getAlerts: () => api.get('/alerts'),
  createAlert: (data) => api.post('/alerts', data),
  resolveAlert: (id) => api.post(`/alerts/${id}/resolve`),


  // Backups
  getBackups: () => api.get('/backups'),
  getBackup: (id) => api.get(`/backups/${id}`),
  createBackup: (data = {}) => api.post('/backups', data),
  deleteBackup: (id) => api.delete(`/backups/${id}`),
  restoreBackup: (id, data = {}) => api.post(`/backups/${id}/restore`, data),
  getBackupContents: (id) => api.get(`/backups/${id}/contents`),
  downloadBackupArchive: (id) => api.get(`/backups/${id}/download`, { responseType: 'blob' }),

  validateSource: (sourcePath) => api.post('/backups/validate', { source_path: sourcePath }),
  validateBackup: (id) => api.post(`/backups/${id}/validate`),
  estimateBackup: (sourcePath) => api.post('/backups/estimate', { source_path: sourcePath }),
  getDeduplicationReport: (sourcePath) => api.post('/backups/deduplication', { source_path: sourcePath }),

  // Recovery
  getRecoveryHistory: (params) => api.get('/recovery/history', { params }),
  deleteRecoveryRecord: (id) => api.delete(`/recovery/history/${id}`),


  // Schedules
  getSchedules: () => api.get('/schedules'),
  createSchedule: (data) => api.post('/schedules', data),
  updateSchedule: (id, data) => api.put(`/schedules/${id}`, data),
  deleteSchedule: (id) => api.delete(`/schedules/${id}`),
  toggleSchedule: (id, enabled) => api.post(`/schedules/${id}/toggle`, { enabled }),

  // Retention
  getRetentionSettings: () => api.get('/retention'),
  updateRetentionSettings: (data) => api.put('/retention', data),
  runRetentionCleanup: () => api.post('/retention/cleanup'),

  // Dashboard
  getHealthStats: () => api.get('/dashboard/health'),
  getDashboardCharts: () => api.get('/dashboard/charts'),

  // Job Logs
  getJobLogs: (params) => api.get('/job-logs', { params }),
  getJobLog: (id) => api.get(`/job-logs/${id}`),
  downloadJobLog: (id) => api.get(`/job-logs/${id}/download`, { responseType: 'blob' }),
  getJobLogsForBackup: (backupId) => api.get(`/job-logs/backup/${backupId}`),

  // Storage
  getStorage: () => api.get('/storage'),

  // Troubleshooting
  runTroubleshoot: (checkType) => api.post('/troubleshoot', { check_type: checkType }),
}

Object.assign(api, apiEndpoints)

export { api }
export default api
