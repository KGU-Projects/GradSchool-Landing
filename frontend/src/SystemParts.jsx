import { Reveal } from './Reveal.jsx'
import { useSite } from './SiteContext.jsx'

// 기업 훈련과 대학 훈련이 프로젝트에서 만나는 운영 구조
export function SystemParts() {
  const { parts } = useSite().dual.system
  return (
    <ul className="parts">
      {parts.map((p, i) => (
        <Reveal as="li" key={p.abbr} delay={i * 120}>
          <span className="parts__place">{p.place}</span>
          <h3>{p.name} <small>{p.abbr}</small></h3>
          <p>{p.text}</p>
        </Reveal>
      ))}
    </ul>
  )
}
