import { useEffect, useState } from 'react'
import { Plus, Database, Globe } from 'lucide-react'
import { getDatasets, createDataset } from '../api'

export default function Datasets() {
  const [datasets, setDatasets] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '', description: '', source: '',
    num_samples: '', languages: 'English', platforms: ''
  })

  useEffect(() => {
    getDatasets().then(setDatasets).finally(() => setLoading(false))
  }, [])

  const handleSubmit = async () => {
    const payload = {
      ...form,
      num_samples: parseInt(form.num_samples) || 0,
      languages: form.languages.split(',').map(s => s.trim()).filter(Boolean),
      platforms: form.platforms.split(',').map(s => s.trim()).filter(Boolean),
    }
    const created = await createDataset(payload)
    setDatasets(d => [created, ...d])
    setShowForm(false)
    setForm({ name: '', description: '', source: '', num_samples: '', languages: 'English', platforms: '' })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Datasets</h2>
          <p className="text-sm text-gray-500 mt-1">Hate speech training and evaluation datasets</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Dataset
        </button>
      </div>

      {showForm && (
        <div className="card border-blue-200 bg-blue-50">
          <h3 className="font-semibold mb-4">Register Dataset</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600">Name *</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm mt-1" placeholder="Dataset name" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Source</label>
              <input value={form.source} onChange={e => setForm({...form, source: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm mt-1" placeholder="e.g. SemEval, Kaggle" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Num Samples</label>
              <input type="number" value={form.num_samples} onChange={e => setForm({...form, num_samples: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm mt-1" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Languages (comma-separated)</label>
              <input value={form.languages} onChange={e => setForm({...form, languages: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm mt-1" placeholder="English, Spanish" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Platforms (comma-separated)</label>
              <input value={form.platforms} onChange={e => setForm({...form, platforms: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm mt-1" placeholder="Twitter, Reddit" />
            </div>
            <div className="col-span-2">
              <label className="text-xs font-medium text-gray-600">Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                rows={2} className="w-full border rounded-lg px-3 py-2 text-sm mt-1 resize-none" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSubmit} disabled={!form.name} className="btn-primary">Save</button>
            <button onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {datasets.map(ds => (
            <div key={ds.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3 mb-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Database className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{ds.name}</h3>
                  {ds.source && <p className="text-xs text-blue-600">{ds.source}</p>}
                </div>
                <span className="text-sm font-bold text-gray-700">{ds.num_samples.toLocaleString()}</span>
              </div>
              {ds.description && <p className="text-sm text-gray-600 mb-3">{ds.description}</p>}
              <div className="flex gap-3 text-xs text-gray-500 flex-wrap">
                {ds.languages?.length > 0 && (
                  <span className="flex items-center gap-1">
                    <Globe className="w-3 h-3" /> {ds.languages.join(', ')}
                  </span>
                )}
                {ds.platforms?.length > 0 && (
                  <span>{ds.platforms.join(', ')}</span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-2">{new Date(ds.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}

      {!loading && datasets.length === 0 && (
        <div className="card text-center py-12 text-gray-400">
          <Database className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No datasets registered yet</p>
        </div>
      )}
    </div>
  )
}
