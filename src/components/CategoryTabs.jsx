import { Nav } from 'react-bootstrap'

// Tab kategori menu. Props: tabs (daftar nama), active, counts (jumlah item di keranjang per kategori), onSelect
export default function CategoryTabs({ tabs, active, counts, onSelect }) {
  return (
    <Nav variant="pills" className="cat-tabs" as="nav" aria-label="Kategori menu">
      {tabs.map(nama => (
        <Nav.Link key={nama} active={nama === active} onClick={() => onSelect(nama)} as="button">
          {nama}{counts[nama] ? ` (${counts[nama]})` : ''}
        </Nav.Link>
      ))}
    </Nav>
  )
}
