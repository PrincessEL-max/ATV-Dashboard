import { Routes, Route } from 'react-router-dom'
import { supabaseConfigured } from './lib/supabaseClient'
import TopBar from './components/TopBar'
import SetupScreen from './components/SetupScreen'
import DashboardPage from './pages/DashboardPage'
import FleetPage from './pages/FleetPage'
import BookingPage from './pages/BookingPage'
import CustomersPage from './pages/CustomersPage'
import ReportsPage from './pages/ReportsPage'

function OperatorLayout({ children }) {
  return (
    <div className="min-h-screen p-4 md:p-6 bg-ink font-body">
      <div className="max-w-6xl mx-auto flex flex-col gap-5">
        <TopBar />
        {children}
      </div>
    </div>
  )
}

export default function App() {
  if (!supabaseConfigured) {
    return <SetupScreen />
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <OperatorLayout>
            <DashboardPage />
          </OperatorLayout>
        }
      />
      <Route
        path="/armada"
        element={
          <OperatorLayout>
            <FleetPage />
          </OperatorLayout>
        }
      />
      <Route
        path="/pelanggan"
        element={
          <OperatorLayout>
            <CustomersPage />
          </OperatorLayout>
        }
      />
      <Route
        path="/laporan"
        element={
          <OperatorLayout>
            <ReportsPage />
          </OperatorLayout>
        }
      />
      {/* Public page — no operator TopBar/nav, customers shouldn't see internal tools */}
      <Route path="/booking" element={<BookingPage />} />
    </Routes>
  )
}
