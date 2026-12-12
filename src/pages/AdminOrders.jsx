import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Nav, Alert } from 'react-bootstrap'
import api, { logout } from '../api.js'
import Loading from '../components/Loading.jsx'
import OrderCard from '../components/OrderCard.jsx'

export default function AdminOrders() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('aktif')

  // READ: ambil pesanan, diperbarui otomatis tiap 6 detik
  useEffect(() => {
    let stop = false
    let timer
    async function load() {
      try {
        const data = await api.get('orders?select=*&order=created_at.desc&limit=100')
        if (!stop) { setOrders(data); setError('') }
      } catch (err) {
        if ([401, 403].includes(err.status)) { logout(); navigate('/admin/login'); return }
        if (!stop) setError(err.message)
      } finally {
        if (!stop) { setLoading(false); timer = setTimeout(load, 6000) }
      }
    }
    load()
    return () => { stop = true; clearTimeout(timer) }
  }, [navigate])

  // UPDATE: ubah status pesanan (HTTP PATCH)
  async function ubahStatus(order, statusBaru) {
    try {
      await api.patch(`orders?id=eq.${order.id}`, { status: statusBaru })
      setOrders(prev => prev.map(o => (o.id === order.id ? { ...o, status: statusBaru } : o)))
    } catch (err) {
      setError('Gagal mengubah status: ' + err.message)
    }
  }

  const aktif = orders.filter(o => ['baru', 'diproses', 'siap'].includes(o.status))
  const riwayat = orders.filter(o => ['selesai', 'batal'].includes(o.status))
  const daftar = tab === 'aktif' ? [...aktif].reverse() : riwayat // aktif: yang paling lama di atas

  if (loading) return <Loading text="Memuat pesanan..." />

  return (
    <section className="mt-3">
      <h1 className="h4">Pesanan Masuk</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      <Nav variant="pills" className="mb-3 gap-2">
        <Nav.Link as="button" active={tab === 'aktif'} onClick={() => setTab('aktif')}>Aktif ({aktif.length})</Nav.Link>
        <Nav.Link as="button" active={tab === 'riwayat'} onClick={() => setTab('riwayat')}>Riwayat ({riwayat.length})</Nav.Link>
      </Nav>
      {daftar.length === 0 && <p className="text-center text-muted py-4">Belum ada pesanan.</p>}
      {daftar.map(o => <OrderCard key={o.id} order={o} onNext={ubahStatus} />)}
    </section>
  )
}
