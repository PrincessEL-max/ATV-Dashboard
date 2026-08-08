import { useState, useEffect, useCallback } from 'react'
import * as bookingDb from '../lib/bookingDb'

export function useBookingsPanel() {
  const [bookings, setBookings] = useState([])
  const [loaded, setLoaded] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const rows = await bookingDb.fetchUpcomingBookings()
      setBookings(rows)
    } catch (e) {
      console.error('Gagal memuat booking:', e)
    } finally {
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    refresh()
    const unsubscribe = bookingDb.subscribeToBookingChanges(() => refresh())
    return unsubscribe
  }, [refresh])

  async function confirmBooking(id) {
    try {
      await bookingDb.updateBookingStatus(id, 'confirmed')
    } catch (e) {
      window.alert('Gagal konfirmasi booking: ' + e.message)
    }
  }

  async function cancelBooking(id) {
    if (!window.confirm('Batalkan booking ini?')) return
    try {
      await bookingDb.updateBookingStatus(id, 'cancelled')
    } catch (e) {
      window.alert('Gagal membatalkan booking: ' + e.message)
    }
  }

  async function checkIn(booking, paymentMethod) {
    try {
      const result = await bookingDb.checkInBooking(booking, paymentMethod)
      if (!result.success) {
        window.alert(`${booking.unitName} sedang dipakai orang lain saat ini. Selesaikan/pindahkan dulu sesi yang sedang jalan sebelum check-in booking ini.`)
      }
    } catch (e) {
      window.alert('Gagal check-in: ' + e.message)
    }
  }

  return { bookings, loaded, confirmBooking, cancelBooking, checkIn }
}
