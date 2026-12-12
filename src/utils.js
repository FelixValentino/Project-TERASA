export const rupiah = n => 'Rp' + Number(n || 0).toLocaleString('id-ID')
export const jam = ts => new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
export const kategoriDari = m => m.category || 'Lainnya'

export const STATUS_LABEL = { baru: 'Diterima', diproses: 'Dibuat', siap: 'Siap diambil', selesai: 'Selesai', batal: 'Dibatalkan' }
export const STATUS_BG = { baru: 'warning', diproses: 'primary', siap: 'success', selesai: 'secondary', batal: 'danger' }
// status berikutnya: [status baru, teks tombol]
export const NEXT_STATUS = { baru: ['diproses', 'Proses'], diproses: ['siap', 'Siap diambil'], siap: ['selesai', 'Selesai'] }

// Daftar kode pesanan milik pembeli (disimpan di HP/browser, maksimal 10 terbaru)
const KEY_KODE = 'terasa_codes'
export const getCodes = () => {
  try {
    const a = JSON.parse(localStorage.getItem(KEY_KODE))
    if (Array.isArray(a)) return a
  } catch { /* abaikan */ }
  const lama = localStorage.getItem('terasa_code') // versi sebelumnya hanya menyimpan satu kode
  return lama ? [lama] : []
}
export const addCode = code => {
  const a = [code, ...getCodes().filter(c => c !== code)].slice(0, 10)
  localStorage.setItem(KEY_KODE, JSON.stringify(a))
  return a
}
export const removeCode = code => {
  const a = getCodes().filter(c => c !== code)
  localStorage.setItem(KEY_KODE, JSON.stringify(a))
  localStorage.removeItem('terasa_code')
  return a
}
