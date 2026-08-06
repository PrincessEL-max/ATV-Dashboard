import { useState, useEffect, useCallback } from 'react'
import * as db from '../lib/db'
import * as fleetDb from '../lib/fleetDb'

export function useFleetState() {
  const [units, setUnits] = useState([])
  const [transactions, setTransactions] = useState([])
  const [serviceLogs, setServiceLogs] = useState([])
  const [accessories, setAccessories] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState(null)

  const refresh = useCallback(async () => {
    try {
      const [core, fleet] = await Promise.all([db.fetchAll(), fleetDb.fetchFleetData()])
      setUnits(core.units)
      setTransactions(core.transactions)
      setServiceLogs(fleet.serviceLogs)
      setAccessories(fleet.accessories)
      setLoadError(null)
    } catch (e) {
      console.error('Gagal memuat data armada:', e)
      setLoadError(e.message || 'Gagal memuat data')
    } finally {
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    refresh()
    const unsubCore = db.subscribeToChanges(() => refresh())
    const unsubFleet = fleetDb.subscribeToFleetChanges(() => refresh())
    return () => {
      unsubCore()
      unsubFleet()
    }
  }, [refresh])

  function historyForUnit(unitId) {
    return transactions
      .filter((t) => t.unitId === unitId)
      .sort((a, b) => b.startTime - a.startTime)
  }

  function totalsForUnit(unitId) {
    const history = historyForUnit(unitId)
    return {
      totalSessions: history.length,
      totalRevenue: history.reduce((s, t) => s + t.amount, 0),
    }
  }

  function logsForUnit(unitId) {
    return serviceLogs.filter((l) => l.unitId === unitId)
  }

  async function logService(unit, description, cost, nextServiceDue) {
    try {
      await fleetDb.addServiceLog(unit, description, cost, nextServiceDue)
    } catch (e) {
      window.alert('Gagal mencatat servis: ' + e.message)
    }
  }

  async function addAccessory(name, quantity) {
    try {
      await fleetDb.addAccessory(name, quantity)
    } catch (e) {
      window.alert('Gagal menambah aksesori: ' + e.message)
    }
  }

  async function updateAccessoryQuantity(id, quantity) {
    try {
      await fleetDb.updateAccessoryQuantity(id, quantity)
    } catch (e) {
      window.alert('Gagal mengubah jumlah: ' + e.message)
    }
  }

  async function deleteAccessory(id) {
    try {
      await fleetDb.deleteAccessory(id)
    } catch (e) {
      window.alert('Gagal menghapus aksesori: ' + e.message)
    }
  }

  return {
    loaded,
    loadError,
    units,
    accessories,
    historyForUnit,
    totalsForUnit,
    logsForUnit,
    logService,
    addAccessory,
    updateAccessoryQuantity,
    deleteAccessory,
    refresh,
  }
}
