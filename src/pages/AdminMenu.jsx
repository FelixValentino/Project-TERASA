import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Table, Button, Form, Alert, Row, Col } from 'react-bootstrap'
import api, { deleteImage } from '../api.js'
import { rupiah, kategoriDari } from '../utils.js'
import Loading from '../components/Loading.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'

export default function AdminMenu() {
  const [menu, setMenu] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cari, setCari] = useState('')
  const [filterKat, setFilterKat] = useState('')
  const [hapus, setHapus] = useState(null) // menu yang akan dihapus
  const [busy, setBusy] = useState(false)

  // READ
  useEffect(() => {
    async function load() {
      try {
        setMenu(await api.get('menu?select=*&order=created_at.asc'))
      } catch (err) {
        setError('Gagal memuat menu: ' + err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // UPDATE cepat: tandai tersedia / habis
  async function toggleTersedia(m) {
    try {
      await api.patch(`menu?id=eq.${m.id}`, { available: !m.available })
      setMenu(prev => prev.map(x => (x.id === m.id ? { ...x, available: !m.available } : x)))
    } catch (err) {
      setError(err.message)
    }
  }

  // DELETE (setelah dikonfirmasi lewat modal)
  async function konfirmasiHapus() {
    setBusy(true)
    try {
      await api.del(`menu?id=eq.${hapus.id}`)
      deleteImage(hapus.image_url) // buang juga file gambarnya
      setMenu(prev => prev.filter(x => x.id !== hapus.id))
      setHapus(null)
    } catch (err) {
      setError('Gagal menghapus: ' + err.message)
    } finally {
      setBusy(false)
    }
  }

  const kategori = [...new Set(menu.map(kategoriDari))]
  const tampil = menu.filter(m =>
    (!filterKat || kategoriDari(m) === filterKat) && m.name.toLowerCase().includes(cari.toLowerCase())
  )

  if (loading) return <Loading text="Memuat menu..." />

  return (
    <section className="mt-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h4 mb-0">Kelola Menu</h1>
        <Button as={Link} to="/admin/menu/baru">+ Tambah menu</Button>
      </div>
      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
      <Row className="g-2 mb-3">
        <Col xs={7}><Form.Control placeholder="Cari menu..." value={cari} onChange={e => setCari(e.target.value)} aria-label="Cari menu" /></Col>
        <Col xs={5}>
          <Form.Select value={filterKat} onChange={e => setFilterKat(e.target.value)} aria-label="Filter kategori">
            <option value="">Semua kategori</option>
            {kategori.map(k => <option key={k}>{k}</option>)}
          </Form.Select>
        </Col>
      </Row>
      <div className="table-responsive">
        <Table hover className="align-middle">
          <thead><tr><th>Nama</th><th>Kategori</th><th>Harga</th><th>Tersedia</th><th className="text-end">Aksi</th></tr></thead>
          <tbody>
            {tampil.map(m => (
              <tr key={m.id}>
                <td>{m.image_url && <img src={m.image_url} alt="" className="thumb me-2" loading="lazy" />}{m.name}</td>
                <td>{kategoriDari(m)}</td>
                <td>{rupiah(m.price)}</td>
                <td><Form.Check type="switch" checked={m.available} onChange={() => toggleTersedia(m)} aria-label={`Tersedia: ${m.name}`} /></td>
                <td className="text-end text-nowrap">
                  <Button as={Link} to={`/admin/menu/${m.id}/edit`} size="sm" variant="outline-primary" className="me-1">Edit</Button>
                  <Button size="sm" variant="outline-danger" onClick={() => setHapus(m)}>Hapus</Button>
                </td>
              </tr>
            ))}
            {tampil.length === 0 && <tr><td colSpan={5} className="text-center text-muted py-4">Tidak ada menu.</td></tr>}
          </tbody>
        </Table>
      </div>

      <ConfirmModal show={Boolean(hapus)} title="Hapus menu?" busy={busy} onConfirm={konfirmasiHapus} onCancel={() => setHapus(null)}>
        Menu <strong>{hapus?.name}</strong> akan dihapus permanen.
      </ConfirmModal>
    </section>
  )
}
