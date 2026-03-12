import { Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { Shield, BarChart3, Database, Cpu, List, Home } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import Analyzer from './pages/Analyzer'
import History from './pages/History'
import Benchmarks from './pages/Benchmarks'
import Datasets from './pages/Datasets'

const navItems = [
  { to: '/', icon: Home, label: 'Dashboard' },
  { to: '/analyze', icon: Shield, label: 'Analyze' },
  { to: '/history', icon: List, label: 'History' },
  { to: '/benchmarks', icon: Cpu, label: 'Models' },
  { to: '/datasets', icon: Database, label: 'Datasets' },
]

export default function App() {
  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col fixed h-full">
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-400" />
            <div>
              <h1 className="font-bold text-sm leading-tight">Hate Speech</h1>
              <p className="text-xs text-gray-400">Detection Platform</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <p className="text-xs text-gray-500">Akondo Jack Vincent</p>
          <p className="text-xs text-gray-600">PA206/S/25424/24</p>
          <p className="text-xs text-gray-600 mt-1">Supervisor: Dr. Mukunga</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="ml-64 flex-1 p-8 min-h-screen">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analyze" element={<Analyzer />} />
          <Route path="/history" element={<History />} />
          <Route path="/benchmarks" element={<Benchmarks />} />
          <Route path="/datasets" element={<Datasets />} />
        </Routes>
      </main>
    </div>
  )
}
