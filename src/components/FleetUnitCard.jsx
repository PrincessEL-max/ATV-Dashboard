import { useState } from 'react'
import { Wrench, History } from 'lucide-react'
import { STATUS_META } from '../lib/constants'
import { formatRupiah } from '../lib/format'

function formatDate(ms) {
  return new Date(ms).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

function isOverdue(dateStr) {
  if (!dateStr) return false
  return new Date(dateStr).getTime() < new Date().setHours(0, 0, 0, 0)
}

export default function FleetUnitCard({ unit, history, totals, logs, onLogService }) {
  const [formOpen, setFormOpen] = useState(false)
  const [description, setDescription] = useState('')
  const [cost, setCost] = useState('')
  const [nextDue, setNextDue] = useState('')
  const [showHistory, setShowHistory] = useState(false)

  const meta = STATUS_META[unit.status]
  const overdue = isOverdue(unit.next_service_due)

  function submit() {
    if (!description.trim()) return
    onLogService(unit, description.trim(), cost ? Number(cost) : null, nextDue || null)
    setDescription('')
    setCost('')
    setNextDue('')
    setFormOpen(false)
  }

  return (
    <div className="rounded-lg p-4 flex flex-col gap-3 bg-panel border border-line">
      <div className="flex items-center justify-between">
        <div className="text-lg font-semibold text-sand font-display tracking-wide">{unit.name}</div>
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${meta.colorClass}`} />
          <span className={`text-xs uppercase tracking-wider font-body ${meta.textClass}`}>{meta.label}</span>
        </div>
      </div>

      <div className="flex justify-between text-xs font-body text-muted">
        <span>{totals.totalSessions} sesi sepanjang waktu</span>
        <span className="text-trail font-semibold">{formatRupiah(totals.totalRevenue)}</span>
      </div>

      <div className={`text-xs font-body rounded px-2 py-1.5 ${overdue ? 'bg-siren/10 text-siren border border-siren' : 'bg-ink text-muted'}`}>
        {unit.next_service_due
          ? `${overdue ? 'Servis lewat jadwal — ' : 'Servis berikutnya: '}${formatDate(new Date(unit.next_service_due).getTime())}`
          : 'Belum ada jadwal servis berikutnya'}
      </div>

      {!formOpen ? (
        <button
          onClick={() => setFormOpen(true)}
          className="w-full rounded-md py-2 text-sm flex items-center justify-center gap-1 font-body bg-ink text-sand border border-line"
        >
          <Wrench size={14} /> Catat Servis
        </button>
      ) : (
        <div className="flex flex-col gap-2 rounded-md p-3 bg-ink">
          <input
            autoFocus
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Apa yang diservis? (contoh: ganti oli, cek rem)"
            className="rounded px-2 py-1.5 text-sm font-body bg-panel text-sand border border-line"
          />
          <div className="flex gap-2">
            <input
              type="number"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              placeholder="Biaya (opsional)"
              className="flex-1 rounded px-2 py-1.5 text-sm font-body bg-panel text-sand border border-line"
            />
            <input
              type="date"
              value={nextDue}
              onChange={(e) => setNextDue(e.target.value)}
              title="Jadwal servis berikutnya (opsional)"
              className="flex-1 rounded px-2 py-1.5 text-sm font-body bg-panel text-sand border border-line"
            />
          </div>
          <div className="flex gap-2 mt-1">
            <button
              onClick={() => setFormOpen(false)}
              className="flex-1 rounded-md py-1.5 text-sm font-body bg-panel text-muted border border-line"
            >
              Batal
            </button>
            <button
              onClick={submit}
              disabled={!description.trim()}
              className={`flex-1 rounded-md py-1.5 text-sm font-semibold font-body text-ink ${description.trim() ? 'bg-trail' : 'bg-line'}`}
            >
              Simpan
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setShowHistory((v) => !v)}
        className="text-xs flex items-center gap-1 text-muted font-body self-start"
      >
        <History size={12} /> {showHistory ? 'Sembunyikan riwayat' : `Lihat riwayat (${history.length} sesi, ${logs.length} servis)`}
      </button>

      {showHistory && (
        <div className="flex flex-col gap-2 max-h-56 overflow-y-auto">
          {logs.length > 0 && (
            <div className="flex flex-col gap-1">
              <div className="text-[10px] uppercase tracking-wider text-muted font-body">Riwayat servis</div>
              {logs.map((l) => (
                <div key={l.id} className="text-xs rounded px-2 py-1 bg-ink font-body flex justify-between gap-2">
                  <span className="text-sand">{l.description}</span>
                  <span className="text-muted shrink-0">{l.serviceDate}</span>
                </div>
              ))}
            </div>
          )}
          {history.length > 0 && (
            <div className="flex flex-col gap-1">
              <div className="text-[10px] uppercase tracking-wider text-muted font-body">Riwayat sewa</div>
              {history.slice(0, 8).map((t) => (
                <div key={t.id} className="text-xs rounded px-2 py-1 bg-ink font-body flex justify-between gap-2">
                  <span className="text-sand">{t.customerName}</span>
                  <span className="text-muted shrink-0">{formatDate(t.startTime)}</span>
                </div>
              ))}
            </div>
          )}
          {logs.length === 0 && history.length === 0 && (
            <div className="text-xs text-center py-2 text-muted font-body">Belum ada riwayat</div>
          )}
        </div>
      )}
    </div>
  )
}
