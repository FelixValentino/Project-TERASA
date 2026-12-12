import { useEffect, useState } from 'react'
import { Toast, ToastContainer } from 'react-bootstrap'
import { onNotif } from '../notify.js'

// Toast notifikasi di dalam aplikasi (muncul di atas layar, hilang sendiri setelah 7 detik)
export default function NotifToasts() {
  const [daftar, setDaftar] = useState([])
  useEffect(() => onNotif(n => setDaftar(prev => [...prev, n].slice(-3))), [])
  const tutup = id => setDaftar(prev => prev.filter(n => n.id !== id))

  return (
    <ToastContainer position="top-center" className="p-3 position-fixed" style={{ zIndex: 2000 }}>
      {daftar.map(n => (
        <Toast key={n.id} onClose={() => tutup(n.id)} autohide delay={7000}>
          <Toast.Header><strong className="me-auto">{n.title}</strong></Toast.Header>
          <Toast.Body>{n.body}</Toast.Body>
        </Toast>
      ))}
    </ToastContainer>
  )
}
