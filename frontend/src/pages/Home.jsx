import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { useSite } from '../SiteContext.jsx'
import { SHOW_MEMBERS } from '../content.js'
import { Photo } from '../Photo.jsx'
import { Reveal } from '../Reveal.jsx'
import { Facts } from '../Facts.jsx'
import { useHeroMotion, useMagnetic } from '../motion.js'
import { Faq, Gallery } from '../communityParts.jsx'
import { SystemParts } from '../SystemParts.jsx'
import { dot, nextRound, roundStatus } from '../rounds.js'
import { fmtDate } from './boardUtil.js'

function Hero() {
  const { hero, site } = useSite()
  const ref = useRef(null)
  const titleKey = hero.title.join('|')
  useHeroMotion(ref, titleKey)
  return (
    <section className="hero" ref={ref}>
      <div className="hero__bg" aria-hidden="true">
        <span className="grid" />
        <span className="grid grid--lit" />
        <span className="orbPos"><span className="orb" /></span>
        <span className="hero__spot" />
      </div>
      <div className="inner hero__body">
        <p className="hero__org hero__in">{site.school} {site.graduate}</p>
        <h1 key={titleKey}>{hero.title.map((t) => <span key={t}>{t}</span>)}</h1>
        <p className="hero__sub hero__in" style={{ '--d': '500ms' }}>{hero.sub}</p>
        <p className="btns hero__in" style={{ '--d': '650ms' }}>
          <Link to="/admission" className="btn btn--point btn--mag">입학안내</Link>
          <Link to="/training" className="btn btn--ghost">훈련과정 보기</Link>
        </p>
        <span className="scrollHint" aria-hidden="true" />
      </div>
    </section>
  )
}

// 히어로 바로 아래 입학 바로가기: 카드마다 지금 필요한 정보(자격, 다음 전형, 서류)를 바로 보여 준다
function Quick() {
  const { admission: a } = useSite()
  const round = nextRound(a.rounds)
  const items = [
    { to: '/admission/apply', title: '지원자격', value: a.quickTarget, text: [a.quickTargetNote, a.recruit && `${a.recruit} 모집`].filter(Boolean).join(', ') },
    { to: '/admission/schedule', title: '전형일정', value: round ? `${round.name} ${roundStatus(round)}` : '다음 일정 준비 중', text: round ? `원서접수 ${dot(round.start)} ~ ${dot(round.end.slice(5))}` : '일정이 정해지면 새소식에서 안내합니다.' },
    { to: '/admission/documents', title: '제출서류', value: `${a.documents[0]} 외 ${a.documents.length - 1}종`, text: a.documentsNote },
  ]
  return (
    <nav className="quick" aria-label="입학 바로가기">
      <ul className="inner quick__list">
        {items.map((q, i) => (
          <Reveal as="li" key={q.to + q.title} delay={i * 100}>
            <Link to={q.to}>
              <h2>{q.title}</h2>
              <strong>{q.value}</strong>
              <p>{q.text}</p>
              <svg className="quick__go" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
          </Reveal>
        ))}
      </ul>
    </nav>
  )
}

function Greeting() {
  const { greeting } = useSite().center
  return (
    <section className="sec">
      <div className="inner split">
        <Reveal className="prose">
          <h2 className="secTitle">일과 학업을 함께, 기업과 대학이 함께</h2>
          {greeting.paragraphs.map((p) => <p key={p}>{p}</p>)}
          <Link to="/about" className="more">공동훈련센터 소개</Link>
        </Reveal>
        <Reveal delay={150}><img className="photo" src="/images/greeting.webp" alt="수원대학교 고운첨단과학기술연구원 건물" loading="lazy" /></Reveal>
      </div>
    </section>
  )
}

function System() {
  const { dual } = useSite()
  return (
    <section className="sec sec--pale">
      <div className="inner">
        <Reveal>
          <h2 className="secTitle">현장에서 훈련하고 대학에서 배웁니다</h2>
          <p className="lead">{dual.system.text}</p>
        </Reveal>
        <SystemParts />
        <Link to="/work-learning" className="more">일학습병행 소개</Link>
      </div>
    </section>
  )
}

