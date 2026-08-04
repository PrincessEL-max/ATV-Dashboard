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
    storage.js           baca/tulis data lewat API dashboard-state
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

Data (unit, transaksi, antrean) disimpan di **Netlify Database** (Postgres
terkelola), lewat fungsi backend di `netlify/functions/dashboard-state.mts`.
Artinya:

- Semua device/browser yang buka dashboard ini melihat data yang sama,
  live — nggak nempel di satu browser aja seperti sebelumnya.
- Skema tabel (`units`, `transactions`, `queue`) ada di `db/schema.ts`.
  Setiap kali skema diubah, jalankan `npx drizzle-kit generate --name ...`
  buat bikin file migrasi baru di `netlify/database/migrations/` — Netlify
  otomatis menjalankannya sebelum deploy.
- Frontend tetap manggil `loadState()` / `saveState()` di
  `src/lib/storage.js`, cuma isinya sekarang `fetch` ke
  `/api/dashboard-state` bukan `localStorage`. Komponen lain nggak perlu
  diubah.

## Menyesuaikan tarif / tampilan

- Tarif & durasi sesi: `src/lib/constants.js` (`RATE`, `SESSION_MIN`)
- Unit ATV default saat pertama kali buka: `DEFAULT_UNITS` di file yang sama
- Warna & font: `src/index.css`, di dalam blok `@theme`

## Version control (Git/GitHub)

Repo Git lokal sudah disiapkan (`git init` + commit pertama sudah dibuat).
Tinggal dorong ke GitHub:

1. Buat repo baru di [github.com/new](https://github.com/new) — biarkan
   kosong, jangan centang "Add a README" (biar gak bentrok sama punya kita).
2. Di folder project, jalankan:

   ```bash
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main
   ```

   Ganti `USERNAME/NAMA-REPO` sesuai punyamu. Setelah ini, commit
   berikutnya cukup `git add -A && git commit -m "pesan" && git push`.

3. (Opsional) Sebelum commit lagi, atur identitas git supaya bukan
   `ATV Dashboard <dev@example.com>` (nilai sementara yang dipakai buat
   commit pertama):

   ```bash
   git config user.name "Nama Kamu"
   git config user.email "email@kamu.com"
   ```

## Deploy ke Netlify

File `netlify.toml` sudah disiapkan (build command & folder publish sudah
diatur), jadi tinggal pilih salah satu cara:

**Cara A — lewat GitHub (disarankan, auto-deploy tiap push):**
1. Push dulu ke GitHub (lihat bagian di atas).
2. Buka [app.netlify.com](https://app.netlify.com) → "Add new site" →
   "Import an existing project" → pilih repo GitHub-nya.
3. Netlify otomatis kebaca `npm run build` dan folder `dist` dari
   `netlify.toml`. Klik "Deploy".
4. Setiap kali kamu `git push`, Netlify otomatis build & deploy ulang.

**Cara B — langsung dari komputer, tanpa GitHub:**
```bash
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --prod
```
`netlify init` bakal nanya mau bikin site baru atau konek ke yang sudah
ada, dan otomatis pakai setting dari `netlify.toml`.
