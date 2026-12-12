import { Card, Badge, Button, Table, Alert } from 'react-bootstrap'
import { rupiah, STATUS_LABEL, STATUS_BG } from '../utils.js'
import StatusSteps from './StatusSteps.jsx'

// Kartu satu pesanan untuk pembeli.
// Props: order, dan tombol opsional: onCancel(code), onRemove(code), onSave(code)
export default function BuyerOrder({ order, onCancel, onRemove, onSave, onReorder }) {
  const selesai = ['selesai', 'batal'].includes(order.status)
  return (
    <Card className="mb-3">
      <Card.Body>
        <div className="text-muted small">Kode pesanan</div>
        <div className="code-plaque">{order.code}</div>
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span>{order.customer_name}</span>
          <Badge bg={STATUS_BG[order.status]}>{STATUS_LABEL[order.status]}</Badge>
        </div>
        <StatusSteps status={order.status} />
        <Table size="sm" className="mt-3 mb-2">
          <tbody>
            {order.items.map((i, n) => (
              <tr key={n}><td>{i.qty}× {i.name}</td><td className="text-end">{rupiah(i.qty * i.price)}</td></tr>
            ))}
            <tr className="fw-bold"><td>Total</td><td className="text-end">{rupiah(order.total)}</td></tr>
          </tbody>
        </Table>
        {order.status === 'siap' && <Alert variant="success" className="py-2">Pesananmu siap! Tunjukkan kode ini ke penjual.</Alert>}
        <div className="d-flex gap-2 flex-wrap">
          {order.status === 'baru' && onCancel && (
            <Button variant="outline-danger" size="sm" onClick={() => onCancel(order.code)}>Batalkan pesanan</Button>
          )}
          {selesai && onRemove && (
            <Button variant="outline-secondary" size="sm" onClick={() => onRemove(order.code)}>Hapus dari daftar</Button>
          )}
          {selesai && onReorder && <Button size="sm" onClick={() => onReorder(order)}>Pesan lagi</Button>}
          {onSave && <Button variant="outline-primary" size="sm" onClick={() => onSave(order.code)}>Simpan ke daftar saya</Button>}
        </div>
      </Card.Body>
    </Card>
  )
}
