import { useEffect, useState } from 'react'
import { Trash2, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react'
import { getAnalyses, deleteAnalysis } from '../api'

const PLATFORMS = ['', 'Twitter', 'Facebook', 'Instagram', 'Reddit', 'TikTok', 'YouTube', 'Other']
const LABELS = ['', 'hate_speech', 'offensive', 'normal']

const badgeClass = { hate_speech: 'badge-hate', offensive: 'badge-offensive', normal: 'badge-normal' }
const labelText = { hate_speech: 'Hate Speech', offensive: 'Offensive', normal: 'Normal' }

export default function History() {
  const [data, setData] = useState({ items: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [platform, setPlatform] = useState('')
  const [label, setLabel] = useState('')
  const limit = 15

  const load = () => {
    setLoading(true)
    getAnalyses({ skip: page * limit, limit, platform: platform || undefined, label: label || undefined })
      .then(setData).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, platform, label])

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return
    await deleteAnalysis(id)
    load()
  }

  const totalPages = Math.ceil(data.total / limit)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Analysis History</h2>
        <p className="text-gray-500 text-sm mt-1">{data.total} total records</p>
      </div>

      {/* Filters */}
      <div className="card flex gap-4 items-end flex-wrap">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Platform</label>
          <select value={platform} onChange={e => { setPlatform(e.target.value); setPage(0) }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
            {PLATFORMS.map(p => <option key={p} value={p}>{p || 'All Platforms'}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Label</label>
          <select value={label} onChange={e => { setLabel(e.target.value); setPage(0) }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
            {LABELS.map(l => <option key={l} value={l}>{l ? labelText[l] : 'All Labels'}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Text</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Label</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Confidence</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Platform</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">Loading...</td></tr>
              ) : data.items.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">No records found</td></tr>
              ) : data.items.map(item => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 max-w-xs">
                    <p className="truncate text-gray-800">{item.text}</p>
                    {item.flagged_words?.length > 0 && (
                      <p className="text-xs text-red-500 truncate">⚑ {item.flagged_words.join(', ')}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={badgeClass[item.label] || 'badge-normal'}>
                      {labelText[item.label] || item.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{(item.confidence * 100).toFixed(1)}%</td>
                  <td className="px-4 py-3 text-gray-500">{item.platform || '—'}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {new Date(item.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(item.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <p className="text-sm text-gray-500">
              Showing {page * limit + 1}–{Math.min((page + 1) * limit, data.total)} of {data.total}
            </p>
            <div className="flex gap-2">
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                className="p-1 rounded hover:bg-gray-100 disabled:opacity-40">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}
                className="p-1 rounded hover:bg-gray-100 disabled:opacity-40">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
