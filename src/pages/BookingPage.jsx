import { useBookingPage } from '../hooks/useBookingPage'
import { formatRupiah } from '../lib/format'
import { toDateInputValue } from '../lib/scheduling'
import { RATE, SESSION_MIN, BOOKING_DAYS_AHEAD } from '../lib/constants'
import AtvPhotoCard from '../components/AtvPhotoCard'
import TimeSlotGrid from '../components/TimeSlotGrid'
import { ChevronUp, ChevronDown, MapPin } from 'lucide-react'

function maxDateValue() {
  const d = new Date()
  d.setDate(d.getDate() + BOOKING_DAYS_AHEAD)
  return toDateInputValue(d)
}

export default function BookingPage() {
  const b = useBookingPage()

  if (!b.loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink text-muted font-body">Memuat...</div>
    )
  }

  if (b.successBooking) {
    const s = b.successBooking
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink font-body p-4">
        <div className="max-w-md w-full rounded-lg p-6 bg-panel border border-trail flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-full bg-trail flex items-center justify-center text-ink text-2xl font-display font-bold">
            ✓
          </div>
          <div className="text-xl font-display font-semibold text-sand">Reservasi Tercatat!</div>
          <p className="text-sm text-muted">
            Status: <span className="text-flag font-semibold">menunggu konfirmasi</span> dari operator. Kami akan
            hubungi kamu di nomor yang didaftarkan untuk konfirmasi.
          </p>
          <div className="w-full rounded-md p-3 bg-ink text-left text-sm flex flex-col gap-1 mt-2">
            <div className="flex justify-between"><span className="text-muted">Unit</span><span className="text-sand">{s.unitName}</span></div>
            <div className="flex justify-between"><span className="text-muted">Tanggal</span><span className="text-sand">{s.bookingDate}</span></div>
            <div className="flex justify-between"><span className="text-muted">Jam</span><span className="text-sand">{s.startTime}</span></div>
            <div className="flex justify-between"><span className="text-muted">Durasi</span><span className="text-sand">{s.durationMinutes} menit</span></div>
            <div className="flex justify-between"><span className="text-muted">Total</span><span className="text-trail font-semibold">{formatRupiah(s.amount)}</span></div>
          </div>
          <button onClick={b.reset} className="w-full rounded-md py-2.5 text-sm font-semibold font-body bg-trail text-ink mt-2">
            Pesan Lagi
          </button>
        </div>
      </div>
    )
  }

  const selectedUnit = b.units.find((u) => u.id === b.selectedUnitId)
  const durationMinutes = b.sessions * SESSION_MIN

  return (
    <div className="min-h-screen bg-ink font-body p-4 md:p-6">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        <div className="text-center py-4">
          <div className="text-3xl md:text-4xl font-display font-bold text-sand tracking-wide">SEWA ATV ADVENTURE</div>
          <div className="flex items-center justify-center gap-1 text-xs text-muted font-body mt-1 uppercase tracking-widest">
            <MapPin size={12} /> Reservasi online — bayar &amp; check-in di lokasi
          </div>
        </div>

        {b.loadError && (
          <div className="text-xs rounded-md px-3 py-2 font-body bg-panel text-flag border border-flag">
            Gagal memuat data: {b.loadError}
          </div>
        )}

        <div>
          <div className="text-sm uppercase tracking-wider text-muted font-body mb-3">1. Pilih ATV</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {b.units.map((unit) => (
              <AtvPhotoCard
                key={unit.id}
                unit={unit}
                selected={unit.id === b.selectedUnitId}
                available={unit.status !== 'maintenance'}
                onSelect={b.selectUnit}
              />
            ))}
          </div>
        </div>

        {selectedUnit && (
          <div>
            <div className="text-sm uppercase tracking-wider text-muted font-body mb-3">2. Pilih Tanggal &amp; Jam</div>
            <div className="rounded-lg p-4 bg-panel border border-line flex flex-col gap-3">
              <input
                type="date"
                value={b.selectedDate}
                min={toDateInputValue(new Date())}
                max={maxDateValue()}
                onChange={(e) => b.selectDate(e.target.value)}
                className="rounded px-2 py-1.5 text-sm font-body bg-ink text-sand border border-line self-start"
              />
              <TimeSlotGrid
                existingBookings={b.existingBookings}
                durationMinutes={durationMinutes}
                selectedSlot={b.selectedSlot}
                onSelect={b.selectSlot}
              />
              <div className="text-xs text-muted font-body">Slot yang tercoret sudah dipesan — halaman ini update otomatis kalau ada yang baru pesan.</div>
            </div>
          </div>
        )}

        {b.selectedSlot && (
          <div>
            <div className="text-sm uppercase tracking-wider text-muted font-body mb-3">3. Durasi &amp; Data Diri</div>
            <div className="rounded-lg p-4 bg-panel border border-line flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted font-body">Durasi sewa</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => b.setSessions(Math.max(1, b.sessions - 1))} className="rounded p-1 bg-ink border border-line">
                    <ChevronDown size={14} className="text-sand" />
                  </button>
                  <span className="font-mono-timer text-sand text-sm min-w-16 text-center">{durationMinutes} mnt</span>
                  <button onClick={() => b.setSessions(b.sessions + 1)} className="rounded p-1 bg-ink border border-line">
                    <ChevronUp size={14} className="text-sand" />
                  </button>
                </div>
              </div>
              <div className="flex justify-between text-sm font-body">
                <span className="text-muted">Total biaya</span>
                <span className="text-trail font-semibold">{formatRupiah(b.sessions * RATE)}</span>
              </div>
              <input
                value={b.customerName}
                onChange={(e) => b.setCustomerName(e.target.value)}
                placeholder="Nama lengkap"
                className="rounded px-3 py-2 text-sm font-body bg-ink text-sand border border-line"
              />
              <input
                value={b.customerPhone}
                onChange={(e) => b.setCustomerPhone(e.target.value)}
                placeholder="Nomor WhatsApp/HP"
                className="rounded px-3 py-2 text-sm font-body bg-ink text-sand border border-line"
              />
              {b.submitError && <div className="text-xs text-siren font-body">{b.submitError}</div>}
              <button
                onClick={b.submit}
                disabled={b.submitting || !b.customerName.trim() || !b.customerPhone.trim()}
                className="w-full rounded-md py-3 text-sm font-semibold font-body bg-trail text-ink disabled:opacity-40"
              >
                {b.submitting ? 'Memproses...' : 'Pesan Sekarang'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
