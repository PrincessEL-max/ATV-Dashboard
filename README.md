# Adventure ATV — Dashboard Operator

Dashboard operator buat sewa ATV: timer sesi 15 menit, status unit, rekap
omzet, antrean, dan insight jam sibuk.

## Struktur folder

```
src/
  pages/               satu file per halaman
    DashboardPage.jsx    halaman utama: timer, status unit, omzet, antrean
    FleetPage.jsx         halaman "Armada & Servis"
    BookingPage.jsx       halaman publik "/booking" (galeri foto, pilih jam, form)
  components/          komponen tampilan (tidak nyimpen state penting)
    TopBar.jsx           brand + navigasi antar halaman (operator only)
    Header.jsx            jam live, mute alarm, refresh (khusus Dashboard)
    StatCard.jsx
    UnitCard.jsx          kartu per unit ATV (timer, status, form mulai sewa)
    FleetUnitCard.jsx     kartu per unit di halaman Armada (servis, riwayat)
    AccessoriesPanel.jsx  daftar aksesori/perlengkapan
    QueuePanel.jsx        daftar tunggu
    BookingsPanel.jsx     panel booking online masuk (di halaman Dashboard)
    AtvPhotoCard.jsx      kartu foto ATV di galeri booking (+ fallback placeholder)
    TimeSlotGrid.jsx      grid pilihan jam, nunjukin slot yang udah kepesan
    RevenueChart.jsx      grafik omzet 14 hari
    PeakHoursChart.jsx    grafik jam sibuk
    SetupScreen.jsx        layar panduan kalau Supabase belum dikonfigurasi
  hooks/
    useDashboardState.js  state halaman Dashboard, langganan realtime, alarm
    useFleetState.js       state halaman Armada, langganan realtime
    useBookingPage.js       state alur booking publik (pilih unit/jam/isi form)
    useBookingsPanel.js      state panel booking masuk di sisi operator
  lib/
    constants.js       tarif, durasi sesi, jam operasional, warna
    format.js            format Rupiah, countdown, batas hari/minggu/bulan
    scheduling.js         generate slot waktu & cek tabrakan jadwal
    supabaseClient.js    koneksi ke Supabase (baca dari env var)
    db.js                  query & mapping data sewa (unit, transaksi, antrean)
    fleetDb.js              query & mapping data armada (servis, aksesori)
    bookingDb.js             query & mapping data booking online
  App.jsx              routing antar halaman
  main.jsx              entry point React (bungkus BrowserRouter)
  index.css              import font + tema warna Tailwind (lihat @theme)
public/
  atv-images/          taruh foto 6 ATV di sini (lihat README di dalamnya)
supabase/
  schema.sql            semua tabel + realtime + izin akses — aman dijalankan ulang kapan pun ada migrasi baru
```

Kenapa dipisah gini: `pages/` isinya satu file per halaman yang bisa dibuka
lewat URL sendiri (`/`, `/armada`, `/booking`), `components/` isinya
potongan UI yang dipakai ulang, `lib/` isinya logika & akses data yang
gak nyantol ke tampilan. Nambah halaman baru tinggal bikin file baru di
`pages/`, daftarin di `App.jsx`, dan tambahin link di `TopBar.jsx` kalau
itu halaman operator — file lain nggak perlu disentuh.

## Setup Supabase (biar semua device connect & sinkron)

Dashboard ini sekarang butuh database beneran supaya data yang sama muncul
di semua device (bukan lagi localStorage yang cuma nempel di satu browser).

