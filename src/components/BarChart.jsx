// Diagram batang sederhana tanpa library tambahan.
// Props: data [{label, value}], format (fungsi untuk tooltip), labelEvery (tampilkan label tiap n batang), title
export default function BarChart({ data, format = String, labelEvery = 1, title }) {
  const max = Math.max(1, ...data.map(d => d.value))
  return (
    <div className="chart" role="img" aria-label={title}>
      {data.map((d, i) => (
        <div key={d.label + i} className="chart-col" title={`${d.label}: ${format(d.value)}`}>
          <div className="chart-track">
            <div className="chart-fill" style={{ height: `${(d.value / max) * 100}%` }} />
          </div>
          <span className="chart-label">{i % labelEvery === 0 ? d.label : ''}</span>
        </div>
      ))}
    </div>
  )
}
