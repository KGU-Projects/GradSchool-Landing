import { Link } from 'react-router-dom'
import { Reveal } from './Reveal.jsx'
import { useSite } from './SiteContext.jsx'

// 메뉴별 하위 페이지 공통 틀: 사진 머리글 + 페이지 안 세부 메뉴
export function SubPage({ path, image, lead, children }) {
  const { nav } = useSite()
  const menu = nav.find((n) => n.to === path)
  return (
    <>
      <div className="banner" style={{ backgroundImage: `url(${image})` }}>
        <div className="inner">
          <h1 className="hero__in">{menu.label}</h1>
          <p className="hero__in" style={{ '--d': '150ms' }}>{lead}</p>
        </div>
      </div>
      <nav className="localNav" aria-label={`${menu.label} 세부 메뉴`}>
        <div className="inner">
          {menu.children.map((c) => <Link key={c.to} to={c.to}>{c.label}</Link>)}
        </div>
      </nav>
      {children}
    </>
  )
}

export function Section({ id, title, tone = '', children }) {
  return (
    <section className={`sec ${tone}`} id={id}>
      <div className="inner">
        <Reveal><h2 className="secTitle">{title}</h2></Reveal>
        {children}
      </div>
    </section>
  )
}
