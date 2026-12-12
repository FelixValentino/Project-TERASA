import { useEffect } from 'react'
import api from '../api.js'
import { kirimNotif } from '../notify.js'
import { getCodes } from '../utils.js'

// Pemantau pesanan untuk pembeli (tanpa tampilan). Memberi tahu saat status pesanan berubah
// menjadi "sedang dibuat" atau "siap diambil", di halaman mana pun.
export default function CustomerNotifier() {
  useEffect(() => {
    const status = new Map() // kode -> status terakhir yang terlihat
    let stop = false
    let timer

    async function cek() {
      // hanya pesanan yang belum selesai/batal yang perlu dipantau
      const target = getCodes().filter(c => !['selesai', 'batal'].includes(status.get(c)))
      try {
        const hasil = await Promise.all(target.map(c => api.rpc('get_order', { p_code: c }).then(r => r[0] || null).catch(() => null)))
        if (stop) return
        hasil.filter(Boolean).forEach(o => {
          const lama = status.get(o.code)
          if (lama && lama !== o.status) {
            if (o.status === 'diproses') kirimNotif({ title: 'Pesananmu sedang dibuat', body: `${o.code} sedang diproses penjual`, url: '/pesanan', tag: o.code })
            else if (o.status === 'siap') kirimNotif({ title: 'Pesananmu siap diambil!', body: `${o.code} sudah siap, tunjukkan kode ke penjual`, url: '/pesanan', tag: o.code })
          }
          status.set(o.code, o.status)
        })
      } catch { /* abaikan */ }
      if (!stop) timer = setTimeout(cek, 8000)
    }
    cek()
    return () => { stop = true; clearTimeout(timer) }
  }, [])
  return null
}
