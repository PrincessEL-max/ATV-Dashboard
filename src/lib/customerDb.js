import { supabase } from './supabaseClient'

function customerFromRow(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    notes: row.notes || '',
    totalVisits: row.total_visits,
    totalSpent: Number(row.total_spent),
    lastVisit: row.last_visit ? new Date(row.last_visit).getTime() : null,
    createdAt: new Date(row.created_at).getTime(),
  }
}

/* ---- reads ---- */

export async function fetchCustomers() {
  const { data, error } = await supabase.from('customer_stats').select('*').order('total_spent', { ascending: false })
  if (error) throw error
  return data.map(customerFromRow)
}

export function subscribeToCustomerChanges(onChange) {
  const channel = supabase
    .channel('atv-customer-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'customers' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, onChange)
    .subscribe()
  return () => supabase.removeChannel(channel)
}

/* ---- writes ---- */

// Finds a customer by phone and creates one if none exists yet — this is
// how walk-in sessions and bookings both "become" a tracked customer.
// Returns null if no phone was given (nothing reliable to match on).
export async function upsertCustomerByPhone(name, phone) {
  const trimmedPhone = (phone || '').trim()
  if (!trimmedPhone) return null

  const { data: existing, error: findError } = await supabase
    .from('customers')
    .select('id')
    .eq('phone', trimmedPhone)
    .maybeSingle()
  if (findError) throw findError

  if (existing) {
    // Keep the name reasonably fresh in case they gave a fuller name this time.
    await supabase.from('customers').update({ name }).eq('id', existing.id)
    return existing.id
  }

  const { data: created, error: insertError } = await supabase
    .from('customers')
    .insert({ name, phone: trimmedPhone })
    .select('id')
    .single()
  if (insertError) throw insertError
  return created.id
}

export async function updateCustomerNotes(id, notes) {
  const { error } = await supabase.from('customers').update({ notes }).eq('id', id)
  if (error) throw error
}

export async function fetchHistoryForCustomer(customerId) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('customer_id', customerId)
    .order('start_time', { ascending: false })
  if (error) throw error
  return data.map((row) => ({
    id: row.id,
    unitName: row.unit_name,
    sessions: row.sessions,
    amount: Number(row.amount),
    startTime: new Date(row.start_time).getTime(),
    paymentMethod: row.payment_method,
  }))
}
