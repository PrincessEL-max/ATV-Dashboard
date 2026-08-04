import { useState, useEffect, useRef } from 'react'
import { DEFAULT_UNITS, RATE, SESSION_MIN } from '../lib/constants'
import { loadState, saveState } from '../lib/storage'

export function useDashboardState() {
  const [units, setUnits] = useState(DEFAULT_UNITS)
  const [transactions, setTransactions] = useState([])
  const [queue, setQueue] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [now, setNow] = useState(Date.now())
  const [muted, setMuted] = useState(false)

  const [startFormUnitId, setStartFormUnitId] = useState(null)
  const [formName, setFormName] = useState('')
  const [formSessions, setFormSessions] = useState(1)
  const [pendingQueueId, setPendingQueueId] = useState(null)

  const audioCtxRef = useRef(null)

  // ---- load once on mount ----
  useEffect(() => {
    let cancelled = false
    loadState().then((saved) => {
      if (cancelled) return
      if (saved) {
        setUnits(Array.isArray(saved.units) && saved.units.length ? saved.units : DEFAULT_UNITS)
        setTransactions(Array.isArray(saved.transactions) ? saved.transactions : [])
        setQueue(Array.isArray(saved.queue) ? saved.queue : [])
      }
      setLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // ---- persist on change (debounced) ----
  useEffect(() => {
    if (!loaded) return
    const t = setTimeout(() => {
      saveState({ units, transactions, queue }).then((ok) => setSaveError(!ok))
    }, 400)
    return () => clearTimeout(t)
  }, [units, transactions, queue, loaded])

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
  function addUnit() {
    const name = window.prompt('Nama unit baru (contoh: ATV 03)')
    if (!name || !name.trim()) return
    setUnits((prev) => [...prev, { id: 'u' + Date.now(), name: name.trim(), status: 'standby', session: null }])
  }

  function removeUnit(unit) {
    if (!window.confirm(`Hapus ${unit.name}?`)) return
    setUnits((prev) => prev.filter((u) => u.id !== unit.id))
  }

  function toggleMaintenance(unit, toMaintenance) {
    setUnits((prev) =>
      prev.map((u) => (u.id === unit.id ? { ...u, status: toMaintenance ? 'maintenance' : 'standby' } : u))
    )
  }

  // ---- start-session inline form ----
  function openForm(unit) {
    setStartFormUnitId(unit.id)
    setFormName('')
    setFormSessions(1)
    setPendingQueueId(null)
  }

  function closeForm() {
    setStartFormUnitId(null)
    setPendingQueueId(null)
  }

  function confirmStart(unit) {
    if (!formName.trim()) return
    const startTime = Date.now()
    const endTime = startTime + formSessions * SESSION_MIN * 60 * 1000
    const amount = formSessions * RATE
    const customerName = formName.trim()

    setUnits((prev) =>
      prev.map((u) =>
        u.id === unit.id ? { ...u, status: 'renting', session: { customerName, sessions: formSessions, startTime, endTime } } : u
      )
    )
    setTransactions((prev) => [
      ...prev,
      {
        id: 't' + startTime + Math.random().toString(36).slice(2, 6),
        unitId: unit.id,
        unitName: unit.name,
        customerName,
        sessions: formSessions,
        amount,
        startTime,
      },
    ])
    if (pendingQueueId) setQueue((prev) => prev.filter((q) => q.id !== pendingQueueId))
    setStartFormUnitId(null)
    setPendingQueueId(null)
  }

  function endSession(unit) {
    if (!window.confirm(`Akhiri sesi ${unit.session ? unit.session.customerName : ''} sekarang?`)) return
    setUnits((prev) => prev.map((u) => (u.id === unit.id ? { ...u, status: 'standby', session: null } : u)))
  }

  function extendSession(unit) {
    const startTime = Date.now()
    setUnits((prev) =>
      prev.map((u) => {
        if (u.id !== unit.id || !u.session) return u
        const base = Math.max(u.session.endTime, startTime)
        return { ...u, session: { ...u.session, sessions: u.session.sessions + 1, endTime: base + SESSION_MIN * 60 * 1000 } }
      })
    )
    setTransactions((prev) => [
      ...prev,
      {
        id: 't' + startTime + Math.random().toString(36).slice(2, 6),
        unitId: unit.id,
        unitName: unit.name,
        customerName: unit.session.customerName,
        sessions: 1,
        amount: RATE,
        startTime,
      },
    ])
  }

  // ---- queue actions ----
  function addToQueue(name) {
    setQueue((prev) => [...prev, { id: 'q' + Date.now(), name: name.trim(), addedTime: Date.now() }])
  }

  function removeFromQueue(id) {
    setQueue((prev) => prev.filter((q) => q.id !== id))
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
    loadState().then((saved) => {
      if (saved) {
        setUnits(Array.isArray(saved.units) ? saved.units : [])
        setTransactions(Array.isArray(saved.transactions) ? saved.transactions : [])
        setQueue(Array.isArray(saved.queue) ? saved.queue : [])
      }
    })
  }

  function resetData() {
    if (!window.confirm('Hapus semua data dashboard (unit, transaksi, antrean)? Tindakan ini tidak bisa dibatalkan.')) return
    setUnits(DEFAULT_UNITS)
    setTransactions([])
    setQueue([])
    saveState({ units: DEFAULT_UNITS, transactions: [], queue: [] })
  }

  return {
    loaded,
    units,
    transactions,
    queue,
    now,
    muted,
    saveError,
    setMuted,
    startForm: { unitId: startFormUnitId, name: formName, sessions: formSessions },
    setFormName,
    setFormSessions,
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
