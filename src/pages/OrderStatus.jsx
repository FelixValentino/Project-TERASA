import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Card, Form, Button, Alert, Badge, Table } from 'react-bootstrap'
import api from '../api.js'
import { rupiah, STATUS_LABEL, STATUS_BG } from '../utils.js'
import Loading from '../components/Loading.jsx'
import StatusSteps from '../components/StatusSteps.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'

export default function OrderStatus() {
  const { code: paramCode } = useParams()
  const navigate = useNavigate()
  // Tanpa kode di alamat -> tampilkan pesanan yang terakhir dibuat (tersimpan di HP)
  const code = (paramCode || localStorage.getItem('terasa_code') || '').toUpperCase()
  const [input, setInput] = useState('')
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0) // naikkan nilainya untuk memuat ulang
  const [konfirmasi, setKonfirmasi] = useState(false)
  const [busy, setBusy] = useState(false)

  // READ: ambil pesanan berdasarkan kode, otomatis diperbarui tiap 8 detik selama belum selesai
  useEffect(() => {
    if (!code) return
    let stop = false
    let timer
    async function load(pertama) {
      if (pertama) setLoading(true)
      try {
        const rows = await api.rpc('get_order', { p_code: code })
        if (stop) return
        const o = rows[0] || null
        setOrder(o)
        setError(o ? '' : 'Kode pesanan tidak ditemukan.')
        if (o && !['selesai', 'batal'].includes(o.status)) timer = setTimeout(() => load(false), 8000)
      } catch (err) {
        if (!stop) setError(err.message)
      } finally {
        if (pertama && !stop) setLoading(false)
      }
    }
    load(true)
    return () => { stop = true; clearTimeout(timer) }
  }, [code, tick])

  // UPDATE: batalkan pesanan (hanya bisa selama status masih "baru")
  async function batalkan() {
    setBusy(true)
    try {
      const ok = await api.rpc('cancel_order', { p_code: code })
      if (!ok) setError('Tidak bisa dibatalkan, pesanan sudah diproses penjual.')
      setKonfirmasi(false)
      setTick(t => t + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const cari = e => {
    e.preventDefault()
    if (input.trim()) navigate(`/pesanan/${input.trim().toUpperCase()}`)
  }

  return (
    <section className="mt-3">
      <Form onSubmit={cari} className="d-flex gap-2 mb-3">
        <Form.Control value={input} onChange={e => setInput(e.target.value)} placeholder="Cari pesanan lain, mis. T-001" aria-label="Cari kode pesanan" />
        <Button type="submit" variant="outline-primary">Cari</Button>
      </Form>

      {!code && (
        <Card><Card.Body className="text-center text-muted">
          Kamu belum punya pesanan.<br /><Link to="/">Pilih menu dulu</Link>
        </Card.Body></Card>
      )}
      {loading && <Loading text="Memuat pesanan..." />}
      {error && <Alert variant="warning">{error}</Alert>}
      {order && !loading && (
        <Card><Card.Body>
          <div className="text-muted small">Kode pesananmu</div>
          <div className="code-plaque">{order.code}</div>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span>{order.customer_name}</span>
            <Badge bg={STATUS_BG[order.status]}>{STATUS_LABEL[order.status]}</Badge>
          </div>
          <StatusSteps status={order.status} />
          <Table size="sm" className="mt-3 mb-2">
            <tbody>
              {order.items.map((i, n) => (
                <tr key={n}><td>{i.qty}× {i.name}</td><td className="text-end">{rupiah(i.qty * i.price)}</td></tr>
              ))}
              <tr className="fw-bold"><td>Total</td><td className="text-end">{rupiah(order.total)}</td></tr>
            </tbody>
          </Table>
          {order.status === 'siap' && <Alert variant="success" className="py-2">Pesananmu siap! Tunjukkan kode ini ke penjual.</Alert>}
          {order.status === 'baru' && <Button variant="outline-danger" size="sm" onClick={() => setKonfirmasi(true)}>Batalkan pesanan</Button>}
          {['selesai', 'batal'].includes(order.status) && (
            <Button variant="outline-secondary" size="sm" onClick={() => { localStorage.removeItem('terasa_code'); navigate('/') }}>Tutup &amp; pesan lagi</Button>
          )}
        </Card.Body></Card>
      )}

      <ConfirmModal show={konfirmasi} title="Batalkan pesanan?" confirmText="Ya, batalkan" busy={busy}
        onConfirm={batalkan} onCancel={() => setKonfirmasi(false)}>
        Pesanan <strong>{code}</strong> akan dibatalkan.
      </ConfirmModal>
    </section>
  )
}
