import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 15000 })

export const analyzeText = (text, platform, source_label) =>
  api.post('/analyze', { text, platform, source_label }).then(r => r.data)

export const analyzeBatch = (texts) =>
  api.post('/analyze/batch', { texts }).then(r => r.data)

export const getAnalyses = (params) =>
  api.get('/analyses', { params }).then(r => r.data)

export const deleteAnalysis = (id) =>
  api.delete('/analyses/' + id).then(r => r.data)

export const getStatsOverview = () =>
  api.get('/stats/overview').then(r => r.data)

export const getStatsByPlatform = () =>
  api.get('/stats/by-platform').then(r => r.data)

export const getStatsByCategory = () =>
  api.get('/stats/by-category').then(r => r.data)

export const getTimeline = (days) =>
  api.get('/stats/timeline', { params: { days } }).then(r => r.data)

export const getDatasets = () =>
  api.get('/datasets').then(r => r.data)

export const createDataset = (data) =>
  api.post('/datasets', data).then(r => r.data)

export const getModelBenchmarks = () =>
  api.get('/models').then(r => r.data)

export const createModelBenchmark = (data) =>
  api.post('/models', data).then(r => r.data)

export default api
