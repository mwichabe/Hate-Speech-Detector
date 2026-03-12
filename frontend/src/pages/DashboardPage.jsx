import { useState, useEffect } from 'react'
import { dashboardAPI } from '../services/api'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts'
import { AlertTriangle, MessageSquare, CheckCircle, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import LabelBadge from '../components/LabelBadge'

const COLORS = { hate_speech: '#ef4444', offensive: '#f97316', neutral: '#22c55e' }

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="card flex items-start gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-gray-400 text-sm">{label}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [platforms, setPlatforms] = useState([])
  const [trend, setTrend] = useState([])
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      dashboardAPI.getStats(),
      dashboardAPI.getPlatformBreakdown(),
      dashboardAPI.getTrend(),
      dashboardAPI.getRecent(),
    ]).then(([s, p, t, r]) => {
      setStats(s.data)
      setPlatforms(p.data)
      setTrend(t.data.reverse())
      setRecent(r.data)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const pieData = stats ? [
    { name: 'Hate Speech', value: stats.hate_speech_count, color: '#ef4444' },
    { name: 'Offensive', value: stats.offensive_count, color: '#f97316' },
    { name: 'Neutral', value: stats.neutral_count, color: '#22c55e' },
  ].filter(d => d.value > 0) : []

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Overview of your hate speech detection activity</p>
      </div>

      {/* Stat Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard icon={MessageSquare} label="Total Analyzed" value={stats.total_analyses} color="bg-blue-600" />
          <StatCard icon={AlertTriangle} label="Hate Speech" value={stats.hate_speech_count} color="bg-red-600"
            sub={`${stats.hate_speech_rate}% of total`} />
          <StatCard icon={AlertTriangle} label="Offensive" value={stats.offensive_count} color="bg-orange-600" />
          <StatCard icon={CheckCircle} label="Neutral" value={stats.neutral_count} color="bg-green-600" />
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie chart */}
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-4">Classification Distribution</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', color: '#f9fafb' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-gray-500">
              No data yet. <Link to="/analyze" className="text-blue-400 ml-1">Start analyzing</Link>
            </div>
          )}
        </div>

        {/* Platform chart */}
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-4">By Platform</h2>
          {platforms.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={platforms}>
                <XAxis dataKey="platform" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', color: '#f9fafb' }} />
                <Legend />
                <Bar dataKey="hate" name="Hate" fill="#ef4444" radius={[4,4,0,0]} />
                <Bar dataKey="offensive" name="Offensive" fill="#f97316" radius={[4,4,0,0]} />
                <Bar dataKey="neutral" name="Neutral" fill="#22c55e" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-gray-500">No platform data yet</div>
          )}
        </div>
      </div>

      {/* Trend */}
      {trend.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-4">Detection Trend</h2>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={trend}>
              <XAxis dataKey="date" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <YAxis stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', color: '#f9fafb' }} />
              <Legend />
              <Line type="monotone" dataKey="total" name="Total" stroke="#3b82f6" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="hate" name="Hate" stroke="#ef4444" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent */}
      {recent.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Recent Analyses</h2>
            <Link to="/history" className="text-blue-400 text-sm hover:text-blue-300">View all →</Link>
          </div>
          <div className="space-y-3">
            {recent.map(item => (
              <div key={item.id} className="flex items-start gap-3 py-3 border-b border-gray-800 last:border-0">
                <LabelBadge label={item.label} />
                <p className="text-gray-300 text-sm flex-1 truncate">{item.text}</p>
                <span className="text-gray-500 text-xs whitespace-nowrap">
                  {new Date(item.created_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
