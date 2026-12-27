import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api.js'
import { useSite } from '../SiteContext.jsx'
import { Faq, Gallery } from '../communityParts.jsx'
import { CATEGORIES, findCategory, fmtDate, isAdminNow } from './boardUtil.js'

export default function Board() {
  const [params, setParams] = useSearchParams()
  const { faq } = useSite()
  const current = findCategory(params.get('category')) ?? CATEGORIES[0]
  const category = current.key
  const isGallery = category === 'GALLERY'
  const q = params.get('q') || ''
  const page = Number(params.get('page') || 0)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [input, setInput] = useState(q)

  useEffect(() => {
    const qs = new URLSearchParams({ category, page, size: isGallery ? 12 : 10 })
    if (q) qs.set('q', q)
    let stale = false
    setError('')
    setData(null)
    api(`/posts?${qs}`).then((d) => { if (!stale) setData(d) }).catch((e) => { if (!stale) setError(e.message) })
    return () => { stale = true }
  }, [category, isGallery, q, page])
  useEffect(() => { setInput(q) }, [q, category])

  const go = (next) => {
    const p = new URLSearchParams(params)
    Object.entries(next).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)))
    setParams(p)
  }

  return (
    <div className="inner page">
      <h1 className="pageTitle">{current.label}</h1>
      <p className="pageLead">{current.lead}</p>
      <div className="tabs">
        {CATEGORIES.map(({ key, label }) => (
          <button key={key} className={key === category ? 'on' : ''} aria-pressed={key === category} onClick={() => setParams({ category: key })}>{label}</button>
        ))}
      </div>
      {category === 'QNA' && (
        <section className="boardFaq">
          <h2>자주 묻는 질문</h2>
          <Faq items={faq} />
        </section>
      )}
      <form className="searchbar" onSubmit={(e) => { e.preventDefault(); go({ q: input.trim(), page: '' }) }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="제목/내용 검색" aria-label="검색어" />
        <button className="btn btn--dark">검색</button>
        {(!current.adminOnly || isAdminNow()) && <Link to={`/board/write?category=${category}`} className="btn btn--primary">글쓰기</Link>}
      </form>
      {error && <p className="err">{error}</p>}
      {isGallery ? <Gallery posts={data?.content ?? []} /> : <ul className="blist">
        {data?.content.map((p) => (
          <li key={p.id} className={p.pinned ? 'pinned' : ''}>
            <Link to={`/board/${p.id}`}>
              <span className="blist__cat">{p.pinned ? '고정' : current.label}</span>
              <span className="blist__title">{p.secret && <i className="lock">비밀글</i>}{p.title}{p.attachmentCount > 0 && <i className="blist__file">첨부</i>}{p.commentCount > 0 && <em>[{p.commentCount}]</em>}</span>
              <span className="blist__meta">{p.author} · {fmtDate(p.createdAt)} · 조회 {p.viewCount}</span>
            </Link>
          </li>
        ))}
      </ul>}
      {data && !data.content.length && <p className="empty">{q ? '검색 결과가 없습니다. 다른 검색어로 찾아보세요.' : '아직 등록된 글이 없습니다.'}</p>}
      {data && data.totalPages > 1 && (
        <div className="pager">
          {Array.from({ length: data.totalPages }, (_, i) => (
            <button key={i} className={i === data.number ? 'on' : ''} onClick={() => go({ page: i || '' })}>{i + 1}</button>
          ))}
        </div>
      )}
    </div>
  )
}
