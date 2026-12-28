import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { useSite } from './SiteContext.jsx'

// 메뉴별 하위 페이지 공통 틀: 사진 머리글, 위치 표시, 왼쪽 하위 메뉴, 본문.
// active 는 지금 보고 있는 하위 메뉴의 경로(nav children 의 to)다.
export function SubPage({ path, image, lead, active, children }) {
  const { nav } = useSite()
  const menu = nav.find((n) => n.to === path)
  const current = menu.children.find((c) => c.to === active) ?? menu.children[0]
  return (
    <>
      <div className="banner" style={{ backgroundImage: `url(${image})` }}>
        <div className="inner">
          <p className="banner__title hero__in">{menu.label}</p>
          <p className="hero__in" style={{ '--d': '150ms' }}>{lead}</p>
        </div>
      </div>
      <nav className="crumbs" aria-label="현재 위치">
        <ol className="inner">
          <li><Link to="/" aria-label="홈"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg></Link></li>
          <li><Link to={menu.children[0].to}>{menu.label}</Link></li>
          <li aria-current="page">{current.label}</li>
        </ol>
      </nav>
      <div className="inner subBody">
        <aside className="side">
          <p className="side__title">{menu.label}</p>
          <ul>
            {menu.children.map((c) => (
              <li key={c.to}><Link to={c.to} aria-current={c.to === current.to ? 'page' : undefined}>{c.label}</Link></li>
            ))}
          </ul>
        </aside>
        <article className="subMain" key={current.to}>
          <h1 className="subMain__title">{current.label}</h1>
          {children}
        </article>
      </div>
    </>
  )
}

// /about/:section 처럼 하위 메뉴마다 주소가 있는 페이지. sections 는 { 하위키: () => 본문 }.
// 하위키가 없거나 틀리면 첫 하위 메뉴로 보내고, 예전 주소(/about#location)는 /about/location 으로 옮긴다.
export function SectionPage({ path, image, lead, sections }) {
  const { section } = useParams()
  const { hash } = useLocation()
  const keys = Object.keys(sections)
  if (!keys.includes(section)) {
    const fromHash = hash.slice(1)
    return <Navigate replace to={`${path}/${keys.includes(fromHash) ? fromHash : keys[0]}`} />
  }
  return (
    <SubPage path={path} image={image} lead={lead} active={`${path}/${section}`}>
      {sections[section]()}
    </SubPage>
  )
}

// 본문 안의 작은 제목 묶음
export function Block({ title, children }) {
  return (
    <section className="block">
      {title && <h2 className="block__title">{title}</h2>}
      {children}
    </section>
  )
}

// 왼쪽 칸이 남색인 정보 표: [{ label, value }]
export function InfoTable({ rows }) {
  return (
    <dl className="rows">
      {rows.map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}
    </dl>
  )
}
