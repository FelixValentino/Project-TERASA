import { useState } from 'react'
import { Modal, Button, Form, Alert } from 'react-bootstrap'
import { rupiah } from '../utils.js'

// Keranjang + form nama pembeli. Props: items, total, show, sending, error, onHide, onSubmit(nama)
export default function CartModal({ items, total, show, sending, error, onHide, onSubmit }) {
  const [nama, setNama] = useState(localStorage.getItem('terasa_name') || '')

  const handleSubmit = e => {
    e.preventDefault() // cegah reload halaman
    if (nama.trim()) onSubmit(nama.trim())
  }

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton><Modal.Title className="fs-5">Keranjang</Modal.Title></Modal.Header>
        <Modal.Body>
          {items.map(i => (
            <div key={i.id} className="d-flex justify-content-between mb-1">
              <span>{i.qty}× {i.name}</span>
              <span>{rupiah(i.qty * i.price)}</span>
            </div>
          ))}
          <hr />
          <div className="d-flex justify-content-between fw-bold mb-3"><span>Total</span><span>{rupiah(total)}</span></div>
          <Form.Group controlId="nama">
            <Form.Label>Nama kamu</Form.Label>
            <Form.Control value={nama} onChange={e => setNama(e.target.value)} maxLength={40} placeholder="Contoh: Felix" required />
          </Form.Group>
          {error && <Alert variant="danger" className="mt-3 mb-0">{error}</Alert>}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onHide}>Tutup</Button>
          <Button type="submit" disabled={sending}>{sending ? 'Mengirim...' : 'Kirim Pesanan'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
