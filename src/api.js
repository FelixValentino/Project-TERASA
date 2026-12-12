// Semua komunikasi ke database lewat REST API Supabase (PostgREST) memakai fetch + async/await.
const BASE = import.meta.env.VITE_SUPABASE_URL || 'https://qrbsyqgvhijmnpiblxuy.supabase.co'
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_smlDUk60jQCRgLqyOoD-Uw_ZZGGPss9' // anon key memang publik
const SK = 'terasa_session'

export const getSession = () => {
  try { return JSON.parse(localStorage.getItem(SK)) } catch { return null }
}
const saveSession = d =>
  localStorage.setItem(SK, JSON.stringify({ token: d.access_token, refresh: d.refresh_token, exp: Date.now() + d.expires_in * 1000 }))

async function authCall(path, body) {
  const res = await fetch(`${BASE}/auth/v1/${path}`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error_description || data.msg || 'Login gagal')
  return data
}

export async function login(email, password) {
  saveSession(await authCall('token?grant_type=password', { email, password }))
}
export const logout = () => localStorage.removeItem(SK)

// Ambil token admin (diperbarui otomatis kalau hampir kedaluwarsa). Pembeli tidak punya token.
async function getToken() {
  const s = getSession()
  if (!s) return null
  if (Date.now() > s.exp - 60000) {
    try { saveSession(await authCall('token?grant_type=refresh_token', { refresh_token: s.refresh })) }
    catch { logout(); return null }
  }
  return getSession()?.token ?? null
}

async function request(path, { method = 'GET', body } = {}) {
  const token = await getToken()
  const headers = { apikey: KEY, 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${BASE}/rest/v1/${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  if (!res.ok) {
    let msg = `Error ${res.status}`
    try { msg = (await res.json()).message || msg } catch { /* abaikan */ }
    const err = new Error(msg)
    err.status = res.status
    throw err
  }
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

// GET = Read, POST = Create, PATCH = Update, DELETE = Delete
const api = {
  get: path => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  del: path => request(path, { method: 'DELETE' }),
  rpc: (fn, args) => request(`rpc/${fn}`, { method: 'POST', body: args }),
}
export default api

// ---- Gambar menu (Supabase Storage lewat REST API) ----
const BUCKET = 'menu-images'

// Upload gambar (Blob) dan kembalikan alamat publiknya. Hanya admin yang boleh.
export async function uploadImage(blob) {
  const token = await getToken()
  if (!token) throw new Error('Sesi admin berakhir, silakan login ulang')
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
  const res = await fetch(`${BASE}/storage/v1/object/${BUCKET}/${path}`, {
    method: 'POST',
    headers: { apikey: KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'image/jpeg' },
    body: blob,
  })
  if (!res.ok) {
    let msg = `Upload gagal (${res.status})`
    try { msg = (await res.json()).message || msg } catch { /* abaikan */ }
    throw new Error(msg)
  }
  return `${BASE}/storage/v1/object/public/${BUCKET}/${path}`
}

// Hapus file gambar lama (dicoba saja; kalau gagal tidak masalah)
export async function deleteImage(url) {
  const marker = `/object/public/${BUCKET}/`
  const i = url ? url.indexOf(marker) : -1
  if (i < 0) return
  const token = await getToken()
  if (!token) return
  try {
    await fetch(`${BASE}/storage/v1/object/${BUCKET}/${url.slice(i + marker.length)}`, {
      method: 'DELETE',
      headers: { apikey: KEY, Authorization: `Bearer ${token}` },
    })
  } catch { /* abaikan */ }
}
