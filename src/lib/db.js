import { supabase } from './supabaseClient'
import { RATE, SESSION_MIN } from './constants'
import { upsertCustomerByPhone } from './customerDb'

/* ---- row <-> app-shape mapping ---- */

function unitFromRow(row) {
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    next_service_due: row.next_service_due,
    image_url: row.image_url,
    session: row.session_customer_name
      ? {
          customerName: row.session_customer_name,
          sessions: row.session_sessions,
          startTime: new Date(row.session_start_time).getTime(),
          endTime: new Date(row.session_end_time).getTime(),
        }
      : null,
  }
}

function transactionFromRow(row) {
  return {
    id: row.id,
    unitId: row.unit_id,
    unitName: row.unit_name,
    customerName: row.customer_name,
    sessions: row.sessions,
    amount: Number(row.amount),
    startTime: new Date(row.start_time).getTime(),
    paymentMethod: row.payment_method,
    bookingId: row.booking_id,
  }
}

function queueFromRow(row) {
  return { id: row.id, name: row.name, addedTime: new Date(row.added_time).getTime() }
}

/* ---- reads ---- */

export async function fetchAll() {
  const [unitsRes, txRes, queueRes] = await Promise.all([
    supabase.from('units').select('*').order('created_at', { ascending: true }),
    supabase.from('transactions').select('*').order('start_time', { ascending: true }),
    supabase.from('queue').select('*').order('added_time', { ascending: true }),
  ])
  if (unitsRes.error) throw unitsRes.error
  if (txRes.error) throw txRes.error
  if (queueRes.error) throw queueRes.error
  return {
    units: unitsRes.data.map(unitFromRow),
    transactions: txRes.data.map(transactionFromRow),
    queue: queueRes.data.map(queueFromRow),
  }
}

/* ---- realtime ---- */
// Any insert/update/delete on any of the three tables (from *any* device)
// calls onChange — the hook just refetches everything, which is simple and
// plenty fast at this data scale.
export function subscribeToChanges(onChange) {
  const channel = supabase
    .channel('atv-dashboard-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'units' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'queue' }, onChange)
    .subscribe()

  return () => supabase.removeChannel(channel)
}

/* ---- unit actions ---- */

export async function insertUnit(name) {
  const { error } = await supabase.from('units').insert({ name, status: 'standby' })
  if (error) throw error
}

export async function deleteUnit(id) {
  const { error } = await supabase.from('units').delete().eq('id', id)
  if (error) throw error
}

export async function setUnitMaintenance(id, toMaintenance) {
  const { error } = await supabase
    .from('units')
    .update({ status: toMaintenance ? 'maintenance' : 'standby' })
    .eq('id', id)
  if (error) throw error
}

export async function updateUnitImage(id, imageUrl) {
  const { error } = await supabase.from('units').update({ image_url: imageUrl || null }).eq('id', id)
  if (error) throw error
}

// Returns false (instead of throwing) if another device already started a
// session on this unit first — the .eq('status','standby') guard means the
// update matches zero rows in that race, which we detect via the empty
// `data` array from .select().
export async function startUnitSession(unit, customerName, sessions, paymentMethod = 'cash', customerPhone = '') {
  const startTime = new Date()
  const endTime = new Date(startTime.getTime() + sessions * SESSION_MIN * 60 * 1000)

  const { data, error } = await supabase
    .from('units')
    .update({
      status: 'renting',
      session_customer_name: customerName,
      session_sessions: sessions,
      session_start_time: startTime.toISOString(),
      session_end_time: endTime.toISOString(),
    })
    .eq('id', unit.id)
    .eq('status', 'standby')
    .select()

  if (error) throw error
  if (!data || data.length === 0) return false // race: someone else grabbed it first

  const customerId = await upsertCustomerByPhone(customerName, customerPhone)

  const { error: txError } = await supabase.from('transactions').insert({
    unit_id: unit.id,
    unit_name: unit.name,
    customer_name: customerName,
    sessions,
    amount: sessions * RATE,
    start_time: startTime.toISOString(),
    payment_method: paymentMethod,
    customer_id: customerId,
  })
  if (txError) throw txError
  return true
}

export async function endUnitSession(unit) {
  const { error } = await supabase
    .from('units')
    .update({
      status: 'standby',
      session_customer_name: null,
      session_sessions: null,
      session_start_time: null,
      session_end_time: null,
    })
    .eq('id', unit.id)
  if (error) throw error
}

export async function extendUnitSession(unit, paymentMethod = 'unpaid') {
  if (!unit.session) return
  const now = Date.now()
  const base = Math.max(unit.session.endTime, now)
  const newEndTime = new Date(base + SESSION_MIN * 60 * 1000)
  const newSessions = unit.session.sessions + 1

  const { error } = await supabase
    .from('units')
    .update({ session_sessions: newSessions, session_end_time: newEndTime.toISOString() })
    .eq('id', unit.id)
  if (error) throw error

  const { error: txError } = await supabase.from('transactions').insert({
    unit_id: unit.id,
    unit_name: unit.name,
    customer_name: unit.session.customerName,
    sessions: 1,
    amount: RATE,
    start_time: new Date(now).toISOString(),
    payment_method: paymentMethod,
  })
  if (txError) throw txError
}

export async function markTransactionPaid(id, paymentMethod) {
  const { error } = await supabase.from('transactions').update({ payment_method: paymentMethod }).eq('id', id)
  if (error) throw error
}

/* ---- queue actions ---- */

export async function insertQueueEntry(name) {
  const { error } = await supabase.from('queue').insert({ name })
  if (error) throw error
}

export async function deleteQueueEntry(id) {
  const { error } = await supabase.from('queue').delete().eq('id', id)
  if (error) throw error
}
