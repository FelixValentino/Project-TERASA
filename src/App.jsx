import { Routes, Route, Navigate } from 'react-router-dom'
import PublicLayout from './pages/PublicLayout.jsx'
import AdminLayout from './pages/AdminLayout.jsx'
import Home from './pages/Home.jsx'
import OrderStatus from './pages/OrderStatus.jsx'
import Login from './pages/Login.jsx'
import AdminOrders from './pages/AdminOrders.jsx'
import AdminMenu from './pages/AdminMenu.jsx'
import MenuFormPage from './pages/MenuFormPage.jsx'
import AdminCategories from './pages/AdminCategories.jsx'
import Riwayat from './pages/Riwayat.jsx'
import AdminStats from './pages/AdminStats.jsx'
import NotifToasts from './components/NotifToasts.jsx'

// Navigasi multi-halaman dengan React Router
export default function App() {
  return (
    <>
    <NotifToasts />
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/pesanan" element={<OrderStatus />} />
        <Route path="/pesanan/:code" element={<OrderStatus />} />
        <Route path="/riwayat" element={<Riwayat />} />
      </Route>
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminOrders />} />
        <Route path="menu" element={<AdminMenu />} />
        <Route path="menu/baru" element={<MenuFormPage />} />
        <Route path="menu/:id/edit" element={<MenuFormPage />} />
        <Route path="kategori" element={<AdminCategories />} />
        <Route path="statistik" element={<AdminStats />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  )
}
