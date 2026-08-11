import { useState, useEffect, useCallback } from 'react'
import * as customerDb from '../lib/customerDb'

export function useCustomersPage() {
  const [customers, setCustomers] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState(null)
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState(null)
  const [historyByCustomer, setHistoryByCustomer] = useState({})

  const refresh = useCallback(async () => {
    try {
      const rows = await customerDb.fetchCustomers()
      setCustomers(rows)
      setLoadError(null)
    } catch (e) {
      setLoadError(e.message || 'Gagal memuat data pelanggan')
    } finally {
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    refresh()
    const unsubscribe = customerDb.subscribeToCustomerChanges(() => refresh())
    return unsubscribe
  }, [refresh])

  async function toggleExpand(id) {
    const next = expandedId === id ? null : id
    setExpandedId(next)
    if (next && !historyByCustomer[next]) {
      try {
        const history = await customerDb.fetchHistoryForCustomer(next)
        setHistoryByCustomer((prev) => ({ ...prev, [next]: history }))
      } catch (e) {
        console.error('Gagal memuat riwayat pelanggan:', e)
      }
    }
  }

  async function saveNotes(id, notes) {
    try {
      await customerDb.updateCustomerNotes(id, notes)
    } catch (e) {
      window.alert('Gagal menyimpan catatan: ' + e.message)
    }
  }

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return c.name.toLowerCase().includes(q) || (c.phone || '').includes(q)
  })

  const now = new Date()
  const newThisMonth = customers.filter((c) => {
    const d = new Date(c.createdAt)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length

  const returningCount = customers.filter((c) => c.totalVisits > 1).length

  return {
    loaded,
    loadError,
    customers: filtered,
    totalCount: customers.length,
    returningCount,
    newThisMonth,
    search,
    setSearch,
    expandedId,
    toggleExpand,
    historyByCustomer,
    saveNotes,
  }
}
