import { Modal, Button } from 'react-bootstrap'

// Modal Konfirmasi Hapus (dipakai sebelum HTTP DELETE)
export default function ConfirmModal({ show, title, children, confirmText = 'Hapus', busy = false, onConfirm, onCancel }) {
  return (
    <Modal show={show} onHide={onCancel} centered>
      <Modal.Header closeButton>
        <Modal.Title className="fs-5">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{children}</Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onCancel} disabled={busy}>Batal</Button>
        <Button variant="danger" onClick={onConfirm} disabled={busy}>{busy ? 'Memproses...' : confirmText}</Button>
      </Modal.Footer>
    </Modal>
  )
}
