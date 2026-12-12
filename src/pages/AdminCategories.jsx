import { useEffect, useState } from 'react'
import { Table, Button, Form, Alert, Modal, InputGroup } from 'react-bootstrap'
import api from '../api.js'
import { kategoriDari } from '../utils.js'
import Loading from '../components/Loading.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'

const enc = encodeURIComponent

export default function AdminCategories() {
  const [cats, setCats] = useState([])
  const [menu, setMenu] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)
  const [baru, setBaru] = useState('')
  const [ganti, setGanti] = useState(null) // { lama, nama }
  const [hapus, setHapus] = useState(null)
  const [busy, setBusy] = useState(false)

  // READ
  useEffect(() => {
    async function load() {
      try {
        const [c, m] = await Promise.all([api.get('categories?select=*&order=sort_order.asc'), api.get('menu?select=category')])
        setCats(c)
        setMenu(m)
      } catch (err) {
        setError('Gagal memuat kategori: ' + err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [tick])

  const jumlahMenu = nama => menu.filter(m => kategoriDari(m) === nama).length
  const reload = () => setTick(t => t + 1)

  // CREATE
  async function tambah(e) {
    e.preventDefault()
    const nama = baru.trim()
    if (!nama) return
    if (cats.some(c => c.name.toLowerCase() === nama.toLowerCase())) return setError('Kategori sudah ada')
    try {
      await api.post('categories', { name: nama, sort_order: Math.max(0, ...cats.map(c => c.sort_order)) + 1 })
      setBaru('')
      setError('')
      reload()
    } catch (err) {
      setError('Gagal menambah: ' + err.message)
    }
  }

  // UPDATE: ganti nama kategori + pindahkan semua menu di dalamnya
  async function simpanNama(e) {
    e.preventDefault()
    const nama = ganti.nama.trim()
    if (!nama || nama === ganti.lama) return setGanti(null)
    if (cats.some(c => c.name === nama)) return setError('Nama sudah dipakai')
    setBusy(true)
    try {
      await api.patch(`categories?name=eq.${enc(ganti.lama)}`, { name: nama })
      await api.patch(`menu?category=eq.${enc(ganti.lama)}`, { category: nama })
      setGanti(null)
      reload()
    } catch (err) {
      setError('Gagal mengganti nama: ' + err.message)
    } finally {
      setBusy(false)
    }
  }

  // UPDATE: tukar urutan dengan kategori di atas/bawahnya
  async function geser(idx, arah) {
    const a = cats[idx]
    const b = cats[idx + arah]
    if (!b) return
    try {
      await api.patch(`categories?name=eq.${enc(a.name)}`, { sort_order: b.sort_order })
      await api.patch(`categories?name=eq.${enc(b.name)}`, { sort_order: a.sort_order })
      reload()
    } catch (err) {
      setError(err.message)
    }
  }

  // DELETE (hanya kalau kategori kosong)
  async function konfirmasiHapus() {
    setBusy(true)
    try {
      await api.del(`categories?name=eq.${enc(hapus.name)}`)
      setHapus(null)
      reload()
    } catch (err) {
      setError('Gagal menghapus: ' + err.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Loading text="Memuat kategori..." />

  return (
    <section className="mt-3">
      <h1 className="h4">Kategori Menu</h1>
      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
      <Form onSubmit={tambah} className="mb-3">
        <InputGroup>
          <Form.Control placeholder="Nama kategori baru" value={baru} onChange={e => setBaru(e.target.value)} aria-label="Nama kategori baru" />
          <Button type="submit">Tambah</Button>
        </InputGroup>
      </Form>
      <div className="table-responsive">
        <Table className="align-middle">
          <thead><tr><th>Kategori</th><th>Menu</th><th className="text-end">Aksi</th></tr></thead>
          <tbody>
            {cats.map((c, idx) => (
              <tr key={c.name}>
                <td>{c.name}</td>
                <td>{jumlahMenu(c.name)}</td>
                <td className="text-end text-nowrap">
                  <Button size="sm" variant="outline-secondary" className="me-1" onClick={() => geser(idx, -1)} disabled={idx === 0} aria-label="Naikkan">↑</Button>
                  <Button size="sm" variant="outline-secondary" className="me-1" onClick={() => geser(idx, 1)} disabled={idx === cats.length - 1} aria-label="Turunkan">↓</Button>
                  <Button size="sm" variant="outline-primary" className="me-1" onClick={() => setGanti({ lama: c.name, nama: c.name })}>Ganti nama</Button>
                  <Button size="sm" variant="outline-danger" onClick={() => (jumlahMenu(c.name) ? setError(`Masih ada ${jumlahMenu(c.name)} menu di "${c.name}". Pindahkan dulu.`) : setHapus(c))}>Hapus</Button>
                </td>
              </tr>
            ))}
            {cats.length === 0 && <tr><td colSpan={3} className="text-center text-muted py-4">Belum ada kategori. Jalankan database/4-kategori-admin.sql di Supabase.</td></tr>}
          </tbody>
        </Table>
      </div>

      <Modal show={Boolean(ganti)} onHide={() => setGanti(null)} centered>
        <Form onSubmit={simpanNama}>
          <Modal.Header closeButton><Modal.Title className="fs-5">Ganti nama kategori</Modal.Title></Modal.Header>
          <Modal.Body>
            <Form.Control value={ganti?.nama || ''} onChange={e => setGanti({ ...ganti, nama: e.target.value })} aria-label="Nama baru" autoFocus />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setGanti(null)}>Batal</Button>
            <Button type="submit" disabled={busy}>Simpan</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal show={Boolean(hapus)} title="Hapus kategori?" busy={busy} onConfirm={konfirmasiHapus} onCancel={() => setHapus(null)}>
        Kategori <strong>{hapus?.name}</strong> akan dihapus.
      </ConfirmModal>
    </section>
  )
}
