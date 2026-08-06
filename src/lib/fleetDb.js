import { supabase } from './supabaseClient'

/* ---- row <-> app-shape mapping ---- */

function serviceLogFromRow(row) {
  return {
    id: row.id,
    unitId: row.unit_id,
    unitName: row.unit_name,
    serviceDate: row.service_date,
    description: row.description,
    cost: row.cost === null ? null : Number(row.cost),
    createdAt: new Date(row.created_at).getTime(),
  }
}

function accessoryFromRow(row) {
  return { id: row.id, name: row.name, quantity: row.quantity, notes: row.notes || '' }
}

/* ---- reads ---- */

export async function fetchFleetData() {
  const [logsRes, accRes] = await Promise.all([
    supabase.from('service_logs').select('*').order('service_date', { ascending: false }),
    supabase.from('accessories').select('*').order('name', { ascending: true }),
  ])
  if (logsRes.error) throw logsRes.error
  if (accRes.error) throw accRes.error
  return {
    serviceLogs: logsRes.data.map(serviceLogFromRow),
    accessories: accRes.data.map(accessoryFromRow),
  }
}

export function subscribeToFleetChanges(onChange) {
  const channel = supabase
    .channel('atv-fleet-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'service_logs' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'accessories' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'units' }, onChange)
    .subscribe()
  return () => supabase.removeChannel(channel)
}

/* ---- service log actions ---- */

export async function addServiceLog(unit, description, cost, nextServiceDue) {
  const { error: logError } = await supabase.from('service_logs').insert({
    unit_id: unit.id,
    unit_name: unit.name,
    description,
    cost: cost || null,
  })
  if (logError) throw logError

  const { error: unitError } = await supabase
    .from('units')
    .update({ next_service_due: nextServiceDue || null })
    .eq('id', unit.id)
  if (unitError) throw unitError
}

/* ---- accessory actions ---- */

export async function addAccessory(name, quantity) {
  const { error } = await supabase.from('accessories').insert({ name: name.trim(), quantity })
  if (error) throw error
}

export async function updateAccessoryQuantity(id, quantity) {
  const { error } = await supabase.from('accessories').update({ quantity, updated_at: new Date().toISOString() }).eq('id', id)
  if (error) throw error
}

export async function deleteAccessory(id) {
  const { error } = await supabase.from('accessories').delete().eq('id', id)
  if (error) throw error
}
