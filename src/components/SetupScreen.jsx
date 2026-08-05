export default function SetupScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ink font-body p-6">
      <div className="max-w-md rounded-lg p-6 bg-panel border border-line">
        <div className="text-lg font-display font-semibold text-sand mb-2">Belum terhubung ke database</div>
        <p className="text-sm text-muted mb-3">
          Dashboard ini butuh koneksi Supabase supaya datanya tersinkron di semua device. Env variable{' '}
          <code className="text-flag">VITE_SUPABASE_URL</code> dan <code className="text-flag">VITE_SUPABASE_ANON_KEY</code>{' '}
          belum diisi.
        </p>
        <ol className="text-sm text-muted list-decimal list-inside flex flex-col gap-1">
          <li>Buat project gratis di supabase.com</li>
          <li>
            Jalankan isi <code className="text-flag">supabase/schema.sql</code> di SQL Editor project kamu
          </li>
          <li>
            Salin <code className="text-flag">.env.example</code> jadi <code className="text-flag">.env</code>, isi URL & anon
            key dari Project Settings → API
          </li>
          <li>Restart <code className="text-flag">npm run dev</code></li>
        </ol>
        <p className="text-xs text-muted mt-3">Detail lengkap ada di README.md.</p>
      </div>
    </div>
  )
}
