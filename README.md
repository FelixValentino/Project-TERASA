# Terasa – Pemesanan Kantin (Supabase + Vercel)

- `/` : halaman mahasiswa (tanpa login): lihat menu, isi nama, pesan, dapat kode pesanan (mis. T-K7M2)
- `/admin` : halaman penjual (wajib login): atur menu, lihat pesanan masuk real-time, ubah status

## Setup Supabase
1. Buat project di supabase.com.
2. SQL Editor > New query > tempel isi `schema.sql` > Run.
3. Authentication > Users > Add user > isi email + password admin (centang Auto Confirm).
4. Authentication > Sign In / Providers > matikan "Allow new users to sign up" (WAJIB, supaya hanya kamu yang jadi admin).
5. Project Settings > API: salin Project URL dan anon public key ke `config.js`.

## Deploy ke Vercel
- Cara cepat: install Vercel CLI (`npm i -g vercel`), lalu jalankan `vercel` di folder ini.
- Atau push folder ke GitHub, lalu Vercel > Add New Project > import repo (tanpa build command).

Catatan: anon key memang boleh publik; keamanan diatur oleh Row Level Security di `schema.sql`.
Total harga dihitung di sisi klien, cukup untuk kantin, tapi bukan untuk pembayaran online.

## Update (kode urut, batalkan, pasang di HP)
- Jalankan `update.sql` di SQL Editor Supabase (setelah `schema.sql` untuk instalasi baru).
- Pasang di HP: Android Chrome tekan tombol "Pasang di HP" (atau menu ⋮ > Install app); iPhone Safari: Share > Add to Home Screen.

## Kategori menu
- Jalankan `update-kategori.sql` di SQL Editor Supabase (mengisi kategori otomatis untuk menu yang sudah ada).
- Daftar dan urutan kategori ada di `cats.js`.

## Kategori dari admin
- Jalankan `update-kategori-admin.sql` (setelah `update-kategori.sql`). Setelah itu kategori bisa ditambah, diganti nama, diurutkan, dan dihapus dari halaman admin; `cats.js` hanya jadi cadangan.
