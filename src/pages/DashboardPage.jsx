import { Plus, Wallet, TrendingUp, Clock } from 'lucide-react'
import { markTransactionPaid } from '../lib/db'
import { useDashboardState } from '../hooks/useDashboardState'
import { formatRupiah, startOfDay, startOfWeek, startOfMonth } from '../lib/format'
import Header from '../components/Header'
import StatCard from '../components/StatCard'
import UnitCard from '../components/UnitCard'
import QueuePanel from '../components/QueuePanel'
import BookingsPanel from '../components/BookingsPanel'
import RevenueChart from '../components/RevenueChart'
import PeakHoursChart from '../components/PeakHoursChart'

export default function DashboardPage() {
  const dash = useDashboardState()

  if (!dash.loaded) {
    return <div className="text-center py-20 text-muted font-body">Memuat data dashboard...</div>
  }

  const { units, transactions, queue, now, muted, loadError } = dash

  const todayStart = startOfDay(new Date()).getTime()
  const weekStart = startOfWeek(new Date()).getTime()
  const monthStart = startOfMonth(new Date()).getTime()

  const paid = transactions.filter((t) => t.paymentMethod !== 'unpaid')
  const unpaid = transactions.filter((t) => t.paymentMethod === 'unpaid')

  async function markPaid(t, method) {
    if (!window.confirm(`${t.customerName} sudah bayar ${formatRupiah(t.amount)}?`)) return
    try {
      await markTransactionPaid(t.id, method)
      dash.refreshData()
    } catch (e) {
      window.alert('Gagal menandai lunas: ' + e.message)
    }
  }

  const revenueToday = paid.filter((t) => t.startTime >= todayStart).reduce((s, t) => s + t.amount, 0)
  const revenueWeek = paid.filter((t) => t.startTime >= weekStart).reduce((s, t) => s + t.amount, 0)
  const revenueMonth = paid.filter((t) => t.startTime >= monthStart).reduce((s, t) => s + t.amount, 0)
  const sessionsToday = transactions.filter((t) => t.startTime >= todayStart).length

  const hasAvailable = units.some((u) => u.status === 'standby')

  return (
    <div className="flex flex-col gap-5">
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
              formPhone={dash.startForm.phone}
              formSessions={dash.startForm.sessions}
              formPaymentMethod={dash.startForm.paymentMethod}
              onOpenForm={dash.openForm}
              onCloseForm={dash.closeForm}
              onNameChange={dash.setFormName}
              onPhoneChange={dash.setFormPhone}
              onSessionsChange={dash.setFormSessions}
              onPaymentMethodChange={dash.setFormPaymentMethod}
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

      {unpaid.length > 0 && (
        <div className="rounded-lg p-4 flex flex-col gap-2 bg-panel border border-flag">
          <span className="text-sm uppercase tracking-wider text-flag font-body">
            Belum Bayar ({formatRupiah(unpaid.reduce((s, t) => s + t.amount, 0))})
          </span>
          {unpaid.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 text-sm font-body text-sand">
              <span>
                {t.customerName} &middot; {t.unitName} &middot; {formatRupiah(t.amount)}
              </span>
              <div className="flex gap-1.5">
                <button onClick={() => markPaid(t, 'cash')} className="rounded px-2 py-1 text-xs bg-trail text-ink font-semibold">
                  Lunas Cash
                </button>
                <button onClick={() => markPaid(t, 'transfer')} className="rounded px-2 py-1 text-xs bg-ink border border-line">
                  Lunas Transfer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-lg p-4 bg-panel border border-line">
        <div className="text-sm uppercase tracking-wider text-muted font-body mb-2">Naik Hari Ini per ATV</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm font-body text-sand">
          {dash.units.map((u) => (
            <div key={u.id} className="flex justify-between rounded px-3 py-2 bg-ink">
              <span>{u.name}</span>
              <span className="font-semibold">
                {transactions
                  .filter((t) => t.unitId === u.id && new Date(t.startTime).toDateString() === new Date().toDateString())
                  .reduce((sum, t) => sum + t.sessions, 0)}
                x
              </span>
            </div>
          ))}
        </div>
      </div>

      <BookingsPanel />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <QueuePanel queue={queue} onAdd={dash.addToQueue} onRemove={dash.removeFromQueue} onStart={dash.startFromQueue} hasAvailable={hasAvailable} />
        <RevenueChart transactions={paid} />
        <PeakHoursChart transactions={transactions} />
      </div>

      <div className="flex justify-end">
        <button onClick={dash.resetData} className="text-xs text-muted font-body">
          Reset unit &amp; antrean
        </button>
      </div>
    </div>
  )
}
