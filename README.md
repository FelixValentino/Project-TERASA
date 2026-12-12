# Terasa – Pemesanan Kantin (React + Vite + Supabase REST API)

UAS IFB3120 Programming Web. Mitra: kantin **t.e.rasa**.

## Menjalankan di komputer
```
npm install
npm run dev        # buka http://localhost:5173
```
URL dan anon key Supabase dibaca dari `.env` (lihat `.env.example`). Kalau tidak ada, dipakai nilai bawaan di `src/api.js`.

## Database (Supabase) – jalankan berurutan di SQL Editor
Folder `database/`: `1-schema.sql`, `2-update.sql`, `3-kategori.sql`, `4-kategori-admin.sql`, `5-gambar.sql` (gambar menu, opsional).
Lalu buat user admin di Authentication > Users dan matikan "Allow new users to sign up".
(Kalau database dari versi sebelumnya sudah berjalan, tidak perlu menjalankan ulang.)

## Deploy ke Vercel
Import repo GitHub > Framework Preset **Vite** (Build `npm run build`, Output `dist`).
Tambahkan Environment Variables `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (opsional, ada nilai bawaan).
`vercel.json` sudah mengatur agar semua alamat (mis. `/admin`) tetap membuka aplikasi React.

## Peta kode
```
src/
  main.jsx            titik masuk, mode gelap/terang, service worker (PWA)
  App.jsx             daftar rute (React Router)
  api.js              fetch ke REST API Supabase: GET, POST, PATCH, DELETE, RPC, login admin
  utils.js            format rupiah/jam, label status
  components/         AppNavbar, CategoryTabs, MenuCard, CartModal, StatusSteps, OrderCard, ConfirmModal, Loading
  pages/
    Home.jsx          pembeli: menu per kategori + keranjang + kirim pesanan
    OrderStatus.jsx   pembeli: status pesanan lewat kode, batalkan pesanan
    Login.jsx         admin: login
    AdminLayout.jsx   penjaga halaman admin
    AdminOrders.jsx   admin: pesanan masuk, ubah status
    AdminMenu.jsx     admin: tabel menu (Read, Delete + modal konfirmasi)
    MenuFormPage.jsx  admin: Create (/admin/menu/baru) dan Update (/admin/menu/:id/edit)
    AdminCategories.jsx admin: CRUD kategori
    Riwayat.jsx       pembeli: riwayat pesanan + tombol Pesan lagi
    AdminStats.jsx    admin: statistik penjualan (omzet, grafik, menu terlaris, jam tersibuk, unduh CSV)
  components/BarChart.jsx  diagram batang
  notify.js           suara, getar, toast, notifikasi sistem
  components/AdminNotifier.jsx, CustomerNotifier.jsx   pemantau pesanan (polling 8 detik)
```
Rute: `/` menu · `/pesanan/:code` status · `/admin/login` · `/admin` pesanan · `/admin/menu` · `/admin/menu/baru` · `/admin/menu/:id/edit` · `/admin/kategori` · `/admin/statistik` · `/riwayat`

## Kesesuaian dengan spesifikasi UAS
| Ketentuan | Di mana |
|---|---|
| SPA, HTML5 semantik, ES6+ (arrow function, destructuring, .map, .filter, ES Modules) | seluruh `src/` (`<header>`, `<main>`, `<section>`, `<footer>`, `<nav>`) |
| React + Vite, Function Component, Props & State (useState) | `src/components`, `src/pages` |
| Event & Form handling (onChange, preventDefault), conditional rendering, list rendering dengan key | `MenuCard.jsx`, `CartModal.jsx`, `MenuFormPage.jsx`, `Login.jsx` |
| Multi-halaman dengan react-router-dom | `App.jsx` |
| React Bootstrap (Grid, Navbar, Cards, Table, Form, Modal) | `Row/Col` di `Home.jsx`, `AppNavbar.jsx`, `Table` di `AdminMenu.jsx`, `Modal` |
| REST API dengan fetch + useEffect + async/await | `api.js` dan `useEffect` di tiap halaman |
| Read dengan Loading State | `Loading.jsx` |
| Create (POST), Update (PATCH), Delete (DELETE) | `MenuFormPage.jsx`, `AdminMenu.jsx`, `AdminCategories.jsx` |
| Update: ambil data per ID, isi form edit | `MenuFormPage.jsx` (`menu?id=eq.ID`) |
| Modal Konfirmasi Hapus | `ConfirmModal.jsx` |
| Bonus: Riwayat pesanan & Pesan lagi (pembeli) | `Riwayat.jsx`, `reorder.js` |
| Bonus: Statistik penjualan admin | `AdminStats.jsx`, `BarChart.jsx` |
| Bonus: Notifikasi pesanan (pembeli dan admin) | `notify.js`, `AdminNotifier.jsx`, `CustomerNotifier.jsx` |
| Bonus: Upload gambar menu (Supabase Storage) | `MenuFormPage.jsx`, `api.js` (`uploadImage`) |
| Bonus: Login/Auth, deploy publik (+PWA) | `Login.jsx`, `AdminLayout.jsx`, Vercel |

## Persiapan Demo & Live Modification (5–10 menit)
Dosen akan meminta 1–2 perubahan kode langsung. Pahami alurnya, jangan hanya menghafal. Contoh yang mungkin diminta dan tempatnya:
- Tambah field baru di form menu (mis. "stok"): `MenuFormPage.jsx` (state `form`, input, `body`) + kolom di tabel Supabase + `AdminMenu.jsx`.
- Ubah filter `.filter()`: `AdminMenu.jsx` (`tampil`), `AdminOrders.jsx` (`aktif`, `riwayat`).
- Ubah tampilan kartu: `MenuCard.jsx`; ubah warna: `styles.css`.
- Tambah status pesanan baru: `utils.js` (`STATUS_LABEL`, `NEXT_STATUS`) + constraint di tabel `orders`.
Latihan: coba jelaskan sendiri, urut dari `main.jsx` > `App.jsx` > `Home.jsx` > `api.js` > Supabase.

## Riwayat commit (minimal 10, harus bertahap dari kamu sendiri)
Disarankan commit tiap selesai satu tahap, misalnya: 1) setup Vite + Bootstrap, 2) `api.js` + koneksi Supabase, 3) halaman Home (Read + loading), 4) keranjang & kirim pesanan (Create), 5) halaman status pesanan, 6) login admin + route guard, 7) admin pesanan, 8) CRUD menu (form tambah/edit), 9) modal konfirmasi hapus, 10) kategori, 11) PWA & deploy. Jangan upload sekaligus di akhir.
