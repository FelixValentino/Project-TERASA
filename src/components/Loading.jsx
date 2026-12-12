import Spinner from 'react-bootstrap/Spinner'

// Loading State: ditampilkan selama data dari database belum selesai diambil
export default function Loading({ text = 'Memuat...' }) {
  return (
    <div className="text-center text-muted py-5" role="status">
      <Spinner animation="border" size="sm" className="me-2" />
      {text}
    </div>
  )
}
