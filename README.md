# Adventure ATV — Dashboard Operator

Dashboard operator buat sewa ATV: timer sesi 15 menit, status unit, rekap
omzet, antrean, dan insight jam sibuk.

## Struktur folder

```
src/
  components/        komponen tampilan (tidak nyimpen state penting)
    Header.jsx
    StatCard.jsx
    UnitCard.jsx       kartu per unit ATV (timer, status, form mulai sewa)
    QueuePanel.jsx     daftar tunggu
    RevenueChart.jsx   grafik omzet 14 hari
    PeakHoursChart.jsx grafik jam sibuk
  hooks/
    useDashboardState.js   semua state, penyimpanan, timer, & alarm
  lib/
    constants.js       tarif, durasi sesi, warna, unit default
    format.js           format Rupiah, countdown, batas hari/minggu/bulan
    storage.js           baca/tulis localStorage
  App.jsx              nyusun semua komponen jadi satu halaman
  main.jsx             entry point React
  index.css            import font + tema warna Tailwind (lihat @theme)
```

Kenapa dipisah gini: makin ke depan kalau mau nambah fitur (misal halaman
riwayat transaksi, laporan cetak, atau multi-lokasi), tinggal nambah file
baru di `components/` atau `lib/` tanpa bongkar file lain. `useDashboardState`
adalah satu-satunya tempat yang megang state & logika bisnis — komponen di
`components/` cuma nampilin data & manggil fungsi yang dikasih lewat props.

## Menjalankan di komputer sendiri

Butuh [Node.js](https://nodejs.org) versi 18 ke atas.

```bash
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

## Build untuk production

```bash
npm run build
```

Hasilnya ada di folder `dist/` — tinggal upload ke hosting statis mana pun
(Netlify, Vercel, GitHub Pages, dll). Kalau mau preview hasil build-nya dulu:

```bash
npm run preview
```

## Soal penyimpanan data

Data (unit, transaksi, antrean) disimpan di **localStorage browser** —
artinya nempel di satu browser/device aja. Kalau dashboard-nya dibuka dari
device lain, datanya kosong lagi dari awal. Ini paling gampang buat mulai
tapi ada batasnya:

- Cocok kalau cuma dipakai dari satu perangkat (misal satu tablet/laptop
  di meja operator).
- Kalau nanti butuh beberapa device lihat data yang sama secara live
  (misal ada tablet di lokasi ATV + laptop di kasir), langkah selanjutnya
  adalah ganti isi `src/lib/storage.js` supaya baca/tulis ke backend
  (contoh: Supabase, Firebase, atau API sendiri) bukan ke localStorage.
  Karena semua pemanggilan baca/tulis data sudah lewat `loadState()` dan
  `saveState()` di satu file itu, komponen lain nggak perlu diubah.

## Menyesuaikan tarif / tampilan

- Tarif & durasi sesi: `src/lib/constants.js` (`RATE`, `SESSION_MIN`)
- Unit ATV default saat pertama kali buka: `DEFAULT_UNITS` di file yang sama
- Warna & font: `src/index.css`, di dalam blok `@theme`
