import { useState } from 'react'
import { analysisAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Send, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import LabelBadge from '../components/LabelBadge'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'

const PLATFORMS = ['manual', 'twitter', 'facebook', 'instagram', 'tiktok', 'reddit', 'youtube']

export default function AnalyzePage() {
  const [text, setText] = useState('')
  const [platform, setPlatform] = useState('manual')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleAnalyze = async () => {
    if (!text.trim()) return toast.error('Please enter some text')
    setLoading(true)
    try {
      const res = await analysisAPI.analyze(text.trim(), platform)
      setResult(res.data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const radarData = result?.scores ? Object.entries(result.scores).map(([k, v]) => ({
    subject: k.replace('_', ' ').replace(/^\w/, c => c.toUpperCase()),
    score: Math.round(v * 100),
  })) : []

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analyze Text</h1>
        <p className="text-gray-400 text-sm mt-1">Detect hate speech and offensive content in text</p>
      </div>

      <div className="card space-y-4">
        <div>
          <label className="label">Platform</label>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map(p => (
              <button
                key={p}
                onClick={() => setPlatform(p)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors capitalize ${
                  platform === p
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Text to analyze</label>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            className="input min-h-[140px] resize-y"
            placeholder="Enter text you want to analyze for hate speech..."
            maxLength={2000}
          />
          <p className="text-xs text-gray-600 mt-1 text-right">{text.length}/2000</p>
        </div>

        <button onClick={handleAnalyze} disabled={loading || !text.trim()} className="btn-primary flex items-center gap-2">
          <Send size={16} />
          {loading ? 'Analyzing...' : 'Analyze Text'}
        </button>
      </div>

      {result && (
        <div className="card space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white mb-1">Analysis Result</h2>
              <LabelBadge label={result.label} />
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-xs">Confidence</p>
              <p className="text-2xl font-bold text-white">{Math.round(result.confidence * 100)}%</p>
            </div>
          </div>

          {/* Alert banner */}
          {result.is_hate_speech && (
            <div className={`flex items-start gap-3 p-4 rounded-lg border ${
              result.label === 'hate_speech'
                ? 'bg-red-900/20 border-red-800 text-red-300'
                : 'bg-orange-900/20 border-orange-800 text-orange-300'
            }`}>
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">
                  {result.label === 'hate_speech' ? 'Hate speech detected' : 'Offensive content detected'}
                </p>
                <p className="text-xs mt-0.5 opacity-80">This text has been flagged as potentially harmful.</p>
              </div>
            </div>
          )}

          {!result.is_hate_speech && (
            <div className="flex items-start gap-3 p-4 rounded-lg border bg-green-900/20 border-green-800 text-green-300">
              <CheckCircle size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Content appears safe</p>
                <p className="text-xs mt-0.5 opacity-80">No hate speech or offensive content detected.</p>
              </div>
            </div>
          )}

          {/* Scores radar */}
          {radarData.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-400 mb-3">Toxicity Scores</h3>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#374151" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                  <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                  <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', color: '#f9fafb' }} />
                </RadarChart>
              </ResponsiveContainer>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                {Object.entries(result.scores).map(([key, val]) => (
                  <div key={key} className="bg-gray-800 rounded-lg px-3 py-2">
                    <p className="text-xs text-gray-500 capitalize">{key.replace('_', ' ')}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 bg-gray-700 rounded-full h-1.5">
                        <div
                          className="h-1.5 rounded-full bg-blue-500"
                          style={{ width: `${Math.round(val * 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-300 w-8 text-right">{Math.round(val * 100)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Info size={12} />
            Model: {result.model_used} · Processing: {result.processing_time_ms?.toFixed(1)}ms · Platform: {result.platform}
          </div>
        </div>
      )}
    </div>
  )
}
