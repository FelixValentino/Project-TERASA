import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Navbar, Nav, Container, Button } from 'react-bootstrap'
import { logout } from '../api.js'
import NotifToggle from './NotifToggle.jsx'

const PUBLIC_LINKS = [['/', 'Menu', true], ['/pesanan', 'Pesanan Saya', false], ['/riwayat', 'Riwayat', false]]
const ADMIN_LINKS = [['/admin', 'Pesanan Masuk', true], ['/admin/menu', 'Menu', false], ['/admin/kategori', 'Kategori', false], ['/admin/statistik', 'Statistik', false]]

export default function AppNavbar({ admin = false }) {
  const navigate = useNavigate()
  const [installPrompt, setInstallPrompt] = useState(null)
  const links = admin ? ADMIN_LINKS : PUBLIC_LINKS

  // Tombol "Pasang di HP" (PWA)
  useEffect(() => {
    const handler = e => { e.preventDefault(); setInstallPrompt(e) }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const keluar = () => { logout(); navigate('/admin/login') }

  return (
    <header>
      <Navbar expand="sm" variant="dark" className="terasa-nav">
        <Container>
          <Navbar.Brand as={Link} to={admin ? '/admin' : '/'}><span className="plaque">t.e.rasa</span></Navbar.Brand>
          <Navbar.Toggle aria-controls="nav" />
          <Navbar.Collapse id="nav">
            <Nav className="me-auto">
              {links.map(([to, label, end]) => (
                <Nav.Link key={to} as={NavLink} to={to} end={end}>{label}</Nav.Link>
              ))}
            </Nav>
            {admin && <Button variant="outline-light" size="sm" onClick={keluar}>Keluar</Button>}
            {!admin && installPrompt && <Button variant="warning" size="sm" onClick={() => installPrompt.prompt()}>Pasang di HP</Button>}
            <NotifToggle />
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  )
}
