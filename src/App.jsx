import { Plus, Wallet, TrendingUp, Clock } from 'lucide-react'
import { useDashboardState } from './hooks/useDashboardState'
import { supabaseConfigured } from './lib/supabaseClient'
import { formatRupiah, startOfDay, startOfWeek, startOfMonth } from './lib/format'
import Header from './components/Header'
import StatCard from './components/StatCard'
import UnitCard from './components/UnitCard'
import QueuePanel from './components/QueuePanel'
import RevenueChart from './components/RevenueChart'
import PeakHoursChart from './components/PeakHoursChart'
import SetupScreen from './components/SetupScreen'

export default function App() {
  if (!supabaseConfigured) {
    return <SetupScreen />
  }
  return <Dashboard />
}

function Dashboard() {
  const dash = useDashboardState()

  if (!dash.loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink text-muted font-body">
        Memuat data dashboard...
      </div>
    )
  }

  const { units, transactions, queue, now, muted, loadError } = dash

  const todayStart = startOfDay(new Date()).getTime()
  const weekStart = startOfWeek(new Date()).getTime()
  const monthStart = startOfMonth(new Date()).getTime()

  const revenueToday = transactions.filter((t) => t.startTime >= todayStart).reduce((s, t) => s + t.amount, 0)
  const revenueWeek = transactions.filter((t) => t.startTime >= weekStart).reduce((s, t) => s + t.amount, 0)
  const revenueMonth = transactions.filter((t) => t.startTime >= monthStart).reduce((s, t) => s + t.amount, 0)
  const sessionsToday = transactions.filter((t) => t.startTime >= todayStart).length

  const hasAvailable = units.some((u) => u.status === 'standby')

  return (
    <div className="min-h-screen p-4 md:p-6 bg-ink font-body">
      <div className="max-w-6xl mx-auto flex flex-col gap-5">
        <Header now={now} muted={muted} onToggleMute={() => dash.setMuted((m) => !m)} onRefresh={dash.refreshData} />

        {loadError && (
          <div className="text-xs rounded-md px-3 py-2 font-body bg-panel text-flag border border-flag">
            Gagal terhubung ke database: {loadError}. Cek koneksi internet & isian file .env, lalu klik refresh.
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Omzet Hari Ini" value={formatRupiah(revenueToday)} icon={Wallet} accentClass="text-trail" />
          <StatCard label="Omzet Minggu Ini" value={formatRupiah(revenueWeek)} icon={TrendingUp} accentClass="text-trail" />
          <StatCard label="Omzet Bulan Ini" value={formatRupiah(revenueMonth)} icon={TrendingUp} accentClass="text-trail" />
          <StatCard label="Sesi Hari Ini" value={sessionsToday} icon={Clock} accentClass="text-flag" />
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm uppercase tracking-wider text-muted font-body">Unit ATV</span>
            <button
              onClick={dash.addUnit}
              className="text-xs flex items-center gap-1 rounded-md px-2.5 py-1.5 font-body bg-panel text-sand border border-line"
            >
              <Plus size={13} /> Tambah Unit
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {units.map((unit) => (
              <UnitCard
                key={unit.id}
                unit={unit}
                now={now}
                formOpen={dash.startForm.unitId === unit.id}
                formName={dash.startForm.name}
                formSessions={dash.startForm.sessions}
                onOpenForm={dash.openForm}
                onCloseForm={dash.closeForm}
                onNameChange={dash.setFormName}
                onSessionsChange={dash.setFormSessions}
                onConfirmStart={dash.confirmStart}
                onEnd={dash.endSession}
                onExtend={dash.extendSession}
                onToggleMaintenance={dash.toggleMaintenance}
                onDelete={dash.removeUnit}
                canDelete={units.length > 1}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <QueuePanel queue={queue} onAdd={dash.addToQueue} onRemove={dash.removeFromQueue} onStart={dash.startFromQueue} hasAvailable={hasAvailable} />
          <RevenueChart transactions={transactions} />
          <PeakHoursChart transactions={transactions} />
        </div>

        <div className="flex justify-end">
          <button onClick={dash.resetData} className="text-xs text-muted font-body">
            Reset unit &amp; antrean
          </button>
        </div>
      </div>
    </div>
  )
}
