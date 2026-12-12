import { Card, Button, Badge } from 'react-bootstrap'
import { rupiah } from '../utils.js'

// Kartu satu menu. Props: item (data menu), qty (jumlah di keranjang), onAdd, onRemove
export default function MenuCard({ item, qty, onAdd, onRemove }) {
  return (
    <Card className={'dish h-100' + (qty ? ' sel' : '') + (item.available ? '' : ' off')}>
      <Card.Body className="d-flex justify-content-between align-items-center gap-2">
        <div>
          <Card.Title as="h3" className="fs-6 mb-0">{item.name}</Card.Title>
          {item.description && <Card.Text className="text-muted small mb-0">{item.description}</Card.Text>}
          <div className="price">{rupiah(item.price)}</div>
        </div>

        {/* Conditional rendering: habis / stepper jumlah / tombol tambah */}
        {!item.available ? (
          <Badge bg="secondary">Habis</Badge>
        ) : qty > 0 ? (
          <div className="qty">
            <Button variant="outline-primary" size="sm" onClick={() => onRemove(item.id)} aria-label={`Kurangi ${item.name}`}>−</Button>
            <span>{qty}</span>
            <Button variant="outline-primary" size="sm" onClick={() => onAdd(item.id)} aria-label={`Tambah ${item.name}`}>+</Button>
          </div>
        ) : (
          <Button size="sm" onClick={() => onAdd(item.id)}>Tambah</Button>
        )}
      </Card.Body>
    </Card>
  )
}
