export const rupiah = n => 'Rp' + Number(n || 0).toLocaleString('id-ID')
export const jam = ts => new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
export const kategoriDari = m => m.category || 'Lainnya'

export const STATUS_LABEL = { baru: 'Diterima', diproses: 'Dibuat', siap: 'Siap diambil', selesai: 'Selesai', batal: 'Dibatalkan' }
export const STATUS_BG = { baru: 'warning', diproses: 'primary', siap: 'success', selesai: 'secondary', batal: 'danger' }
// status berikutnya: [status baru, teks tombol]
export const NEXT_STATUS = { baru: ['diproses', 'Proses'], diproses: ['siap', 'Siap diambil'], siap: ['selesai', 'Selesai'] }
