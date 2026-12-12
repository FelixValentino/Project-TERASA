import { useEffect } from 'react'
import api from '../api.js'
import { kirimNotif } from '../notify.js'
import { rupiah } from '../utils.js'

// Pemantau pesanan untuk admin (tanpa tampilan). Memberi tahu saat ada pesanan baru atau dibatalkan,
// di halaman admin mana pun. Judul tab juga menampilkan jumlah pesanan baru.
const JUDUL = 'Terasa – Pesan Makanan Kantin'

export default function AdminNotifier() {
  useEffect(() => {
    const kenal = new Map() // id pesanan -> status terakhir yang terlihat
    let pertama = true
    let stop = false
    let timer

    async function cek() {
      try {
        const data = await api.get('orders?select=id,code,customer_name,total,status&order=created_at.desc&limit=50')
        if (stop) return
        data.forEach(o => {
          const lama = kenal.get(o.id)
          if (!pertama) {
            if (lama === undefined && o.status === 'baru') {
              kirimNotif({ title: 'Pesanan baru', body: `${o.code} · ${o.customer_name} · ${rupiah(o.total)}`, url: '/admin', tag: o.id })
            } else if (lama && lama !== 'batal' && o.status === 'batal') {
              kirimNotif({ title: 'Pesanan dibatalkan', body: `${o.code} · ${o.customer_name} membatalkan pesanan`, url: '/admin', tag: o.id + '-batal' })
            }
          }
          kenal.set(o.id, o.status)
        })
        pertama = false
        const baru = data.filter(o => o.status === 'baru').length
        document.title = baru ? `(${baru}) Pesanan baru – Terasa` : JUDUL
      } catch { /* abaikan, dicoba lagi 8 detik lagi */ }
      if (!stop) timer = setTimeout(cek, 8000)
    }
    cek()
    return () => { stop = true; clearTimeout(timer); document.title = JUDUL }
  }, [])
  return null
}
