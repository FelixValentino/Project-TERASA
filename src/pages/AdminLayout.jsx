import { Navigate, Outlet } from 'react-router-dom'
import { Container } from 'react-bootstrap'
import AppNavbar from '../components/AppNavbar.jsx'
import { getSession } from '../api.js'
import AdminNotifier from '../components/AdminNotifier.jsx'

// Penjaga halaman admin: belum login -> diarahkan ke halaman login
export default function AdminLayout() {
  if (!getSession()) return <Navigate to="/admin/login" replace />
  return (
    <>
      <AppNavbar admin />
      <AdminNotifier />
      <main><Container className="pb-5"><Outlet /></Container></main>
    </>
  )
}