function Degree() {
  const { degree } = useSite().training
  return (
    <section className="sec sec--navy">
      <div className="inner degree">
        <Reveal>
          <h2 className="secTitle">{degree.name}</h2>
          <p className="lead">{degree.text}</p>
          <Link to="/training" className="more">훈련과정 자세히 보기</Link>
        </Reveal>
        <Reveal delay={120}><Facts items={degree.facts} /></Reveal>
      </div>
    </section>
  )
}

function Community() {
  const [news, setNews] = useState([])
  const [photos, setPhotos] = useState([])
  const { faq } = useSite()
  useEffect(() => {
    api('/posts?category=NOTICE&size=4').then((d) => setNews(d.content)).catch(() => {})
    api('/posts?category=GALLERY&size=4').then((d) => setPhotos(d.content)).catch(() => {})
  }, [])
  return (
    <section className="sec">
      <div className="inner">
        <div className="duo">
          <Reveal>
            <h2 className="duo__title">새소식</h2>
            {news.length > 0 ? (
              <ul className="news">
                {news.map((p) => {
                  const d = fmtDate(p.createdAt)
                  return (
                    <li key={p.id}><Link to={`/board/${p.id}`}>
                      <time className="news__date" dateTime={d}><b>{d.slice(8, 10)}</b>{d.slice(0, 7).replace('-', '.')}</time>
                      <span>{p.title}</span>
                    </Link></li>
                  )
                })}
              </ul>
            ) : <p className="duo__empty">신입생 모집, 전형일정 변경, 개강과 훈련 관련 공지를 이곳에서 안내합니다.</p>}
            <Link to="/board?category=NOTICE" className="more">새소식 모두 보기</Link>
          </Reveal>
          <Reveal delay={150}>
            <h2 className="duo__title">자주 묻는 질문</h2>
            <Faq items={faq} />
            <Link to="/board?category=QNA" className="more">Q&amp;A에서 질문하기</Link>
          </Reveal>
        </div>
        {photos.length > 0 && (
          <div className="homeGallery">
            <h2 className="duo__title">갤러리</h2>
            <Gallery posts={photos} />
            <Link to="/board?category=GALLERY" className="more">갤러리 모두 보기</Link>
          </div>
        )}
      </div>
    </section>
  )
}

function Faculty() {
  const { members } = useSite()
  const profs = members.filter((m) => m.role === 'PROFESSOR')
  if (!profs.length) return null
  return (
    <section className="sec sec--pale">
      <div className="inner">
        <Reveal><h2 className="secTitle">교수진</h2></Reveal>
        <div className="faculty">
          {profs.slice(0, 4).map((f, i) => (
            <Reveal key={f.id} delay={i * 100} className="person">
              <Photo m={f} />
              <h3>{f.name} <small>{f.title}</small></h3>
              <p>{f.field}</p>
            </Reveal>
          ))}
        </div>
        <Link to="/members" className="more">구성원 모두 보기</Link>
      </div>
    </section>
  )
}

function Apply() {
  const { admission } = useSite()
  const round = nextRound(admission.rounds)
  return (
    <section className="apply">
      <div className="inner apply__row">
        <Reveal>
          <h2>{round ? `${round.name} 원서접수 ${roundStatus(round)}` : '다음 모집 일정을 준비하고 있습니다'}</h2>
          <p>{round ? `${dot(round.start)} ~ ${dot(round.end)}` : '일정이 정해지면 새소식에서 안내합니다.'}</p>
          <p className="apply__note">{admission.scheduleNote}</p>
        </Reveal>
        <Link to="/admission" className="btn btn--primary btn--mag">지원 방법 확인하기</Link>
      </div>
    </section>
  )
}

export default function Home() {
  useMagnetic()
  return (
    <>
      <Hero />
      <Quick />
      <Greeting />
      <System />
      <Degree />
      <Community />
      {SHOW_MEMBERS && <Faculty />}
      <Apply />
    </>
  )
}
