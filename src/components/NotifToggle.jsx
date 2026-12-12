import { useState } from 'react'
import { Button } from 'react-bootstrap'
import { notifStatus, mintaIzin } from '../notify.js'

// Tombol minta izin notifikasi (hanya tampil kalau belum diputuskan dan didukung browser)
export default function NotifToggle() {
  const [izin, setIzin] = useState(notifStatus())
  if (izin !== 'default') return null
  return (
    <Button variant="outline-light" size="sm" className="ms-sm-2 mt-2 mt-sm-0" onClick={async () => setIzin(await mintaIzin())}>
      Aktifkan notifikasi
    </Button>
  )
}
