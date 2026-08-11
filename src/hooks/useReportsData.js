import { useState, useEffect, useCallback } from 'react'
import * as db from '../lib/db'
import * as bookingDb from '../lib/bookingDb'
import { revenueByPeriod, paymentMethodBreakdown, fleetPerformance, bookingTrend } from '../lib/analytics'
import { toDateInputValue } from '../lib/scheduling'

export function useReportsData() {
  const [transactions, setTransactions] = useState([])
  const [units, setUnits] = useState([])
  const [bookings, setBookings] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState(null)
  const [granularity, setGranularity] = useState('day') // 'day' | 'week' | 'month'

  const refresh = useCallback(async () => {
    try {
      const rangeStart = new Date()
      rangeStart.setDate(rangeStart.getDate() - 13)
      const [core, bookingRows] = await Promise.all([
        db.fetchAll(),
        bookingDb.fetchBookingsInRange(toDateInputValue(rangeStart), toDateInputValue(new Date())),
      ])
      setTransactions(core.transactions)
      setUnits(core.units)
      setBookings(bookingRows)
      setLoadError(null)
    } catch (e) {
      setLoadError(e.message || 'Gagal memuat data laporan')
    } finally {
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    refresh()
    const unsubCore = db.subscribeToChanges(() => refresh())
    const unsubBooking = bookingDb.subscribeToBookingChanges(() => refresh())
    return () => {
      unsubCore()
      unsubBooking()
    }
  }, [refresh])

  return {
    loaded,
    loadError,
    granularity,
    setGranularity,
    revenueTrend: revenueByPeriod(transactions, granularity),
    paymentBreakdown: paymentMethodBreakdown(transactions),
    fleetStats: fleetPerformance(transactions, units),
    bookingTrendData: bookingTrend(bookings, 14),
  }
}
