import { useState } from 'react'
import { CalendarClock, Check, X, Phone, LogIn } from 'lucide-react'
import { useBookingsPanel } from '../hooks/useBookingsPanel'
import { formatRupiah } from '../lib/format'
import { PAYMENT_METHODS } from '../lib/constants'

function BookingRow({ b, onConfirm, onCancel, onCheckIn }) {
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('cash')

  return (
    <div className="rounded px-3 py-2 bg-ink flex flex-col gap-1">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-sm text-sand font-body font-semibold">{b.customerName}</div>
          <div className="text-xs text-muted font-body flex items-center gap-1">
            <Phone size={10} /> {b.customerPhone}
          </div>
        </div>
        <span
          className={`text-[10px] uppercase tracking-wider font-body px-2 py-0.5 rounded-full ${
            b.status === 'confirmed' ? 'bg-trail text-ink' : 'bg-flag text-ink'
          }`}
        >
          {b.status === 'confirmed' ? 'Dikonfirmasi' : 'Menunggu'}
        </span>
      </div>
      <div className="text-xs text-muted font-body">
        {b.unitName} &middot; {b.bookingDate} {b.startTime} &middot; {b.durationMinutes} menit &middot;{' '}
        <span className="text-trail">{formatRupiah(b.amount)}</span>
      </div>

      {!checkInOpen ? (
        <div className="flex gap-2 mt-1">
          {b.status !== 'confirmed' && (
            <button
              onClick={() => onConfirm(b.id)}
              className="flex-1 rounded py-1 text-xs font-body flex items-center justify-center gap-1 bg-panel text-sand border border-line"
            >
              <Check size={12} /> Konfirmasi
            </button>
          )}
          <button
            onClick={() => setCheckInOpen(true)}
            className="flex-1 rounded py-1 text-xs font-body flex items-center justify-center gap-1 bg-trail text-ink font-semibold"
          >
            <LogIn size={12} /> Check-in
          </button>
          <button
            onClick={() => onCancel(b.id)}
            className="flex-1 rounded py-1 text-xs font-body flex items-center justify-center gap-1 bg-panel text-muted border border-line"
          >
            <X size={12} /> Batalkan
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2 mt-1 rounded p-2 bg-panel border border-line">
          <div className="text-xs text-muted font-body">Pelanggan sudah datang &amp; bayar pakai:</div>
          <div className="flex gap-1.5">
            {PAYMENT_METHODS.map((m) => (
              <button
                key={m.value}
                onClick={() => setPaymentMethod(m.value)}
                className={`flex-1 rounded px-2 py-1 text-xs font-body ${
                  paymentMethod === m.value ? 'bg-trail text-ink font-semibold' : 'bg-ink text-muted border border-line'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCheckInOpen(false)}
              className="flex-1 rounded py-1 text-xs font-body bg-ink text-muted border border-line"
            >
              Batal
            </button>
            <button
              onClick={() => {
                onCheckIn(b, paymentMethod)
                setCheckInOpen(false)
              }}
              className="flex-1 rounded py-1 text-xs font-semibold font-body bg-trail text-ink"
            >
              Mulai Timer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function BookingsPanel() {
  const { bookings, loaded, confirmBooking, cancelBooking, checkIn } = useBookingsPanel()

  if (!loaded) return null

  return (
    <div className="rounded-lg p-4 bg-panel border border-line">
      <div className="flex items-center gap-2 mb-3">
        <CalendarClock size={16} className="text-flag" />
        <span className="text-sm uppercase tracking-wider text-muted font-body">Booking Online Masuk</span>
        <span className="ml-auto text-xs font-mono-timer text-muted">{bookings.length}</span>
      </div>

      {bookings.length === 0 ? (
        <div className="text-xs text-center py-3 text-muted font-body">Belum ada booking online</div>
      ) : (
        <div className="flex flex-col gap-2">
          {bookings.map((b) => (
            <BookingRow key={b.id} b={b} onConfirm={confirmBooking} onCancel={cancelBooking} onCheckIn={checkIn} />
          ))}
        </div>
      )}
    </div>
  )
}
