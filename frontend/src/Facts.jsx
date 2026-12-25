// 과정 요약: 항목 이름과 값
export function Facts({ items }) {
  return (
    <dl className="facts">
      {items.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
    </dl>
  )
}
