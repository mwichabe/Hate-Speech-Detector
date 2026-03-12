import { useState } from 'react'
import { analysisAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Upload, Play, CheckCircle } from 'lucide-react'
import LabelBadge from '../components/LabelBadge'

const PLATFORMS = ['manual', 'twitter', 'facebook', 'instagram', 'reddit', 'youtube']

export default function BatchPage() {
  const [texts, setTexts] = useState('')
  const [platform, setPlatform] = useState('manual')
  const [batchName, setBatchName] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleAnalyze = async () => {
    const lines = texts.split('\n').map(l => l.trim()).filter(Boolean)
    if (lines.length === 0) return toast.error('Please enter at least one text')
    if (lines.length > 100) return toast.error('Maximum 100 texts per batch')

    setLoading(true)
    try {
      const res = await analysisAPI.analyzeBatch(lines, platform, batchName || undefined)
      setResult(res.data)
      toast.success(`Batch complete: ${lines.length} texts analyzed`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Batch analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const lineCount = texts.split('\n').filter(l => l.trim()).length

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Batch Analysis</h1>
        <p className="text-gray-400 text-sm mt-1">Analyze multiple texts at once (up to 100)</p>
      </div>

      <div className="card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Batch name (optional)</label>
            <input
              type="text"
              value={batchName}
              onChange={e => setBatchName(e.target.value)}
              className="input"
              placeholder="e.g. Twitter dataset Q2"
            />
          </div>
          <div>
            <label className="label">Platform</label>
            <select value={platform} onChange={e => setPlatform(e.target.value)} className="input">
              {PLATFORMS.map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="label">
            Texts (one per line) — {lineCount} text{lineCount !== 1 ? 's' : ''}
          </label>
          <textarea
            value={texts}
            onChange={e => setTexts(e.target.value)}
            className="input min-h-[200px] resize-y font-mono text-sm"
            placeholder={"Enter one text per line:\nThis is a nice message\nI hate everyone\nHave a great day!"}
          />
        </div>

        <button onClick={handleAnalyze} disabled={loading || lineCount === 0} className="btn-primary flex items-center gap-2">
          <Play size={16} />
          {loading ? 'Processing...' : `Analyze ${lineCount > 0 ? lineCount + ' text' + (lineCount !== 1 ? 's' : '') : ''}`}
        </button>
      </div>

      {result && (
        <div className="card space-y-6">
          <div className="flex items-center gap-3">
            <CheckCircle size={20} className="text-green-400" />
            <h2 className="text-lg font-semibold text-white">Batch Complete: {result.name}</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total', value: result.total_count, color: 'text-blue-400' },
              { label: 'Hate Speech', value: result.hate_count, color: 'text-red-400' },
              { label: 'Offensive', value: result.offensive_count, color: 'text-orange-400' },
              { label: 'Neutral', value: result.neutral_count, color: 'text-green-400' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-gray-800 rounded-xl p-4 text-center">
                <p className={`text-3xl font-bold ${color}`}>{value}</p>
                <p className="text-gray-400 text-sm mt-1">{label}</p>
              </div>
            ))}
          </div>

          {/* Progress bar */}
          <div>
            <div className="flex h-4 rounded-full overflow-hidden">
              {result.total_count > 0 && (
                <>
                  <div className="bg-red-500" style={{ width: `${result.hate_count / result.total_count * 100}%` }} />
                  <div className="bg-orange-500" style={{ width: `${result.offensive_count / result.total_count * 100}%` }} />
                  <div className="bg-green-500" style={{ width: `${result.neutral_count / result.total_count * 100}%` }} />
                </>
              )}
            </div>
            <div className="flex gap-4 mt-2 text-xs text-gray-500">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" />Hate</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" />Offensive</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" />Neutral</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
