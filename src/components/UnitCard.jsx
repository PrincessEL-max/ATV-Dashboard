import { Play, Square, Wrench, Plus, ChevronUp, ChevronDown, Trash2 } from 'lucide-react'
import { RATE, SESSION_MIN, STATUS_META, PAYMENT_METHODS } from '../lib/constants'
import { formatCountdown, formatRupiah } from '../lib/format'

export default function UnitCard({
  unit,
  now,
  formOpen,
  formName,
  formPhone,
  formSessions,
  formPaymentMethod,
  onOpenForm,
  onCloseForm,
  onNameChange,
  onPhoneChange,
  onSessionsChange,
  onPaymentMethodChange,
  onConfirmStart,
  onEnd,
  onExtend,
  onToggleMaintenance,
  onDelete,
  canDelete,
}) {
  const session = unit.session
  const remaining = session ? session.endTime - now : null
  const isExpired = remaining !== null && remaining <= 0
  const isWarning = remaining !== null && remaining > 0 && remaining <= 2 * 60 * 1000
  const meta = STATUS_META[unit.status]

  const timerClass = isExpired ? 'text-siren' : isWarning ? 'text-flag' : 'text-sand'

  return (
    <div className={`rounded-lg p-4 flex flex-col gap-3 bg-panel border ${isExpired ? 'border-siren' : 'border-line'}`}>
      <div className="flex items-center justify-between">
        <div className="text-lg font-semibold text-sand font-display tracking-wide">{unit.name}</div>
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${meta.colorClass}`} />
          <span className={`text-xs uppercase tracking-wider font-body ${meta.textClass}`}>
            {isExpired ? 'Waktu Habis' : meta.label}
          </span>
        </div>
      </div>

      {unit.status === 'renting' && session && (
        <div className="flex flex-col items-center py-2">
          <div className={`font-mono-timer text-5xl font-bold leading-none ${timerClass} ${isExpired ? 'atv-blink' : ''}`}>
            {formatCountdown(remaining)}
          </div>
          <div className="text-sm mt-1 text-muted font-body">{session.customerName}</div>
          <div className="text-xs mt-0.5 text-muted font-body">
            {session.sessions} sesi &middot; {formatRupiah(session.sessions * RATE)}
          </div>
          <div className="flex gap-2 mt-3 w-full">
            <button
              onClick={() => onEnd(unit)}
              className="flex-1 rounded-md py-2 text-sm flex items-center justify-center gap-1 font-body bg-ink text-sand border border-line"
            >
              <Square size={14} /> Selesai
            </button>
            <button
              onClick={() => onExtend(unit)}
              className="flex-1 rounded-md py-2 text-sm flex items-center justify-center gap-1 font-body font-semibold bg-trail text-ink"
            >
              <Plus size={14} /> {SESSION_MIN} Menit
            </button>
          </div>
        </div>
      )}

      {unit.status === 'maintenance' && (
        <div className="flex flex-col items-center py-4 gap-3">
          <Wrench size={28} className="text-flag" />
          <div className="text-sm text-muted font-body">Unit sedang dalam perbaikan</div>
          <button
            onClick={() => onToggleMaintenance(unit, false)}
            className="rounded-md px-3 py-1.5 text-sm font-body bg-ink text-sand border border-line"
          >
            Set Standby
          </button>
        </div>
      )}

      {unit.status === 'standby' && !formOpen && (
        <div className="flex flex-col gap-2">
          <button
            onClick={() => onOpenForm(unit)}
            className="w-full rounded-md py-2.5 text-sm flex items-center justify-center gap-2 font-body font-semibold bg-trail text-ink"
          >
            <Play size={15} /> Mulai Sewa
          </button>
          <div className="flex justify-between">
            <button onClick={() => onToggleMaintenance(unit, true)} className="text-xs flex items-center gap-1 text-muted font-body">
              <Wrench size={12} /> Servis
            </button>
            {canDelete && (
              <button onClick={() => onDelete(unit)} className="text-xs flex items-center gap-1 text-muted font-body">
                <Trash2 size={12} /> Hapus
              </button>
            )}
          </div>
        </div>
      )}

      {unit.status === 'standby' && formOpen && (
        <div className="flex flex-col gap-2 rounded-md p-3 bg-ink">
          <input
            autoFocus
            value={formName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Nama penyewa"
            className="rounded px-2 py-1.5 text-sm font-body bg-panel text-sand border border-line"
          />
          <input
            value={formPhone}
            onChange={(e) => onPhoneChange(e.target.value)}
            placeholder="No. HP (opsional, buat data pelanggan)"
            className="rounded px-2 py-1.5 text-sm font-body bg-panel text-sand border border-line"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted font-body">Sesi ({SESSION_MIN} mnt)</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onSessionsChange(Math.max(1, formSessions - 1))}
                className="rounded p-1 bg-panel border border-line"
              >
                <ChevronDown size={14} className="text-sand" />
              </button>
              <span className="font-mono-timer text-sand min-w-5 text-center">{formSessions}</span>
              <button onClick={() => onSessionsChange(formSessions + 1)} className="rounded p-1 bg-panel border border-line">
                <ChevronUp size={14} className="text-sand" />
              </button>
            </div>
          </div>
          <div className="text-xs flex justify-between font-body text-muted">
            <span>{formSessions * SESSION_MIN} menit</span>
            <span className="text-trail font-semibold">{formatRupiah(formSessions * RATE)}</span>
          </div>
          <div className="flex gap-1.5">
            {PAYMENT_METHODS.map((m) => (
              <button
                key={m.value}
                onClick={() => onPaymentMethodChange(m.value)}
                className={`flex-1 rounded px-2 py-1 text-xs font-body ${
                  formPaymentMethod === m.value ? 'bg-trail text-ink font-semibold' : 'bg-panel text-muted border border-line'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2 mt-1">
            <button
              onClick={onCloseForm}
              className="flex-1 rounded-md py-1.5 text-sm font-body bg-panel text-muted border border-line"
            >
              Batal
            </button>
            <button
              onClick={() => onConfirmStart(unit)}
              disabled={!formName.trim()}
              className={`flex-1 rounded-md py-1.5 text-sm font-semibold font-body text-ink ${
                formName.trim() ? 'bg-trail' : 'bg-line'
              }`}
            >
              Mulai
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
