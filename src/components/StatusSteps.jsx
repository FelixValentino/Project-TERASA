import { Alert } from 'react-bootstrap'
import { STATUS_LABEL } from '../utils.js'

const URUTAN = ['baru', 'diproses', 'siap', 'selesai']

// Progres pesanan 4 langkah. Props: status
export default function StatusSteps({ status }) {
  if (status === 'batal') return <Alert variant="danger" className="mb-0">Pesanan ini dibatalkan.</Alert>
  const aktif = URUTAN.indexOf(status)
  return (
    <ol className="steps">
      {URUTAN.map((s, n) => (
        <li key={s} className={n <= aktif ? 'done' : ''}><i />{STATUS_LABEL[s]}</li>
      ))}
    </ol>
  )
}
