import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Card, Form, Button, Alert } from 'react-bootstrap'
import api from '../api.js'
import { getCodes, addCode, removeCode, updateRiwayat } from '../utils.js'
import { siapkanPesanLagi } from '../reorder.js'
import Loading from '../components/Loading.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'
import BuyerOrder from '../components/BuyerOrder.jsx'

// /pesanan        -> semua pesanan milikmu (bisa lebih dari satu)
// /pesanan/:code  -> hasil pencarian satu kode
export default function OrderStatus() {
  const { code: paramCode } = useParams()
  const navigate = useNavigate()
  const [codes, setCodes] = useState(getCodes)
  const daftar = paramCode ? [paramCode.toUpperCase()] : codes
  const kunci = daftar.join(',')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0) // naikkan nilainya untuk memuat ulang
  const [input, setInput] = useState('')
  const [target, setTarget] = useState(null) // kode yang akan dibatalkan
  const [busy, setBusy] = useState(false)

  // READ: ambil semua pesanan di daftar, diperbarui tiap 8 detik selama masih ada yang belum selesai
  useEffect(() => {
    if (!kunci) { setOrders([]); return }
    let stop = false
    let timer
    async function load(pertama) {
      if (pertama) setLoading(true)
      try {
        const hasil = await Promise.all(kunci.split(',').map(c => api.rpc('get_order', { p_code: c }).then(r => r[0] || null)))
        if (stop) return
        const ada = hasil.filter(Boolean).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        setOrders(ada)
        ada.forEach(o => updateRiwayat(o.code, { status: o.status })) // jaga status di riwayat tetap terbaru
        setError(paramCode && ada.length === 0 ? 'Kode pesanan tidak ditemukan.' : '')
        if (ada.some(o => !['selesai', 'batal'].includes(o.status))) timer = setTimeout(() => load(false), 8000)
      } catch (err) {
        if (!stop) setError(err.message)
      } finally {
        if (pertama && !stop) setLoading(false)
      }
    }
    load(true)
    return () => { stop = true; clearTimeout(timer) }
  }, [kunci, tick, paramCode])

  // UPDATE: batalkan pesanan (hanya bisa selama status masih "baru")
  async function batalkan() {
    setBusy(true)
    try {
      const ok = await api.rpc('cancel_order', { p_code: target })
      if (!ok) setError('Tidak bisa dibatalkan, pesanan sudah diproses penjual.')
      setTarget(null)
      setTick(t => t + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const cari = e => {
    e.preventDefault()
    if (input.trim()) { navigate(`/pesanan/${input.trim().toUpperCase()}`); setInput('') }
  }
  async function pesanLagi(order) {
    try {
      const { cart, hilang } = await siapkanPesanLagi(order.items)
      navigate('/', { state: { cart, hilang, dari: order.code } })
    } catch (err) {
      setError('Gagal menyiapkan pesanan: ' + err.message)
    }
  }
  const hapusDariDaftar = code => setCodes(removeCode(code))
  const simpanKeDaftar = code => setCodes(addCode(code))

  const aktif = orders.filter(o => !['selesai', 'batal'].includes(o.status)).length

  return (
    <section className="mt-3">
      <Form onSubmit={cari} className="d-flex gap-2 mb-3">
        <Form.Control value={input} onChange={e => setInput(e.target.value)} placeholder="Cari pesanan lain, mis. T-001" aria-label="Cari kode pesanan" />
        <Button type="submit" variant="outline-primary">Cari</Button>
      </Form>

      {paramCode
        ? <p><Link to="/pesanan">← Pesanan saya</Link></p>
        : <h1 className="h4">Pesanan Saya{orders.length > 0 && <small className="text-muted fs-6"> · {aktif} aktif</small>}</h1>}

      {!kunci && (
        <Card><Card.Body className="text-center text-muted">
          Kamu belum punya pesanan.<br /><Link to="/">Pilih menu dulu</Link>
        </Card.Body></Card>
      )}
      {loading && <Loading text="Memuat pesanan..." />}
      {error && <Alert variant="warning">{error}</Alert>}
      {!loading && orders.map(o => (
        <BuyerOrder key={o.code} order={o} onCancel={setTarget} onReorder={pesanLagi}
          onRemove={!paramCode ? hapusDariDaftar : undefined}
          onSave={paramCode && !codes.includes(o.code) ? simpanKeDaftar : undefined} />
      ))}

      <ConfirmModal show={Boolean(target)} title="Batalkan pesanan?" confirmText="Ya, batalkan" busy={busy}
        onConfirm={batalkan} onCancel={() => setTarget(null)}>
        Pesanan <strong>{target}</strong> akan dibatalkan.
      </ConfirmModal>
    </section>
  )
}