1. Bikin akun & project baru gratis di [supabase.com](https://supabase.com)
   (pilih region Singapore biar paling deket).
2. Di dashboard project, buka **SQL Editor** → **New query**, tempel isi
   file `supabase/schema.sql` dari project ini, lalu **Run**. Ini bikin
   semua tabel yang dipakai (unit ATV, transaksi, antrean, servis,
   aksesori), 2 unit ATV default, dan menyalakan realtime. File ini aman
   dijalankan ulang kapan pun — kalau nanti ada migrasi baru (kolom/tabel
   tambahan), cukup jalankan ulang seluruh isinya, bagian yang sudah ada
   otomatis dilewati.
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

## Booking Online

Halaman `/booking` (publik, gak ada link ke halaman operator — sengaja
dipisah biar pelanggan gak nyasar ke tools internal) tempat pelanggan
pilih ATV, tanggal, jam, durasi, lalu isi nama & nomor HP buat reservasi.

**Foto 6 ATV:** taruh file foto di `public/atv-images/` dengan nama
`atv-01.jpg` s/d `atv-06.jpg` — detail & format ada di
`public/atv-images/README.md`. Selama file belum ada, kartunya otomatis
nampilin ilustrasi placeholder, gak error/blank. Mau ganti path atau
nambah unit ke-7 dst? Edit kolom `image_url` unit terkait lewat Supabase
Table Editor.

**Jam operasional & slot waktu:** diatur di `src/lib/constants.js`
(`OPENING_HOUR`, `CLOSING_HOUR`, `SLOT_INTERVAL_MIN`, `BOOKING_DAYS_AHEAD`)
— defaultnya 08:00–18:00, slot tiap 30 menit, bisa booking maks. 14 hari
ke depan. Ubah angka-angka itu sesuai jam buka usahamu.

**Soal "gak boleh double booking":** ini bukan cuma dicek di kode React,
tapi dijamin langsung oleh database (constraint `no_overlapping_bookings`
di `supabase/schema.sql`) — jadi walau dua orang klik "Pesan Sekarang" di
detik yang sama buat slot yang sama, salah satunya PASTI ditolak
otomatis oleh Supabase, bukan cuma diadu cepet-cepetan di sisi browser.

**Booking masuk gimana ditindaklanjuti?** Muncul di panel "Booking Online
Masuk" di halaman Dashboard operator. Operator bisa "Konfirmasi" dulu
(sekadar tanda reservasinya valid), lalu begitu pelanggan datang dan bayar
di lokasi, klik **"Check-in"** → pilih metode bayar (Cash/Transfer/Lainnya)
→ "Mulai Timer". Ini otomatis: mulai countdown di unit yang bersangkutan
(sama seperti "Mulai Sewa" walk-in), catat pemasukannya di laporan omzet,
dan ubah status booking jadi "selesai". Belum ada notifikasi otomatis
(WA/SMS) ke operator saat ada booking baru masuk, jadi untuk sekarang
operator perlu sesekali cek halaman Dashboard. Pembayaran online lewat
gateway juga belum ada (lihat Roadmap) — jadi alurnya masih: pelanggan
reservasi online → bayar & check-in langsung di lokasi (cash, transfer,
atau apa pun yang kamu terima).

**Keterbatasan yang perlu kamu tahu:** sistem booking online ini belum
terhubung ke status "Disewa" di halaman Dashboard walk-in. Artinya kalau
operator mulai sesi walk-in di sebuah unit yang ternyata ada booking
online 10 menit lagi, sistem belum otomatis mencegah/mengingatkan
bentrokan itu — untuk sekarang operator perlu cek sendiri panel booking
sebelum mulai sesi walk-in mendadak di jam-jam sibuk.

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

Kalau mau berkembang ke arah platform rental online lengkap, ini peta
jalannya — dikelompokkan berdasarkan apa yang bisa langsung dikerjakan vs.
yang perlu kamu siapkan sendiri dulu (akun pihak ketiga, dsb).

**✅ Sudah ada:** manajemen armada & servis (halaman "Armada & Servis" —
jadwal servis per unit, riwayat pemakaian, inventaris aksesori); booking
online + ketersediaan real-time (halaman publik "/booking" — lihat bagian
tersendiri di bawah).

**Bisa lanjut kapan aja, cukup nambah tabel & halaman baru (backend Supabase yang sekarang udah cukup):**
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
