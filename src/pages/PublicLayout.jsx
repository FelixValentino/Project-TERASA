import { Outlet } from 'react-router-dom'
import { Container } from 'react-bootstrap'
import AppNavbar from '../components/AppNavbar.jsx'
import CustomerNotifier from '../components/CustomerNotifier.jsx'

export default function PublicLayout() {
  return (
    <>
      <AppNavbar />
      <CustomerNotifier />
      <main>
        <Container className="pb-5"><Outlet /></Container>
      </main>
      <footer className="text-center text-muted small pb-4">Terasa · pesan dulu, ambil tanpa antre</footer>
    </>
  )
}
