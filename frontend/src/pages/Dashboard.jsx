import { useEffect, useState } from 'react'
import { Shield, AlertTriangle, CheckCircle, Activity, TrendingUp, BarChart2 } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts'
import { getStatsOverview, getStatsByPlatform, getTimeline, getStatsByCategory } from '../api'

const COLORS = { hate_speech: '#ef4444', offensive: '#f59e0b', normal: '#22c55e' }

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
        {sub && <p className="text-xs text-gray-400">{sub}</p>}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [overview, setOverview] = useState(null)
  const [platform, setPlatform] = useState([])
  const [timeline, setTimeline] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getStatsOverview(),
      getStatsByPlatform(),
      getTimeline(30),
      getStatsByCategory(),
    ]).then(([ov, pl, tl, cat]) => {
      setOverview(ov)
      setPlatform(pl)
      setTimeline(tl)
      setCategories(cat)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
    </div>
  )

  const pieData = overview ? [
    { name: 'Hate Speech', value: overview.hate_speech_count, color: '#ef4444' },
    { name: 'Offensive', value: overview.offensive_count, color: '#f59e0b' },
    { name: 'Normal', value: overview.normal_count, color: '#22c55e' },
  ] : []

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Hate Speech Detection — Research Overview</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Activity} label="Total Analyses" value={overview?.total_analyses ?? 0}
          color="bg-blue-100 text-blue-600" />
        <StatCard icon={Shield} label="Hate Speech" value={overview?.hate_speech_count ?? 0}
          sub={`${overview?.hate_speech_percentage ?? 0}%`} color="bg-red-100 text-red-600" />
        <StatCard icon={AlertTriangle} label="Offensive" value={overview?.offensive_count ?? 0}
          sub={`${overview?.offensive_percentage ?? 0}%`} color="bg-yellow-100 text-yellow-600" />
        <StatCard icon={CheckCircle} label="Normal" value={overview?.normal_count ?? 0}
          sub={`${overview?.normal_percentage ?? 0}%`} color="bg-green-100 text-green-600" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Pie */}
        <div className="card">
          <h3 className="font-semibold mb-4">Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({name, percent}) => `${(percent*100).toFixed(0)}%`}>
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Timeline */}
        <div className="card xl:col-span-2">
          <h3 className="font-semibold mb-4">30-Day Activity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={timeline}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="hate_speech" stroke="#ef4444" name="Hate Speech" dot={false} />
              <Line type="monotone" dataKey="offensive" stroke="#f59e0b" name="Offensive" dot={false} />
              <Line type="monotone" dataKey="normal" stroke="#22c55e" name="Normal" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Platform stats */}
      {platform.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-4">By Platform</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={platform}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="platform" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="hate_speech" fill="#ef4444" name="Hate Speech" />
              <Bar dataKey="offensive" fill="#f59e0b" name="Offensive" />
              <Bar dataKey="normal" fill="#22c55e" name="Normal" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Research context */}
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-blue-900 mb-2">Research Context</h3>
        <p className="text-sm text-blue-800">
          This platform supports the study <em>"Hate Speech Detection Over Social Media Platforms"</em> by
          Akondo Jack Vincent (PA206/S/25424/24). The system analyses text using NLP techniques and evaluates
          detection accuracy, bias, and explainability as described in the concept paper supervised by
          Dr. Catherine Mukunga and Dr. Stanley Mogaka.
        </p>
      </div>
    </div>
  )
}
