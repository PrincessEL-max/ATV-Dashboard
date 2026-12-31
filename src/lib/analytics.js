import { startOfDay, startOfWeek, startOfMonth } from './format'
import { PAYMENT_METHODS } from './constants'

export function revenueByPeriod(transactions, granularity) {
  const now = new Date()
  const buckets = []

  if (granularity === 'day') {
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      const start = startOfDay(d).getTime()
      const end = start + 24 * 60 * 60 * 1000
      buckets.push({ label: d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' }), start, end })
    }
  } else if (granularity === 'week') {
    for (let i = 7; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(d.getDate() - i * 7)
      const start = startOfWeek(d).getTime()
      const end = start + 7 * 24 * 60 * 60 * 1000
      buckets.push({ label: new Date(start).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' }), start, end })
    }
  } else {
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const start = startOfMonth(d).getTime()
      const end = startOfMonth(new Date(d.getFullYear(), d.getMonth() + 1, 1)).getTime()
      buckets.push({ label: d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }), start, end })
    }
  }

  return buckets.map((b) => ({
    label: b.label,
    total: transactions.filter((t) => t.paymentMethod !== 'unpaid' && t.startTime >= b.start && t.startTime < b.end).reduce((s, t) => s + t.amount, 0),
  }))
}

export function paymentMethodBreakdown(transactions) {
  return PAYMENT_METHODS.map((m) => {
    const matching = transactions.filter((t) => (t.paymentMethod || 'cash') === m.value)
    return { method: m.value, label: m.label, total: matching.reduce((s, t) => s + t.amount, 0), count: matching.length }
  }).filter((m) => m.count > 0)
}

export function fleetPerformance(transactions, units) {
  return units
    .map((u) => {
      const matching = transactions.filter((t) => t.unitId === u.id)
      return {
        name: u.name,
        totalRevenue: matching.filter((t) => t.paymentMethod !== 'unpaid').reduce((s, t) => s + t.amount, 0),
        totalSessions: matching.length,
      }
    })
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
}

export function bookingTrend(bookings, days = 14) {
  const now = new Date()
  const buckets = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    buckets.push({ dateStr, label: d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' }) })
  }
  return buckets.map((b) => {
    const dayBookings = bookings.filter((bk) => bk.bookingDate === b.dateStr)
    return {
      label: b.label,
      pending: dayBookings.filter((bk) => bk.status === 'pending').length,
      confirmed: dayBookings.filter((bk) => bk.status === 'confirmed').length,
      completed: dayBookings.filter((bk) => bk.status === 'completed').length,
      cancelled: dayBookings.filter((bk) => bk.status === 'cancelled').length,
    }
  })
}
