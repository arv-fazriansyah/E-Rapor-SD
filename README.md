# Aplikasi Rapor Wali Kelas (Cloudflare Workers + D1)

Setiap wali kelas punya username, kata sandi, dan data sendiri. Admin (penjual) mengelola akun.
Tampilan memakai template [shadcn-admin](https://github.com/satnaing/shadcn-admin) (MIT, sertakan LICENSE.shadcn-admin).
Butuh Node.js 22+ dan akun Cloudflare.

## Deploy
    npm install
    npx wrangler login
    npx wrangler d1 create rapor-multi     # salin database_id ke wrangler.toml
    npm run db:remote
    npm run deploy
    npx wrangler secret put ADMIN_PASSWORD # pakai sandi panjang

Versi ini memakai struktur database baru. Jangan pakai database versi satu-sandi;
data lama tidak ikut pindah.

## Panel admin
Dashboard pelanggan, kelola akun (masa aktif, aksi massal, impor, ekspor CSV) dan log aktivitas.
Admin hanya melihat jumlah murid/rapor tiap akun, bukan isinya.

Dari versi multi-akun sebelumnya, jalankan sekali sebelum deploy:

    npx wrangler d1 execute rapor-multi --remote --file=migrasi-admin.sql

## Pemakaian
1. Masuk dengan username `admin` dan ADMIN_PASSWORD, lalu buat akun wali kelas.
2. Wali kelas masuk, pilih tahun ajaran dan semester, lalu isi:
   Sekolah → Kelas → Murid → Mata Pelajaran → Ekstrakurikuler → Isi Rapor → Cetak.
3. Tahun ajaran baru: pilih tahunnya, buat kelas baru, impor murid. Data lama tetap tersimpan.

Menonaktifkan akun langsung mengeluarkan penggunanya. Menghapus akun menghapus semua datanya.

## Coba di komputer
    echo 'ADMIN_PASSWORD=rahasia123' > .dev.vars
    npm run db:local
    npm run preview                        # http://localhost:8787

## Sebelum dijual
- Login memakai PBKDF2; paket gratis Workers punya batas CPU ketat, jadi pakai Workers Paid.
- 5 kali salah sandi mengunci akun 15 menit.
- Data murid bersifat pribadi: siapkan kebijakan privasi dan cadangan rutin:
  `npx wrangler d1 export rapor-multi --remote --output=backup.sql`
