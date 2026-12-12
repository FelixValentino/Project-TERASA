import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Row, Col, Alert } from 'react-bootstrap'
import api from '../api.js'
import { rupiah, kategoriDari } from '../utils.js'
import Loading from '../components/Loading.jsx'
import CategoryTabs from '../components/CategoryTabs.jsx'
import MenuCard from '../components/MenuCard.jsx'
import CartModal from '../components/CartModal.jsx'

export default function Home() {
  const navigate = useNavigate()
  const [menu, setMenu] = useState([])
  const [cats, setCats] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [active, setActive] = useState('')
  const [cart, setCart] = useState({}) // { idMenu: jumlah }
  const [showCart, setShowCart] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const lastCode = localStorage.getItem('terasa_code')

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
      localStorage.setItem('terasa_code', code)
      localStorage.setItem('terasa_name', nama)
      navigate(`/pesanan/${code}`)
    } catch (err) {
      setSendError('Gagal mengirim pesanan: ' + err.message)
      setSending(false)
    }
  }

  if (loading) return <Loading text="Memuat menu..." />

  return (
    <section>
      {error && <Alert variant="danger">{error}</Alert>}
      {lastCode && (
        <Alert variant="info" className="py-2">
          Pesanan terakhirmu: <Link to={`/pesanan/${lastCode}`}><strong>{lastCode}</strong></Link> — lihat statusnya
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
