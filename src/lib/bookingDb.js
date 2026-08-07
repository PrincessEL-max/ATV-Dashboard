import { supabase } from './supabaseClient'

function bookingFromRow(row) {
  return {
    id: row.id,
    unitId: row.unit_id,
    unitName: row.unit_name,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    bookingDate: row.booking_date,
    startTime: row.start_time.slice(0, 5), // 'HH:MM:SS' -> 'HH:MM'
    durationMinutes: row.duration_minutes,
    sessions: row.sessions,
    amount: Number(row.amount),
    status: row.status,
    createdAt: new Date(row.created_at).getTime(),
  }
}

/* ---- reads ---- */

// All active (pending/confirmed) bookings for one unit on one date —
// used to render which time slots are already taken.
export async function fetchBookingsForUnitDate(unitId, dateStr) {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('unit_id', unitId)
    .eq('booking_date', dateStr)
    .in('status', ['pending', 'confirmed'])
  if (error) throw error
  return data.map(bookingFromRow)
}

// Every upcoming active booking, across all units — for the operator panel.
export async function fetchUpcomingBookings() {
  const today = new Date().toISOString().slice(0, 10)
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .gte('booking_date', today)
    .in('status', ['pending', 'confirmed'])
    .order('booking_date', { ascending: true })
    .order('start_time', { ascending: true })
  if (error) throw error
  return data.map(bookingFromRow)
}

export function subscribeToBookingChanges(onChange) {
  const channel = supabase
    .channel('atv-booking-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, onChange)
    .subscribe()
  return () => supabase.removeChannel(channel)
}

/* ---- writes ---- */

// Returns { success: true, booking } or { success: false, reason: 'conflict' }.
// A 'conflict' means the database's overlap constraint rejected it — someone
// else grabbed that slot for that unit first. Any other error is thrown.
export async function createBooking({ unit, customerName, customerPhone, date, startTime, durationMinutes, sessions, amount }) {
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      unit_id: unit.id,
      unit_name: unit.name,
      customer_name: customerName,
      customer_phone: customerPhone,
      booking_date: date,
      start_time: startTime,
      duration_minutes: durationMinutes,
      sessions,
      amount,
    })
    .select()
    .single()

  if (error) {
    // Postgres exclusion_violation
    if (error.code === '23P01') return { success: false, reason: 'conflict' }
    throw error
  }
  return { success: true, booking: bookingFromRow(data) }
}

export async function updateBookingStatus(id, status) {
  const { error } = await supabase.from('bookings').update({ status }).eq('id', id)
  if (error) throw error
}
