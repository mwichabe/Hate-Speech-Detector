import { useState, useEffect } from 'react'
import { analysisAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Trash2, ChevronLeft, ChevronRight, Filter } from 'lucide-react'
import LabelBadge from '../components/LabelBadge'

const LABELS = ['', 'hate_speech', 'offensive', 'neutral']
const PLATFORMS = ['', 'manual', 'twitter', 'facebook', 'instagram', 'reddit', 'youtube']

export default function HistoryPage() {
  const [data, setData] = useState({ items: [], total: 0, page: 1, page_size: 20 })
  const [page, setPage] = useState(1)
  const [label, setLabel] = useState('')
  const [platform, setPlatform] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    analysisAPI.getHistory(page, 20, label || null, platform || null)
      .then(res => setData(res.data))
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, label, platform])

  const handleDelete = async (id) => {
    if (!confirm('Delete this analysis?')) return
    await analysisAPI.deleteAnalysis(id)
    toast.success('Deleted')
    load()
  }

  const totalPages = Math.ceil(data.total / data.page_size)

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analysis History</h1>
        <p className="text-gray-400 text-sm mt-1">{data.total} total records</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <Filter size={16} className="text-gray-500" />
        <select value={label} onChange={e => { setLabel(e.target.value); setPage(1) }} className="input w-auto text-sm">
          <option value="">All labels</option>
          {LABELS.filter(Boolean).map(l => <option key={l} value={l}>{l.replace('_', ' ')}</option>)}
        </select>
        <select value={platform} onChange={e => { setPlatform(e.target.value); setPage(1) }} className="input w-auto text-sm">
          <option value="">All platforms</option>
          {PLATFORMS.filter(Boolean).map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-6 h-6 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : data.items.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <p>No analyses found</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Text</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase w-32">Label</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase w-24">Platform</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase w-24">Confidence</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase w-28">Date</th>
                <th className="w-12" />
              </tr>
            </thead>
            <tbody>
              {data.items.map(item => (
                <tr key={item.id} className="border-b border-gray-800 hover:bg-gray-800/40 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-gray-300 text-sm truncate max-w-xs">{item.text}</p>
                  </td>
                  <td className="px-4 py-3"><LabelBadge label={item.label} /></td>
                  <td className="px-4 py-3">
                    <span className="text-gray-400 text-xs capitalize">{item.platform}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-gray-300 text-sm">{Math.round(item.confidence * 100)}%</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-gray-500 text-xs">{new Date(item.created_at).toLocaleDateString()}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-gray-600 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-secondary flex items-center gap-1 text-sm py-1.5 px-3 disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-secondary flex items-center gap-1 text-sm py-1.5 px-3 disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
