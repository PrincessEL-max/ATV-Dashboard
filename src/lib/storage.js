import { STORAGE_KEY } from './constants'

// Data is stored in the browser's localStorage. That means it lives on
// *this device/browser only* — it won't sync across tablets/laptops.
// If you need multiple devices to share live data, swap this file for
// calls to a small backend (see README.md).

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch (e) {
    console.error('Gagal memuat data dashboard:', e)
    return null
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch (e) {
    console.error('Gagal menyimpan data dashboard:', e)
    return false
  }
}
