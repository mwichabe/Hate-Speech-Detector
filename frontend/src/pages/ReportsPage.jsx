import { useState, useEffect } from 'react'
import { reportsAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FileText, Plus, Trash2, Download } from 'lucide-react'

export default function ReportsPage() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  const load = () => {
    reportsAPI.list()
      .then(res => setReports(res.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const generate = async () => {
    setGenerating(true)
    try {
      await reportsAPI.generate('summary')
      toast.success('Report generated!')
      load()
    } catch {
      toast.error('Failed to generate report')
    } finally {
      setGenerating(false)
    }
  }

  const deleteReport = async (id) => {
    if (!confirm('Delete this report?')) return
    await reportsAPI.delete(id)
    toast.success('Deleted')
    load()
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Reports</h1>
          <p className="text-gray-400 text-sm mt-1">Generated analysis reports</p>
        </div>
        <button onClick={generate} disabled={generating} className="btn-primary flex items-center gap-2">
          <Plus size={16} />
          {generating ? 'Generating...' : 'Generate Report'}
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-6 h-6 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : reports.length === 0 ? (
        <div className="card text-center py-16">
          <FileText size={40} className="text-gray-700 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">No reports yet</p>
          <p className="text-gray-600 text-sm mt-1">Generate a report from your analysis data</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map(report => (
            <div key={report.id} className="card flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-blue-600/20 border border-blue-600/30 flex items-center justify-center shrink-0">
                  <FileText size={18} className="text-blue-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-white text-sm">{report.title}</h3>
                  <p className="text-gray-500 text-xs mt-0.5">{new Date(report.created_at).toLocaleString()}</p>
                  {report.data && (
                    <div className="flex flex-wrap gap-3 mt-2">
                      {[
                        { label: 'Total', value: report.data.total_analyses },
                        { label: 'Hate', value: `${report.data.hate_speech} (${report.data.hate_rate}%)` },
                        { label: 'Offensive', value: `${report.data.offensive} (${report.data.offensive_rate}%)` },
                        { label: 'Neutral', value: `${report.data.neutral} (${report.data.neutral_rate}%)` },
                      ].map(({ label, value }) => (
                        <span key={label} className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded">
                          <span className="text-gray-600">{label}:</span> {value}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => deleteReport(report.id)}
                className="text-gray-600 hover:text-red-400 transition-colors shrink-0 mt-1"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
