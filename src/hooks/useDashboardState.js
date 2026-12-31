import { useState, useEffect, useRef, useCallback } from 'react'
import * as db from '../lib/db'

export function useDashboardState() {
  const [units, setUnits] = useState([])
  const [transactions, setTransactions] = useState([])
  const [queue, setQueue] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState(null)
  const [now, setNow] = useState(Date.now())
  const [muted, setMuted] = useState(false)

  const [startFormUnitId, setStartFormUnitId] = useState(null)
  const [formName, setFormName] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formSessions, setFormSessions] = useState(1)
  const [formPaymentMethod, setFormPaymentMethod] = useState('cash')
  const [pendingQueueId, setPendingQueueId] = useState(null)

  const audioCtxRef = useRef(null)

  const refreshFromServer = useCallback(async () => {
    try {
      const data = await db.fetchAll()
      setUnits(data.units)
      setTransactions(data.transactions)
      setQueue(data.queue)
      setLoadError(null)
    } catch (e) {
      console.error('Gagal memuat data dari Supabase:', e)
      setLoadError(e.message || 'Gagal memuat data')
    } finally {
      setLoaded(true)
    }
  }, [])

  // ---- initial load + realtime subscription ----
  useEffect(() => {
    refreshFromServer()
    const unsubscribe = db.subscribeToChanges(() => {
      refreshFromServer()
    })
    return unsubscribe
  }, [refreshFromServer])

  // ---- 1s clock tick, drives all countdowns ----
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  // ---- unlock Web Audio on first user gesture (autoplay policy) ----
  useEffect(() => {
    const unlock = () => {
      if (!audioCtxRef.current) {
        try {
          audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
        } catch {
          /* no audio support, ignore */
        }
      }
      window.removeEventListener('click', unlock)
    }
    window.addEventListener('click', unlock)
    return () => window.removeEventListener('click', unlock)
  }, [])

  // ---- alarm beep while any session is expired and not acknowledged ----
  useEffect(() => {
    const anyExpired = units.some((u) => u.status === 'renting' && u.session && u.session.endTime <= now)
    if (!anyExpired || muted) return
    const ctx = audioCtxRef.current
    if (!ctx) return
    if (ctx.state === 'suspended') ctx.resume()
    try {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = 880
      gain.gain.setValueAtTime(0.12, ctx.currentTime)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.15)
    } catch {
      /* ignore */
    }
  }, [now, muted, units])

  // ---- unit actions ----
  async function addUnit() {
    const name = window.prompt('Nama unit baru (contoh: ATV 03)')
    if (!name || !name.trim()) return
    try {
      await db.insertUnit(name.trim())
    } catch (e) {
      window.alert('Gagal menambah unit: ' + e.message)
    }
  }

  async function removeUnit(unit) {
    if (!window.confirm(`Hapus ${unit.name}?`)) return
    try {
      await db.deleteUnit(unit.id)
    } catch (e) {
      window.alert('Gagal menghapus unit: ' + e.message)
    }
  }

  async function toggleMaintenance(unit, toMaintenance) {
    try {
      await db.setUnitMaintenance(unit.id, toMaintenance)
    } catch (e) {
      window.alert('Gagal mengubah status unit: ' + e.message)
    }
  }

  // ---- start-session inline form ----
  function openForm(unit) {
    setStartFormUnitId(unit.id)
    setFormName('')
    setFormPhone('')
    setFormSessions(1)
    setFormPaymentMethod('cash')
    setPendingQueueId(null)
  }

  function closeForm() {
    setStartFormUnitId(null)
    setPendingQueueId(null)
  }

  async function confirmStart(unit) {
    if (!formName.trim()) return
    const customerName = formName.trim()
    try {
      const started = await db.startUnitSession(unit, customerName, formSessions, formPaymentMethod, formPhone)
      if (!started) {
        window.alert(`${unit.name} baru saja mulai dipakai dari device lain. Coba pilih unit lain.`)
        return
      }
      if (pendingQueueId) await db.deleteQueueEntry(pendingQueueId)
      setStartFormUnitId(null)
      setPendingQueueId(null)
    } catch (e) {
      window.alert('Gagal memulai sesi: ' + e.message)
    }
  }

  async function endSession(unit) {
    if (!window.confirm(`Akhiri sesi ${unit.session ? unit.session.customerName : ''} sekarang?`)) return
    try {
      await db.endUnitSession(unit)
    } catch (e) {
      window.alert('Gagal mengakhiri sesi: ' + e.message)
    }
  }

  async function extendSession(unit, paymentMethod = 'unpaid') {
    try {
      await db.extendUnitSession(unit, paymentMethod)
    } catch (e) {
      window.alert('Gagal menambah waktu: ' + e.message)
    }
  }

  // ---- queue actions ----
  async function addToQueue(name) {
    try {
      await db.insertQueueEntry(name.trim())
    } catch (e) {
      window.alert('Gagal menambah antrean: ' + e.message)
    }
  }

  async function removeFromQueue(id) {
    try {
      await db.deleteQueueEntry(id)
    } catch (e) {
      window.alert('Gagal menghapus antrean: ' + e.message)
    }
  }

  function startFromQueue(queueItem) {
    const target = units.find((u) => u.status === 'standby')
    if (!target) return
    setStartFormUnitId(target.id)
    setFormName(queueItem.name)
    setFormSessions(1)
    setPendingQueueId(queueItem.id)
  }

  // ---- misc ----
  function refreshData() {
    refreshFromServer()
  }

  async function resetData() {
    if (!window.confirm('Hapus SEMUA data di database (unit, transaksi, antrean) untuk SEMUA device? Tindakan ini tidak bisa dibatalkan.')) return
    try {
      await Promise.all(units.map((u) => db.deleteUnit(u.id)))
      await Promise.all(queue.map((q) => db.deleteQueueEntry(q.id)))
      await db.insertUnit('ATV 01')
      await db.insertUnit('ATV 02')
      // transactions are kept intentionally — they're your revenue history,
      // not something a "reset" should silently delete. Remove them
      // directly in the Supabase dashboard if you really need to.
    } catch (e) {
      window.alert('Gagal mereset data: ' + e.message)
    }
  }

  return {
    loaded,
    loadError,
    units,
    transactions,
    queue,
    now,
    muted,
    setMuted,
    startForm: { unitId: startFormUnitId, name: formName, phone: formPhone, sessions: formSessions, paymentMethod: formPaymentMethod },
    setFormName,
    setFormPhone,
    setFormSessions,
    setFormPaymentMethod,
    addUnit,
    removeUnit,
    toggleMaintenance,
    openForm,
    closeForm,
    confirmStart,
    endSession,
    extendSession,
    addToQueue,
    removeFromQueue,
    startFromQueue,
    refreshData,
    resetData,
  }
}
