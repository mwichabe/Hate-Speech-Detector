import { useEffect, useState } from 'react'
import { Plus, Cpu, TrendingUp } from 'lucide-react'
import { getModelBenchmarks, createModelBenchmark } from '../api'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const MODEL_TYPES = ['traditional_ml', 'deep_learning', 'transformer']
const TYPE_LABELS = { traditional_ml: 'Traditional ML', deep_learning: 'Deep Learning', transformer: 'Transformer' }
const TYPE_COLORS = { traditional_ml: '#94a3b8', deep_learning: '#60a5fa', transformer: '#818cf8' }

export default function Benchmarks() {
  const [benchmarks, setBenchmarks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    model_name: '', model_type: 'traditional_ml',
    accuracy: '', precision: '', recall: '', f1_score: '', dataset_name: '', notes: ''
  })

  useEffect(() => {
    getModelBenchmarks().then(setBenchmarks).finally(() => setLoading(false))
  }, [])

  const handleSubmit = async () => {
    const payload = {
      ...form,
      accuracy: form.accuracy ? parseFloat(form.accuracy) : null,
      precision: form.precision ? parseFloat(form.precision) : null,
      recall: form.recall ? parseFloat(form.recall) : null,
      f1_score: form.f1_score ? parseFloat(form.f1_score) : null,
    }
    const created = await createModelBenchmark(payload)
    setBenchmarks(b => [created, ...b])
    setShowForm(false)
    setForm({ model_name: '', model_type: 'traditional_ml', accuracy: '', precision: '', recall: '', f1_score: '', dataset_name: '', notes: '' })
  }

  const chartData = benchmarks.map(b => ({
    name: b.model_name.length > 20 ? b.model_name.slice(0, 18) + '…' : b.model_name,
    Accuracy: b.accuracy ? +(b.accuracy * 100).toFixed(1) : 0,
    F1: b.f1_score ? +(b.f1_score * 100).toFixed(1) : 0,
    type: b.model_type,
  })).reverse()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Model Benchmarks</h2>
          <p className="text-sm text-gray-500 mt-1">Compare ML / DL / Transformer model performance</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Benchmark
        </button>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Accuracy & F1 Comparison</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-35} textAnchor="end" interval={0} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
              <Tooltip formatter={(v) => `${v}%`} />
              <Legend />
              <Bar dataKey="Accuracy" fill="#3b82f6" radius={[3,3,0,0]} />
              <Bar dataKey="F1" fill="#818cf8" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Add form */}
      {showForm && (
        <div className="card border-blue-200 bg-blue-50">
          <h3 className="font-semibold mb-4">Add Benchmark</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-xs font-medium text-gray-600">Model Name</label>
              <input value={form.model_name} onChange={e => setForm({...form, model_name: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm mt-1" placeholder="e.g. BERT-base" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Type</label>
              <select value={form.model_type} onChange={e => setForm({...form, model_type: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm mt-1">
                {MODEL_TYPES.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Dataset</label>
              <input value={form.dataset_name} onChange={e => setForm({...form, dataset_name: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm mt-1" placeholder="Dataset name" />
            </div>
            {['accuracy','precision','recall','f1_score'].map(metric => (
              <div key={metric}>
                <label className="text-xs font-medium text-gray-600 capitalize">{metric.replace('_',' ')}</label>
                <input type="number" step="0.001" min="0" max="1"
                  value={form[metric]} onChange={e => setForm({...form, [metric]: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1" placeholder="0.000–1.000" />
              </div>
            ))}
            <div className="col-span-2">
              <label className="text-xs font-medium text-gray-600">Notes</label>
              <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
                rows={2} className="w-full border rounded-lg px-3 py-2 text-sm mt-1 resize-none" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSubmit} disabled={!form.model_name} className="btn-primary">Save</button>
            <button onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Model</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Accuracy</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Precision</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Recall</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">F1</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Dataset</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">Loading...</td></tr>
            ) : benchmarks.map(b => (
              <tr key={b.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{b.model_name}</td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ background: TYPE_COLORS[b.model_type] + '33', color: TYPE_COLORS[b.model_type] }}>
                    {TYPE_LABELS[b.model_type] || b.model_type}
                  </span>
                </td>
                {['accuracy','precision','recall','f1_score'].map(m => (
                  <td key={m} className="px-4 py-3 text-right text-gray-700">
                    {b[m] != null ? (b[m] * 100).toFixed(1) + '%' : '—'}
                  </td>
                ))}
                <td className="px-4 py-3 text-gray-500 text-xs">{b.dataset_name || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
