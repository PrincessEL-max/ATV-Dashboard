// Data lives in the Netlify Database (Postgres) behind this API, so every
// device/browser that opens the dashboard sees the same live state.
const API_URL = '/api/dashboard-state'

export async function loadState() {
  try {
    const res = await fetch(API_URL)
    if (!res.ok) throw new Error(`status ${res.status}`)
    return await res.json()
  } catch (e) {
    console.error('Gagal memuat data dashboard:', e)
    return null
  }
}

export async function saveState(state) {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    })
    return res.ok
  } catch (e) {
    console.error('Gagal menyimpan data dashboard:', e)
    return false
  }
}
