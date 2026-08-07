import { useState, useEffect, useCallback } from 'react'
import * as db from '../lib/db'
import * as bookingDb from '../lib/bookingDb'
import { RATE, SESSION_MIN } from '../lib/constants'
import { toDateInputValue } from '../lib/scheduling'

export function useBookingPage() {
  const [units, setUnits] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState(null)

  const [selectedUnitId, setSelectedUnitId] = useState(null)
  const [selectedDate, setSelectedDate] = useState(toDateInputValue(new Date()))
  const [existingBookings, setExistingBookings] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [sessions, setSessions] = useState(1)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [successBooking, setSuccessBooking] = useState(null)

  const loadUnits = useCallback(async () => {
    try {
      const data = await db.fetchAll()
      setUnits(data.units)
      setLoadError(null)
    } catch (e) {
      setLoadError(e.message || 'Gagal memuat data')
    } finally {
      setLoaded(true)
    }
  }, [])

  const loadBookingsForSelection = useCallback(async () => {
    if (!selectedUnitId || !selectedDate) {
      setExistingBookings([])
      return
    }
    try {
      const rows = await bookingDb.fetchBookingsForUnitDate(selectedUnitId, selectedDate)
      setExistingBookings(rows)
    } catch (e) {
      console.error('Gagal memuat ketersediaan:', e)
    }
  }, [selectedUnitId, selectedDate])

  useEffect(() => {
    loadUnits()
  }, [loadUnits])

  useEffect(() => {
    loadBookingsForSelection()
  }, [loadBookingsForSelection])

  // Live availability: refresh whenever any booking anywhere changes.
  useEffect(() => {
    const unsubscribe = bookingDb.subscribeToBookingChanges(() => {
      loadBookingsForSelection()
    })
    return unsubscribe
  }, [loadBookingsForSelection])

  function selectUnit(unitId) {
    setSelectedUnitId(unitId)
    setSelectedSlot(null)
    setSubmitError(null)
  }

  function selectDate(dateStr) {
    setSelectedDate(dateStr)
    setSelectedSlot(null)
    setSubmitError(null)
  }

  function selectSlot(slot) {
    setSelectedSlot(slot)
    setSubmitError(null)
  }

  async function submit() {
    if (!selectedUnitId || !selectedSlot || !customerName.trim() || !customerPhone.trim()) return
    const unit = units.find((u) => u.id === selectedUnitId)
    if (!unit) return

    setSubmitting(true)
    setSubmitError(null)
    try {
      const durationMinutes = sessions * SESSION_MIN
      const result = await bookingDb.createBooking({
        unit,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        date: selectedDate,
        startTime: selectedSlot,
        durationMinutes,
        sessions,
        amount: sessions * RATE,
      })
      if (!result.success) {
        setSubmitError('Slot ini baru saja dipesan orang lain. Coba pilih jam lain.')
        await loadBookingsForSelection()
        setSelectedSlot(null)
        return
      }
      setSuccessBooking(result.booking)
    } catch (e) {
      setSubmitError(e.message || 'Gagal membuat reservasi')
    } finally {
      setSubmitting(false)
    }
  }

  function reset() {
    setSelectedUnitId(null)
    setSelectedSlot(null)
    setSessions(1)
    setCustomerName('')
    setCustomerPhone('')
    setSubmitError(null)
    setSuccessBooking(null)
  }

  return {
    loaded,
    loadError,
    units,
    selectedUnitId,
    selectedDate,
    existingBookings,
    selectedSlot,
    sessions,
    setSessions,
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone,
    submitting,
    submitError,
    successBooking,
    selectUnit,
    selectDate,
    selectSlot,
    submit,
    reset,
  }
}
