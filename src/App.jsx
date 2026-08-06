import { Routes, Route } from 'react-router-dom'
import { supabaseConfigured } from './lib/supabaseClient'
import TopBar from './components/TopBar'
import SetupScreen from './components/SetupScreen'
import DashboardPage from './pages/DashboardPage'
import FleetPage from './pages/FleetPage'

export default function App() {
  if (!supabaseConfigured) {
    return <SetupScreen />
  }

  return (
    <div className="min-h-screen p-4 md:p-6 bg-ink font-body">
      <div className="max-w-6xl mx-auto flex flex-col gap-5">
        <TopBar />
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/armada" element={<FleetPage />} />
        </Routes>
      </div>
    </div>
  )
}
