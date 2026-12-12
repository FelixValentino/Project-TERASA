import { useEffect, useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { Row, Col, Alert } from 'react-bootstrap'
import api from '../api.js'
import { rupiah, kategoriDari, addCode, getCodes, simpanRiwayat } from '../utils.js'
import Loading from '../components/Loading.jsx'
import CategoryTabs from '../components/CategoryTabs.jsx'
import MenuCard from '../components/MenuCard.jsx'
import CartModal from '../components/CartModal.jsx'

export default function Home() {
  const navigate = useNavigate()
  const awal = useLocation().state // terisi kalau datang dari tombol "Pesan lagi"
  const [menu, setMenu] = useState([])
  const [cats, setCats] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [active, setActive] = useState('')
  const [cart, setCart] = useState(awal?.cart || {}) // { idMenu: jumlah }
  const [showCart, setShowCart] = useState(Boolean(awal?.cart && Object.keys(awal.cart).length))
  const [info, setInfo] = useState(awal ? { dari: awal.dari, hilang: awal.hilang || [] } : null)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const jumlahPesanan = getCodes().length

  // hapus state navigasi supaya keranjang tidak terisi ulang saat halaman di-refresh
  useEffect(() => { if (awal) navigate('/', { replace: true, state: null }) }, [])

  // READ: ambil menu + kategori dari database lewat REST API
  useEffect(() => {
    async function load() {
      try {
        const [m, c] = await Promise.all([
          api.get('menu?select=*&order=created_at.asc'),
          api.get('categories?select=name&order=sort_order.asc').catch(() => []),
        ])
        setMenu(m)
        setCats(c.map(x => x.name))
      } catch (err) {
        setError('Gagal memuat menu: ' + err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Kategori yang punya menu, urut sesuai tabel categories
  const semuaKategori = [...new Set([...cats, ...menu.map(kategoriDari)])]
  const kategoriAda = semuaKategori.filter(c => menu.some(m => kategoriDari(m) === c))
  const tabs = ['Semua', ...kategoriAda] // 'Semua' = tampilan awal, menampilkan seluruh menu
  const current = tabs.includes(active) ? active : 'Semua'

  const tambah = id => setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
  const kurang = id => setCart(prev => {
    const { [id]: lama, ...sisa } = prev
    return lama > 1 ? { ...sisa, [id]: lama - 1 } : sisa
  })

  const items = menu.filter(m => cart[m.id]).map(m => ({ ...m, qty: cart[m.id] }))
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const jumlah = items.reduce((sum, i) => sum + i.qty, 0)
  const counts = {}
  items.forEach(i => { counts[kategoriDari(i)] = (counts[kategoriDari(i)] || 0) + i.qty })
  counts.Semua = jumlah

  // CREATE: kirim pesanan (fungsi database place_order membuat kode berurutan)
  async function kirimPesanan(nama) {
    setSending(true)
    setSendError('')
    try {
      const code = await api.rpc('place_order', {
        p_name: nama,
        p_items: items.map(({ name, price, qty }) => ({ name, price, qty })),
        p_total: total,
      })
      addCode(code) // simpan ke daftar pesanan milikmu (boleh lebih dari satu)
      simpanRiwayat({ code, name: nama, items: items.map(({ name, price, qty }) => ({ name, price, qty })), total, at: Date.now(), status: 'baru' })
      localStorage.setItem('terasa_name', nama)
      navigate('/pesanan')
    } catch (err) {
      setSendError('Gagal mengirim pesanan: ' + err.message)
      setSending(false)
    }
  }

  if (loading) return <Loading text="Memuat menu..." />

  return (
    <section>
      {error && <Alert variant="danger">{error}</Alert>}
      {info && (
        <Alert variant={info.hilang.length ? 'warning' : 'success'} dismissible onClose={() => setInfo(null)}>
          Isi pesanan {info.dari} sudah dimasukkan ke keranjang (harga mengikuti menu saat ini).
          {info.hilang.length > 0 && ` Tidak tersedia lagi: ${info.hilang.join(', ')}.`}
        </Alert>
      )}
      {jumlahPesanan > 0 && (
        <Alert variant="info" className="py-2">
          Kamu punya {jumlahPesanan} pesanan — <Link to="/pesanan">lihat status</Link>
        </Alert>
      )}
      {!error && menu.length === 0 && <p className="text-center text-muted py-5">Belum ada menu.</p>}

      {menu.length > 0 && (
        <>
          <CategoryTabs tabs={tabs} active={current} counts={counts} onSelect={setActive} />
          {/* Tab 'Semua' menampilkan semua kategori; tab lain hanya satu kategori */}
          {(current === 'Semua' ? kategoriAda : [current]).map(kat => (
            <div key={kat} className="mb-3">
              <h2 className="h4">{kat}</h2>
              <Row xs={1} md={2} className="g-2">
                {menu.filter(m => kategoriDari(m) === kat).map(m => (
                  <Col key={m.id}>
                    <MenuCard item={m} qty={cart[m.id] || 0} onAdd={tambah} onRemove={kurang} />
                  </Col>
                ))}
              </Row>
            </div>
          ))}
        </>
      )}

      {jumlah > 0 && (
        <button type="button" className="cart-bar" onClick={() => setShowCart(true)}>
          <span>{jumlah} item · {rupiah(total)}</span>
          <b>Lihat keranjang</b>
        </button>
      )}

      <CartModal items={items} total={total} show={showCart} sending={sending} error={sendError}
        onHide={() => setShowCart(false)} onSubmit={kirimPesanan} />
    </section>
  )
}
