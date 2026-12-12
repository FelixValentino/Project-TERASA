import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Card, Badge, Button, Nav, Alert } from 'react-bootstrap'
import api from '../api.js'
import { rupiah, STATUS_LABEL, STATUS_BG, getCodes, getRiwayat, simpanRiwayat, updateRiwayat, hapusRiwayat, kosongkanRiwayat } from '../utils.js'
import { siapkanPesanLagi } from '../reorder.js'
import Loading from '../components/Loading.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'

const FILTER = [['semua', 'Semua'], ['selesai', 'Selesai'], ['batal', 'Dibatalkan']]
const tanggal = ts => new Date(ts).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export default function Riwayat() {
  const navigate = useNavigate()
  const [daftar, setDaftar] = useState(getRiwayat)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('semua')
  const [hapus, setHapus] = useState(null) // kode pesanan, atau 'semua'
  const [sibuk, setSibuk] = useState('') // kode yang sedang disiapkan untuk dipesan lagi

  // Sinkronkan: lengkapi pesanan lama yang belum punya salinan, dan perbarui status yang belum final
  useEffect(() => {
    async function sinkron() {
      try {
        const sudah = getRiwayat()
        const belum = getCodes().filter(c => !sudah.some(r => r.code === c))
        const belumFinal = sudah.filter(r => !['selesai', 'batal'].includes(r.status)).map(r => r.code)
        const hasil = await Promise.all([...belum, ...belumFinal].map(c =>
          api.rpc('get_order', { p_code: c }).then(r => r[0] || null).catch(() => null)))
        hasil.filter(Boolean).forEach(o => {
          if (sudah.some(r => r.code === o.code)) updateRiwayat(o.code, { status: o.status })
          else simpanRiwayat({ code: o.code, name: o.customer_name, items: o.items, total: o.total, at: new Date(o.created_at).getTime(), status: o.status })
        })
        setDaftar(getRiwayat())
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    sinkron()
  }, [])

  // Pesan lagi: isi keranjang dengan item yang sama lalu buka halaman menu
  async function pesanLagi(r) {
    setSibuk(r.code)
    setError('')
    try {
      const { cart, hilang } = await siapkanPesanLagi(r.items)
      navigate('/', { state: { cart, hilang, dari: r.code } })
    } catch (err) {
      setError('Gagal menyiapkan pesanan: ' + err.message)
      setSibuk('')
    }
  }

  const konfirmasiHapus = () => {
    setDaftar(hapus === 'semua' ? kosongkanRiwayat() : hapusRiwayat(hapus))
    setHapus(null)
  }

  const urut = [...daftar].sort((a, b) => b.at - a.at)
  const tampil = urut.filter(r => filter === 'semua' || r.status === filter)
  const belanja = daftar.filter(r => r.status !== 'batal').reduce((sum, r) => sum + r.total, 0)

  if (loading) return <Loading text="Memuat riwayat..." />

  return (
    <section className="mt-3">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h1 className="h4 mb-0">Riwayat Pesanan</h1>
        {daftar.length > 0 && <Button size="sm" variant="outline-danger" onClick={() => setHapus('semua')}>Kosongkan</Button>}
      </div>
      {error && <Alert variant="warning">{error}</Alert>}

      {daftar.length === 0 ? (
        <Card><Card.Body className="text-center text-muted">
          Belum ada riwayat pesanan.<br /><Link to="/">Pilih menu dulu</Link>
        </Card.Body></Card>
      ) : (
        <>
          <p className="text-muted small">{daftar.length} pesanan · total belanja {rupiah(belanja)} (tidak termasuk yang dibatalkan)</p>
          <Nav variant="pills" className="mb-3 gap-2">
            {FILTER.map(([kode, teks]) => (
              <Nav.Link key={kode} as="button" active={filter === kode} onClick={() => setFilter(kode)}>{teks}</Nav.Link>
            ))}
          </Nav>
          {tampil.length === 0 && <p className="text-center text-muted py-4">Tidak ada pesanan pada filter ini.</p>}
          {tampil.map(r => (
            <Card key={r.code} className="mb-2">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h2 className="fs-6 mb-0">{r.code}</h2>
                    <small className="text-muted">{tanggal(r.at)}</small>
                  </div>
                  <Badge bg={STATUS_BG[r.status] || 'secondary'}>{STATUS_LABEL[r.status] || r.status}</Badge>
                </div>
                <div className="small my-2">{r.items.map(i => `${i.qty}× ${i.name}`).join(', ')}</div>
                <div className="d-flex justify-content-between align-items-center">
                  <strong>{rupiah(r.total)}</strong>
                  <div className="d-flex gap-2">
                    <Button size="sm" variant="outline-secondary" onClick={() => setHapus(r.code)}>Hapus</Button>
                    <Button size="sm" onClick={() => pesanLagi(r)} disabled={sibuk === r.code}>{sibuk === r.code ? 'Menyiapkan...' : 'Pesan lagi'}</Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))}
        </>
      )}

      <ConfirmModal show={Boolean(hapus)} title="Hapus dari riwayat?" onConfirm={konfirmasiHapus} onCancel={() => setHapus(null)}>
        {hapus === 'semua' ? 'Seluruh riwayat di HP ini akan dihapus.' : <>Pesanan <strong>{hapus}</strong> dihapus dari riwayat.</>}
        {' '}Data pesanan di toko tidak berubah.
      </ConfirmModal>
    </section>
  )
}
