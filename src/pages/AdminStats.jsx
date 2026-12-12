import { useEffect, useState } from 'react'
import { Row, Col, Card, Nav, Table, ProgressBar, Alert, Button } from 'react-bootstrap'
import api from '../api.js'
import { rupiah } from '../utils.js'
import Loading from '../components/Loading.jsx'
import BarChart from '../components/BarChart.jsx'

// [kode, teks tombol, jumlah hari (0 = semua)]
const PERIODE = [['hari', 'Hari ini', 1], ['7', '7 hari', 7], ['30', '30 hari', 30], ['semua', 'Semua', 0]]

const kunciHari = d => d.toLocaleDateString('en-CA') // "2026-12-12" menurut zona waktu perangkat
const awalHari = hari => {
  if (!hari) return null
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - (hari - 1))
  return d
}
// semua tanggal dari "mulai" sampai hari ini (maksimal 60 hari terakhir)
function daftarHari(mulai) {
  const hasil = []
  const d = new Date(mulai)
  d.setHours(0, 0, 0, 0)
  const akhir = new Date()
  akhir.setHours(0, 0, 0, 0)
  while (d <= akhir) { hasil.push(kunciHari(d)); d.setDate(d.getDate() + 1) }
  return hasil.slice(-60)
}
const amankan = v => (typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v) // cegah rumus di Excel

export default function AdminStats() {
  const [periode, setPeriode] = useState('7')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)
  const hari = PERIODE.find(p => p[0] === periode)[2]

  // READ: ambil pesanan sesuai periode
  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const mulai = awalHari(hari)
        const filter = mulai ? `&created_at=gte.${mulai.toISOString()}` : ''
        setOrders(await api.get(`orders?select=*&order=created_at.desc&limit=1000${filter}`))
        setError('')
      } catch (err) {
        setError('Gagal memuat statistik: ' + err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [hari, tick])

  // ---- Perhitungan statistik (pesanan yang dibatalkan tidak dihitung sebagai penjualan) ----
  const sah = orders.filter(o => o.status !== 'batal')
  const dibatalkan = orders.length - sah.length
  const omzet = sah.reduce((sum, o) => sum + o.total, 0)
  const rata = sah.length ? Math.round(omzet / sah.length) : 0
  const itemTerjual = sah.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.qty, 0), 0)

  // omzet per hari
  const mulaiGrafik = hari ? awalHari(hari) : orders.length ? new Date(orders[orders.length - 1].created_at) : new Date()
  const omzetHari = {}
  sah.forEach(o => {
    const k = kunciHari(new Date(o.created_at))
    omzetHari[k] = (omzetHari[k] || 0) + o.total
  })
  const dataHari = daftarHari(mulaiGrafik).map(k => ({ label: `${k.slice(8)}/${k.slice(5, 7)}`, value: omzetHari[k] || 0 }))

  // jumlah pesanan per jam
  const dataJam = Array.from({ length: 24 }, (_, j) => ({ label: String(j).padStart(2, '0'), value: 0 }))
  sah.forEach(o => { dataJam[new Date(o.created_at).getHours()].value += 1 })

  // menu terlaris
  const per = {}
  sah.forEach(o => o.items.forEach(i => {
    const x = per[i.name] || (per[i.name] = { qty: 0, omzet: 0 })
    x.qty += i.qty
    x.omzet += i.qty * i.price
  }))
  const terlaris = Object.entries(per).map(([nama, v]) => ({ nama, ...v })).sort((a, b) => b.qty - a.qty).slice(0, 10)

  const puncak = data => data.reduce((a, b) => (b.value > a.value ? b : a), { value: 0, label: '-' })
  const puncakHari = puncak(dataHari)
  const puncakJam = puncak(dataJam)

  // Unduh data pesanan sebagai CSV (bisa dibuka di Excel)
  function unduhCSV() {
    const baris = [
      ['Kode', 'Waktu', 'Nama', 'Status', 'Item', 'Total'],
      ...orders.map(o => [o.code, new Date(o.created_at).toLocaleString('id-ID'), o.customer_name, o.status,
        o.items.map(i => `${i.qty}x ${i.name}`).join('; '), o.total]),
    ]
    const csv = baris.map(r => r.map(v => `"${String(amankan(v)).replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `penjualan-terasa-${kunciHari(new Date())}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const kartu = [
    ['Omzet', rupiah(omzet)],
    ['Pesanan', sah.length],
    ['Rata-rata / pesanan', rupiah(rata)],
    ['Item terjual', itemTerjual],
  ]

  return (
    <section className="mt-3">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h1 className="h4 mb-0">Statistik Penjualan</h1>
        <div className="d-flex gap-2">
          <Button size="sm" variant="outline-secondary" onClick={() => setTick(t => t + 1)}>Muat ulang</Button>
          <Button size="sm" variant="outline-primary" onClick={unduhCSV} disabled={orders.length === 0}>Unduh CSV</Button>
        </div>
      </div>

      <Nav variant="pills" className="mb-3 gap-2 flex-nowrap overflow-auto">
        {PERIODE.map(([kode, teks]) => (
          <Nav.Link key={kode} as="button" active={kode === periode} onClick={() => setPeriode(kode)}>{teks}</Nav.Link>
        ))}
      </Nav>

      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <Loading text="Menghitung statistik..." /> : orders.length === 0 ? (
        <Card><Card.Body className="text-center text-muted py-5">Belum ada pesanan pada periode ini.</Card.Body></Card>
      ) : (
        <>
          <Row xs={2} md={4} className="g-2 mb-3">
            {kartu.map(([judul, nilai]) => (
              <Col key={judul}>
                <Card className="h-100"><Card.Body>
                  <div className="text-muted small">{judul}</div>
                  <div className="stat-val">{nilai}</div>
                </Card.Body></Card>
              </Col>
            ))}
          </Row>
          <p className="text-muted small">
            Omzet dihitung dari semua pesanan yang tidak dibatalkan. Dibatalkan: {dibatalkan} pesanan.
            {orders.length >= 1000 && ' Menampilkan 1000 pesanan terbaru.'}
          </p>

          {hari !== 1 && (
            <Card className="mb-3"><Card.Body>
              <h2 className="h6">Omzet per hari</h2>
              <BarChart data={dataHari} format={rupiah} labelEvery={Math.ceil(dataHari.length / 8)} title="Omzet per hari" />
              <div className="text-muted small mt-2">Tertinggi: {puncakHari.label} ({rupiah(puncakHari.value)})</div>
            </Card.Body></Card>
          )}

          <Card className="mb-3"><Card.Body>
            <h2 className="h6">Jam tersibuk (jumlah pesanan)</h2>
            <BarChart data={dataJam} labelEvery={3} title="Jumlah pesanan per jam" />
            <div className="text-muted small mt-2">Tersibuk: pukul {puncakJam.label}.00 ({puncakJam.value} pesanan)</div>
          </Card.Body></Card>

          <Card className="mb-3"><Card.Body>
            <h2 className="h6">Menu terlaris</h2>
            <div className="table-responsive">
              <Table size="sm" className="align-middle mb-0">
                <thead><tr><th>#</th><th>Menu</th><th style={{ minWidth: 110 }}>Terjual</th><th className="text-end">Omzet</th></tr></thead>
                <tbody>
                  {terlaris.map((m, n) => (
                    <tr key={m.nama}>
                      <td>{n + 1}</td>
                      <td>{m.nama}</td>
                      <td><ProgressBar now={(m.qty / terlaris[0].qty) * 100} label={m.qty} /></td>
                      <td className="text-end">{rupiah(m.omzet)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body></Card>
        </>
      )}
    </section>
  )
}
