// Pusat notifikasi: suara + getar + toast di dalam aplikasi + notifikasi sistem (kalau diizinkan)
const listeners = new Set()
export const onNotif = cb => { listeners.add(cb); return () => listeners.delete(cb) }

// Browser baru mengizinkan suara setelah pengguna menyentuh halaman sekali
let ctx
document.addEventListener('click', () => {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
    ctx.resume()
  } catch { /* abaikan */ }
})

export function bunyi() {
  if (!ctx) return
  ;[880, 1175].forEach((freq, i) => {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.value = freq
    o.connect(g)
    g.connect(ctx.destination)
    const t = ctx.currentTime + i * 0.18
    g.gain.setValueAtTime(0.2, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3)
    o.start(t)
    o.stop(t + 0.3)
  })
}

export const notifSupported = () => typeof Notification !== 'undefined'
export const notifStatus = () => (notifSupported() ? Notification.permission : 'unsupported')
export const mintaIzin = () => (notifSupported() ? Notification.requestPermission() : Promise.resolve('unsupported'))

// Kirim notifikasi. url = halaman yang dibuka saat notifikasi sistem diketuk.
export async function kirimNotif({ title, body, url = '/', tag }) {
  listeners.forEach(cb => cb({ title, body, id: Date.now() + Math.random() })) // toast di dalam aplikasi
  bunyi()
  navigator.vibrate?.([200, 100, 200])
  // Notifikasi sistem hanya kalau halaman sedang tidak dilihat (supaya tidak dobel dengan toast)
  if (notifStatus() === 'granted' && (document.hidden || !document.hasFocus())) {
    const opsi = { body, icon: '/icon-192.png', badge: '/icon-192.png', tag, renotify: true, data: { url } }
    try {
      const reg = await navigator.serviceWorker?.getRegistration()
      if (reg) reg.showNotification(title, opsi)
      else new Notification(title, opsi)
    } catch { /* abaikan */ }
  }
}
