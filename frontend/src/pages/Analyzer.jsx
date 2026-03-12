import { useState } from 'react'
import { Shield, AlertTriangle, CheckCircle, Loader, ChevronDown } from 'lucide-react'
import { analyzeText, analyzeBatch } from '../api'

const PLATFORMS = ['Twitter', 'Facebook', 'Instagram', 'Reddit', 'TikTok', 'YouTube', 'Other']

const labelConfig = {
  hate_speech: { label: 'Hate Speech', icon: Shield, badge: 'badge-hate', bg: 'bg-red-50 border-red-200' },
  offensive:   { label: 'Offensive',   icon: AlertTriangle, badge: 'badge-offensive', bg: 'bg-yellow-50 border-yellow-200' },
  normal:      { label: 'Normal',      icon: CheckCircle, badge: 'badge-normal', bg: 'bg-green-50 border-green-200' },
}

function ResultCard({ result }) {
  const cfg = labelConfig[result.label] || labelConfig.normal
  const Icon = cfg.icon

  return (
    <div className={`rounded-xl border p-5 ${cfg.bg}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5" />
          <span className={cfg.badge}>{cfg.label}</span>
          {result.severity !== 'none' && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200 text-gray-600 capitalize">
              {result.severity} severity
            </span>
          )}
        </div>
        <span className="text-sm font-semibold text-gray-600">{(result.confidence * 100).toFixed(1)}% confidence</span>
      </div>

      <p className="text-sm text-gray-700 italic mb-3">"{result.text.slice(0, 200)}{result.text.length > 200 ? '…' : ''}"</p>

      {/* Score bars */}
      <div className="space-y-1.5 mb-3">
        {[
          { label: 'Hate Speech', value: result.hate_score, color: 'bg-red-500' },
          { label: 'Offensive', value: result.offensive_score, color: 'bg-yellow-500' },
          { label: 'Normal', value: result.normal_score, color: 'bg-green-500' },
        ].map(({ label, value, color }) => (
          <div key={label} className="flex items-center gap-2 text-xs">
            <span className="w-24 text-gray-500">{label}</span>
            <div className="flex-1 bg-gray-200 rounded-full h-1.5">
              <div className={`${color} h-1.5 rounded-full`} style={{ width: `${value * 100}%` }} />
            </div>
            <span className="w-10 text-right text-gray-600">{(value * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>

      {result.categories.length > 0 && (
        <div className="flex gap-1 flex-wrap mb-2">
          <span className="text-xs text-gray-500 mr-1">Categories:</span>
          {result.categories.map(c => (
            <span key={c} className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full capitalize">{c}</span>
          ))}
        </div>
      )}

      {result.flagged_words.length > 0 && (
        <p className="text-xs text-gray-500">
          <span className="font-medium">Flagged terms:</span> {result.flagged_words.join(', ')}
        </p>
      )}

      {result.explanation && (
        <p className="text-xs text-gray-600 mt-2 border-t pt-2">{result.explanation}</p>
      )}
    </div>
  )
}

export default function Analyzer() {
  const [text, setText] = useState('')
  const [batchText, setBatchText] = useState('')
  const [platform, setPlatform] = useState('')
  const [result, setResult] = useState(null)
  const [batchResults, setBatchResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState('single')
  const [error, setError] = useState('')

  const handleSingle = async () => {
    if (!text.trim()) return
    setLoading(true); setError(''); setResult(null)
    try {
      const r = await analyzeText(text.trim(), platform || null)
      setResult(r)
    } catch (e) {
      setError(e.response?.data?.detail || 'Analysis failed. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  const handleBatch = async () => {
    const lines = batchText.split('\n').map(l => l.trim()).filter(Boolean)
    if (!lines.length) return
    setLoading(true); setError(''); setBatchResults([])
    try {
      const texts = lines.map(t => ({ text: t, platform: platform || null }))
      const res = await analyzeBatch(texts)
      setBatchResults(res)
    } catch (e) {
      setError(e.response?.data?.detail || 'Batch analysis failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Analyze Text</h2>
        <p className="text-gray-500 text-sm mt-1">Detect hate speech and offensive language using NLP</p>
      </div>

      {/* Mode toggle */}
      <div className="flex gap-2">
        {['single', 'batch'].map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={m === mode ? 'btn-primary' : 'btn-secondary'}>
            {m === 'single' ? 'Single Text' : 'Batch Analysis'}
          </button>
        ))}
      </div>

      <div className="card space-y-4">
        {/* Platform selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Platform (optional)</label>
          <select value={platform} onChange={e => setPlatform(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="">Select platform...</option>
            {PLATFORMS.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>

        {mode === 'single' ? (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Text to analyze</label>
              <textarea
                value={text} onChange={e => setText(e.target.value)}
                rows={4} maxLength={5000}
                placeholder="Enter social media post, comment, or any text to analyze..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-400 mt-1">{text.length}/5000</p>
            </div>
            <button onClick={handleSingle} disabled={loading || !text.trim()} className="btn-primary flex items-center gap-2">
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
              {loading ? 'Analyzing...' : 'Analyze Text'}
            </button>
          </>
        ) : (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Texts (one per line, max 50)</label>
              <textarea
                value={batchText} onChange={e => setBatchText(e.target.value)}
                rows={8}
                placeholder={"Enter one text per line:\nThis is a normal message\nAnother post to analyze\n..."}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-400 mt-1">{batchText.split('\n').filter(Boolean).length} texts</p>
            </div>
            <button onClick={handleBatch} disabled={loading || !batchText.trim()} className="btn-primary flex items-center gap-2">
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
              {loading ? 'Analyzing...' : 'Analyze All'}
            </button>
          </>
        )}

        {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
      </div>

      {/* Results */}
      {result && (
        <div>
          <h3 className="font-semibold mb-3">Result</h3>
          <ResultCard result={result} />
        </div>
      )}

      {batchResults.length > 0 && (
        <div>
          <h3 className="font-semibold mb-3">Batch Results ({batchResults.length})</h3>
          <div className="space-y-3">
            {batchResults.map((r, i) => <ResultCard key={i} result={r} />)}
          </div>
        </div>
      )}
    </div>
  )
}
