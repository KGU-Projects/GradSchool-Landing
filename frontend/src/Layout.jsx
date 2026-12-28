import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useSite } from './SiteContext.jsx'
import PageEditor from './admin/PageEditor.jsx'

function Header({ solidAlways }) {
  const { site, nav } = useSite()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [mega, setMega] = useState(false) // 넓은 화면에서 모든 하위 메뉴를 펼친 상태
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const solid = scrolled || solidAlways || open || mega
  // 이동 후에는 모바일 메뉴와, 포커스로 열려 있던 드롭다운을 닫는다.
  const close = (e) => { setOpen(false); setMega(false); e.currentTarget.blur() }
  return (
    <header className={`head ${solid ? 'is-solid' : ''} ${open ? 'is-open' : ''} ${mega ? 'is-mega' : ''}`}>
      <div className="inner head__row">
        <Link to="/" className="logo" onClick={close}>
          <img src={solid ? '/images/logo-color.png' : '/images/logo-yellow.png'} alt={site.school} width="184" height="78" />
          <span>{site.name}</span>
        </Link>
        <nav className="gnb" id="gnb" aria-label="주 메뉴"
          onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)}
          onFocus={() => setMega(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMega(false) }}
          onKeyDown={(e) => { if (e.key === 'Escape') setMega(false) }}>
          <ul>
            {nav.map((n) => (
              <li key={n.to}>
                <Link to={n.to} onClick={close} aria-current={location.pathname.startsWith(n.to) ? 'page' : undefined}>{n.label}</Link>
                {n.children && (
                  <ul className="gnb__sub">
                    {n.children.map((c) => <li key={c.to}><Link to={c.to} onClick={close}>{c.label}</Link></li>)}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <button className="burger" aria-label={open ? '메뉴 닫기' : '메뉴 열기'} aria-expanded={open} aria-controls="gnb" onClick={() => setOpen((v) => !v)}><i /><i /></button>
      </div>
    </header>
  )
}

function Footer() {
  const { site } = useSite()
  return (
    <footer className="foot">
      <div className="inner foot__row">
        <div>
          <img src="/images/logo-yellow.png" alt="" width="184" height="78" />
          <strong>{site.school} {site.graduate} {site.name}</strong>
          <p>{site.address}</p>
        </div>
        <div>
          <p>대학원 교학과 {site.tel}</p>
          <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
          <p><a href="https://www.suwon.ac.kr" target="_blank" rel="noreferrer">수원대학교 홈페이지</a></p>
        </div>
      </div>
      <div className="inner copy">
        <span>© {new Date().getFullYear()} The University of Suwon. All rights reserved.</span>
        <Link to="/admin">관리자 로그인</Link>
      </div>
    </footer>
  )
}

export default function Layout() {
  const { pathname, hash, key } = useLocation()
  // 해시 링크 이동 및 페이지 전환 시 스크롤 처리 (예전 /about#location 주소는 SectionPage 가 /about/location 으로 옮긴다)
  useEffect(() => {
    const el = hash && document.getElementById(hash.slice(1))
    if (el) el.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash, key])
  return (
    <>
      <Header solidAlways={pathname !== '/'} />
      <main className={pathname === '/' ? '' : 'subpage'}><Outlet /></main>
      <Footer />
      <PageEditor key={pathname} />
    </>
  )
}
