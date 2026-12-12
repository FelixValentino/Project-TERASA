import api from './api.js'

// Siapkan isi keranjang dari item pesanan lama.
// Menu dicocokkan lewat nama dengan menu yang ada sekarang (harga memakai harga terbaru).
// Menu yang sudah dihapus atau habis dicatat di "hilang".
export async function siapkanPesanLagi(items) {
  const menu = await api.get('menu?select=id,name,available')
  const cart = {} // { idMenu: jumlah }
  const hilang = []
  items.forEach(i => {
    const m = menu.find(x => x.name === i.name)
    if (m && m.available) cart[m.id] = (cart[m.id] || 0) + i.qty
    else hilang.push(i.name)
  })
  return { cart, hilang }
}
