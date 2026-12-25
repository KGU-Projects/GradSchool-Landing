import { Link } from 'react-router-dom'
import { Reveal } from './Reveal.jsx'
import { fmtDate } from './pages/boardUtil.js'

export function Faq({ items }) {
  return (
    <div className="faq">
      {items.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
    </div>
  )
}

export function Gallery({ posts }) {
  return (
    <ul className="gallery">
      {posts.map((p, i) => (
        <Reveal as="li" key={p.id} delay={(i % 4) * 100}>
          <Link to={`/board/${p.id}`}>
            {p.thumbnailUrl && <img src={p.thumbnailUrl} alt="" loading="lazy" />}
            <strong>{p.title}</strong>
            <time>{fmtDate(p.createdAt)}</time>
          </Link>
        </Reveal>
      ))}
    </ul>
  )
}
