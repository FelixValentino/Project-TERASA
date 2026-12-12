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

// Perkecil gambar sebelum diupload (maks 800px, JPEG) supaya hemat kuota dan cepat dimuat
export function compressImage(file, maxSize = 800, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const skala = Math.min(1, maxSize / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * skala)
      canvas.height = Math.round(img.height * skala)
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#fff' // latar putih untuk PNG transparan
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Gagal memproses gambar'))), 'image/jpeg', quality)
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('File bukan gambar yang valid')) }
    img.src = url
  })
}

// Riwayat pesanan pembeli: salinan tiap pesanan disimpan di HP (maksimal 30), terpisah dari daftar "Pesanan Saya"
const KEY_RIWAYAT = 'terasa_riwayat'
export const getRiwayat = () => {
  try {
    const a = JSON.parse(localStorage.getItem(KEY_RIWAYAT))
    return Array.isArray(a) ? a : []
  } catch { return [] }
}
const tulisRiwayat = a => { localStorage.setItem(KEY_RIWAYAT, JSON.stringify(a)); return a }
export const simpanRiwayat = o => tulisRiwayat([o, ...getRiwayat().filter(x => x.code !== o.code)].slice(0, 30))
export const updateRiwayat = (code, patch) => tulisRiwayat(getRiwayat().map(x => (x.code === code ? { ...x, ...patch } : x)))
export const hapusRiwayat = code => tulisRiwayat(getRiwayat().filter(x => x.code !== code))
export const kosongkanRiwayat = () => tulisRiwayat([])
