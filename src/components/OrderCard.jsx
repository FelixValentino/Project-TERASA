import { Card, Badge, Button } from 'react-bootstrap'
import { rupiah, jam, STATUS_LABEL, STATUS_BG, NEXT_STATUS } from '../utils.js'

// Kartu satu pesanan di dashboard admin. Props: order, onNext(order, statusBaru)
export default function OrderCard({ order, onNext }) {
  const next = NEXT_STATUS[order.status]
  return (
    <Card className="mb-2">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start">
          <h3 className="fs-6 mb-1">{order.code} · {order.customer_name}</h3>
          <Badge bg={STATUS_BG[order.status]}>{STATUS_LABEL[order.status]}</Badge>
        </div>
        {order.items.map((i, n) => (
          <div key={n} className="d-flex justify-content-between text-muted small">
            <span>{i.qty}× {i.name}</span><span>{rupiah(i.qty * i.price)}</span>
          </div>
        ))}
        <div className="d-flex justify-content-between align-items-center mt-2">
          <small className="text-muted">{jam(order.created_at)}</small>
          <strong>{rupiah(order.total)}</strong>
        </div>
        {next && <Button size="sm" className="mt-2" onClick={() => onNext(order, next[0])}>{next[1]}</Button>}
      </Card.Body>
    </Card>
  )
}
