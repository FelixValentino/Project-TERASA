import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { Form, Button, Alert, Card } from 'react-bootstrap'
import api, { uploadImage, deleteImage } from '../api.js'
import { compressImage } from '../utils.js'
import Loading from '../components/Loading.jsx'

// Satu halaman untuk dua mode: Tambah menu (/admin/menu/baru) dan Edit menu (/admin/menu/:id/edit)
export default function MenuFormPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', price: '', description: '', category: '', available: true })
  const [cats, setCats] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [file, setFile] = useState(null) // gambar baru yang dipilih (opsional)
  const [preview, setPreview] = useState('')
  const [gambarLama, setGambarLama] = useState('') // gambar yang sudah tersimpan (mode edit)
  const [hapusGambar, setHapusGambar] = useState(false)
  const [inputKey, setInputKey] = useState(0) // untuk mengosongkan input file

  // Ambil kategori; kalau mode edit, ambil data menu berdasarkan ID lalu isi form
  useEffect(() => {
    async function load() {
      try {
        const kategori = (await api.get('categories?select=name&order=sort_order.asc').catch(() => [])).map(c => c.name)
        setCats(kategori)
        if (editing) {
          const rows = await api.get(`menu?id=eq.${id}&select=*`)
          if (!rows[0]) throw new Error('Menu tidak ditemukan')
          const m = rows[0]
          setForm({ name: m.name, price: String(m.price), description: m.description || '', category: m.category || 'Lainnya', available: m.available })
          setGambarLama(m.image_url || '')
        } else {
          setForm(f => ({ ...f, category: kategori[0] || 'Lainnya' }))
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, editing])

  const handleChange = e => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const pilihGambar = e => {
    const f = e.target.files[0]
    if (!f) return
    if (!f.type.startsWith('image/')) { setError('File harus berupa gambar'); setInputKey(k => k + 1); return }
    setError('')
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setHapusGambar(false)
  }
  const hapusPilihan = () => {
    setFile(null)
    setPreview('')
    setInputKey(k => k + 1)
    if (gambarLama) setHapusGambar(true)
  }
  const tampilGambar = preview || (hapusGambar ? '' : gambarLama)

  // CREATE (POST) atau UPDATE (PATCH). Gambar opsional: kalau ada, diupload dulu ke Storage.
  const handleSubmit = async e => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      let image_url // undefined = tidak diubah
      if (file) image_url = await uploadImage(await compressImage(file))
      else if (hapusGambar) image_url = null

      const body = {
        name: form.name.trim(),
        price: parseInt(form.price, 10),
        description: form.description.trim(),
        category: form.category,
        available: form.available,
        ...(image_url !== undefined && { image_url }),
      }
      if (editing) {
        await api.patch(`menu?id=eq.${id}`, body)
        if (image_url !== undefined) deleteImage(gambarLama) // buang file lama
      } else {
        await api.post('menu', body)
      }
      navigate('/admin/menu')
    } catch (err) {
      setError('Gagal menyimpan: ' + err.message)
      setSaving(false)
    }
  }

  if (loading) return <Loading text="Memuat data..." />

  return (
    <section className="mt-3" style={{ maxWidth: 560 }}>
      <h1 className="h4">{editing ? 'Edit Menu' : 'Tambah Menu'}</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card><Card.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="name">
            <Form.Label>Nama menu</Form.Label>
            <Form.Control name="name" value={form.name} onChange={handleChange} maxLength={50} required />
          </Form.Group>
          <Form.Group className="mb-3" controlId="price">
            <Form.Label>Harga (Rp)</Form.Label>
            <Form.Control type="number" min="0" name="price" value={form.price} onChange={handleChange} required />
          </Form.Group>
          <Form.Group className="mb-3" controlId="description">
            <Form.Label>Deskripsi (opsional)</Form.Label>
            <Form.Control name="description" value={form.description} onChange={handleChange} maxLength={80} />
          </Form.Group>
          <Form.Group className="mb-3" controlId="category">
            <Form.Label>Kategori</Form.Label>
            <Form.Select name="category" value={form.category} onChange={handleChange}>
              {[...new Set([...cats, form.category || 'Lainnya'])].map(c => <option key={c}>{c}</option>)}
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3" controlId="gambar">
            <Form.Label>Gambar menu <span className="text-muted">(opsional)</span></Form.Label>
            {tampilGambar && <div className="mb-2"><img src={tampilGambar} alt="Pratinjau gambar menu" className="img-preview" /></div>}
            <Form.Control key={inputKey} type="file" accept="image/*" onChange={pilihGambar} />
            {tampilGambar && <Button variant="link" size="sm" className="px-0" onClick={hapusPilihan}>Hapus gambar</Button>}
          </Form.Group>
          <Form.Check type="switch" id="available" name="available" label="Tersedia" checked={form.available} onChange={handleChange} className="mb-3" />
          <div className="d-flex gap-2">
            <Button type="submit" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</Button>
            <Button as={Link} to="/admin/menu" variant="outline-secondary">Batal</Button>
          </div>
        </Form>
      </Card.Body></Card>
    </section>
  )
}
