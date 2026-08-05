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
    SetupScreen.jsx    layar panduan kalau Supabase belum dikonfigurasi
  hooks/
    useDashboardState.js   state React, langganan realtime, & alarm
  lib/
    constants.js       tarif, durasi sesi, warna
    format.js           format Rupiah, countdown, batas hari/minggu/bulan
    supabaseClient.js   koneksi ke Supabase (baca dari env var)
    db.js                 semua query & mapping row database <-> data di app
  App.jsx              nyusun semua komponen jadi satu halaman
  main.jsx             entry point React
  index.css            import font + tema warna Tailwind (lihat @theme)
supabase/
  schema.sql           bikin tabel + realtime + izin akses (jalankan sekali di Supabase)
```

Kenapa dipisah gini: makin ke depan kalau mau nambah fitur (misal halaman
riwayat transaksi, laporan cetak, atau multi-lokasi), tinggal nambah file
baru di `components/` atau `lib/` tanpa bongkar file lain. Semua akses data
lewat `lib/db.js` — jadi kalau nanti butuh ganti struktur database atau
nambah tabel baru, komponen di `components/` nggak perlu disentuh.

## Setup Supabase (biar semua device connect & sinkron)

Dashboard ini sekarang butuh database beneran supaya data yang sama muncul
di semua device (bukan lagi localStorage yang cuma nempel di satu browser).

1. Bikin akun & project baru gratis di [supabase.com](https://supabase.com)
   (pilih region Singapore biar paling deket).
2. Di dashboard project, buka **SQL Editor** → **New query**, tempel isi
   file `supabase/schema.sql` dari project ini, lalu **Run**. Ini bikin
   3 tabel (`units`, `transactions`, `queue`), 2 unit ATV default, dan
   menyalakan realtime.
3. Buka **Project Settings → API**, salin **Project URL** dan
   **anon public key**.
4. Di folder project ini, copy `.env.example` jadi `.env`:
   ```bash
   cp .env.example .env
   ```
   lalu isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dengan nilai
   dari langkah 3.
5. Jalankan seperti biasa:
   ```bash
   npm install
   npm run dev
   ```
   Buka dari device/browser lain (pakai URL yang sama setelah di-deploy,
   atau IP lokal komputer buat tes di jaringan wifi yang sama) — begitu
   satu device mengubah status unit, device lain otomatis update dalam
   hitungan detik.

**Penting soal tier gratis Supabase:** project gratis otomatis "tidur"
(pause) kalau nggak ada aktivitas selama 7 hari, dan perlu diklik manual
buat dibangunin lagi lewat dashboard Supabase. Karena usaha ATV-nya belum
jalan, ini kemungkinan bakal kejadian di masa-masa sepi — bukan bug, cuma
perlu dibangunin lagi sebelum dipakai. Di luar itu, batas gratisnya (500MB
database, 200 koneksi realtime bersamaan) jauh lebih dari cukup buat
skala dashboard ini.

**Soal keamanan (baca sebelum nambah fitur booking online):** saat ini
tabel di Supabase bisa diakses penuh oleh siapa pun yang tau URL + anon
key (yang mana nempel di kode frontend, jadi teknisnya publik). Ini aman
selama link dashboard cuma dipegang staf internal. Begitu ada halaman
booking yang dibuka pelanggan umum, aturan akses (RLS policy) di
`supabase/schema.sql` WAJIB diperketat dulu — ada catatan detailnya di
komentar file itu.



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

## Menyesuaikan tarif / tampilan

- Tarif & durasi sesi: `src/lib/constants.js` (`RATE`, `SESSION_MIN`)
- Unit ATV default: diseed lewat `supabase/schema.sql`, atau tambah manual lewat tombol "Tambah Unit" di dashboard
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

## Deploy ke Vercel

**Sebelum deploy ke mana pun** (Vercel atau Netlify): karena `.env` sengaja
di-gitignore (isinya kredensial), file itu nggak ikut ke-push ke GitHub —
jadi env var `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` perlu diisi
ULANG secara manual di dashboard hosting-nya (bukan cuma di `.env` lokal),
atau situs yang ter-deploy bakal nampilin layar setup terus. Di Vercel:
**Project Settings → Environment Variables**. Di Netlify: **Site
configuration → Environment variables**.

File `vercel.json` udah disiapin (Vercel sebenernya juga auto-detect project
Vite meski tanpa file ini, tapi ini bikin setting-nya eksplisit). Dua cara:

**Cara A — lewat GitHub (disarankan, auto-deploy tiap push):**
1. Push dulu ke GitHub (lihat bagian Git di atas).
2. Buka [vercel.com/new](https://vercel.com/new) → pilih repo GitHub-nya
   → "Import".
3. Vercel otomatis kebaca framework Vite + `vercel.json`. Klik "Deploy".
4. Setiap kali kamu `git push`, Vercel otomatis build & deploy ulang, dan
   tiap pull request dapat preview URL sendiri.

**Cara B — langsung dari komputer, tanpa GitHub:**
```bash
npm install -g vercel
vercel login
vercel        # deploy preview, buat mastiin semua beres
vercel --prod # deploy ke production
```
Command `vercel` bakal nanya beberapa pertanyaan setup (nama project, dll)
sekali di awal, abis itu tinggal `vercel --prod` tiap mau update.

## Deploy ke Netlify (alternatif)

File `netlify.toml` juga udah disiapin kalau suatu saat mau pindah/coba
Netlify — caranya mirip, tinggal ganti [app.netlify.com](https://app.netlify.com)
→ "Add new site" → "Import an existing project", atau pakai `netlify-cli`
(`npm i -g netlify-cli && netlify login && netlify init && netlify deploy --prod`).

## Roadmap fitur lanjutan

Dashboard ini sekarang cuma alat operator internal. Kalau mau berkembang ke
arah platform rental online lengkap, ini peta jalannya — dikelompokkan
berdasarkan apa yang bisa langsung dikerjakan vs. yang perlu kamu siapkan
sendiri dulu (akun pihak ketiga, dsb).

**Bisa lanjut kapan aja, cukup nambah tabel & halaman baru (backend Supabase yang sekarang udah cukup):**
- Sistem booking online + jadwal ketersediaan (perlu model "slot waktu",
  bukan cuma status standby/disewa/servis kayak sekarang)
- Manajemen inventaris & armada (jadwal servis, aksesori, riwayat pemakaian)
- CRM dasar (profil pelanggan, riwayat sewa)
- Laporan & analitik tambahan (tren booking, demografi) — sudah ada
  fondasinya di `RevenueChart.jsx` & `PeakHoursChart.jsx`

**Butuh kamu bikin akun/layanan pihak ketiga dulu sebelum bisa aku hubungkan:**
- Payment gateway — perlu akun merchant (mis. Midtrans/Xendit buat pasar
  Indonesia) + verifikasi bisnis. Kunci rahasianya juga wajib dipegang
  backend/serverless function, gak boleh nempel di kode frontend.
- Kirim promosi otomatis (WhatsApp/email/SMS) — perlu akun provider
  (WhatsApp Business API, atau layanan email seperti Resend)
- Kontrak/surat pernyataan yang sah secara hukum — signature pad sederhana
  gampang dibikin, tapi soal keabsahan hukumnya sebaiknya cek ke provider
  tanda tangan elektronik bersertifikat (mis. Privy, Digisign) atau
  konsultasi hukum kalau ini bakal dipakai serius. Aku bukan pengacara jadi
  gak bisa mastiin ini dari sisi legal.

**Perlu dipikir skalanya dulu:**
- Kompatibilitas mobile: dashboard ini sudah responsive (bisa dibuka dari
  HP browser). Aplikasi mobile native terpisah (React Native/Flutter)
  adalah project besar sendiri — biasanya lebih masuk akal ditunda sampai
  ada kebutuhan nyata yang gak kekejar cuma dengan web biasa.
