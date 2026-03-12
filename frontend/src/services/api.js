import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 30000,
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      delete api.defaults.headers.common['Authorization']
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export const analysisAPI = {
  analyze: (text, platform = 'manual') =>
    api.post('/api/analysis/analyze', { text, platform }),

  analyzeBatch: (texts, platform = 'manual', batchName = null) =>
    api.post('/api/analysis/analyze/batch', { texts, platform, batch_name: batchName }),

  getHistory: (page = 1, pageSize = 20, label = null, platform = null) => {
    const params = { page, page_size: pageSize }
    if (label) params.label = label
    if (platform) params.platform = platform
    return api.get('/api/analysis/history', { params })
  },

  getBatches: () => api.get('/api/analysis/batches'),

  deleteAnalysis: (id) => api.delete(`/api/analysis/history/${id}`),
}

export const dashboardAPI = {
  getStats: () => api.get('/api/dashboard/stats'),
  getPlatformBreakdown: () => api.get('/api/dashboard/platform-breakdown'),
  getTrend: () => api.get('/api/dashboard/trend'),
  getRecent: () => api.get('/api/dashboard/recent'),
}

export const reportsAPI = {
  list: () => api.get('/api/reports/'),
  generate: (type = 'summary') => api.post(`/api/reports/generate?report_type=${type}`),
  get: (id) => api.get(`/api/reports/${id}`),
  delete: (id) => api.delete(`/api/reports/${id}`),
}

export default api
