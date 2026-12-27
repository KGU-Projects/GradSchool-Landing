import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { CATEGORIES, catLabel, fmtDate } from '../pages/boardUtil.js'

// 지난 자유게시판 글은 메뉴에 없어서 여기서만 찾아 지울 수 있다.
const FILTERS = [['', '전체'], ...CATEGORIES.map((c) => [c.key, c.label]), ['FREE', '자유게시판(지난 글)']]

function Pager({ data, onPage }) {
  if (!data || data.totalPages < 2) return null
  return (
    <div className="pager">
      {Array.from({ length: data.totalPages }, (_, i) => (
        <button key={i} className={i === data.number ? 'on' : ''} onClick={() => onPage(i)}>{i + 1}</button>
      ))}
    </div>
  )
}

function Posts() {
  const [category, setCategory] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page, size: 15 })
    if (category) qs.set('category', category)
    if (q) qs.set('q', q)
    api(`/posts?${qs}`).then(setData).catch((e) => setErr(e.message))
  }, [category, q, page])
  useEffect(load, [load])

  const act = async (fn) => { setErr(''); try { await fn(); load() } catch (e) { setErr(e.message) } }
  const pin = (p) => act(() => api(`/admin/posts/${p.id}/pinned`, { method: 'PUT', body: { pinned: !p.pinned } }))
  const remove = (p) => window.confirm(`'${p.title}' 글을 삭제할까요? 댓글도 함께 지워집니다.`)
    && act(() => api(`/posts/${p.id}`, { method: 'DELETE' }))

  return (
    <section className="adminSec">
      <h2>게시글</h2>
      <form className="searchbar" onSubmit={(e) => { e.preventDefault(); setPage(0); setQ(e.target.q.value.trim()) }}>
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(0) }} aria-label="분류">
          {FILTERS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <input name="q" placeholder="제목/내용 검색" aria-label="검색어" />
        <button className="btn btn--dark">검색</button>
      </form>
      {err && <p className="err">{err}</p>}
      <div className="tableWrap"><table className="table">
        <thead><tr><th>분류</th><th>제목</th><th>작성자</th><th>작성일</th><th /></tr></thead>
        <tbody>
          {data?.content.map((p) => (
            <tr key={p.id}>
              <td>{p.category === 'FREE' ? '자유게시판' : catLabel(p.category)}</td>
              <td><Link to={`/board/${p.id}`}>{p.pinned && '[고정] '}{p.secret && '[비밀] '}{p.title}</Link>{p.commentCount > 0 && ` [${p.commentCount}]`}</td>
              <td>{p.author}</td><td>{fmtDate(p.createdAt)}</td>
              <td className="table__act"><button onClick={() => pin(p)}>{p.pinned ? '고정 해제' : '상단 고정'}</button><button onClick={() => remove(p)}>삭제</button></td>
            </tr>
          ))}
          {data && !data.content.length && <tr><td colSpan={5} className="empty">글이 없습니다.</td></tr>}
        </tbody>
      </table></div>
      <Pager data={data} onPage={setPage} />
    </section>
  )
}

function Comments() {
  const [page, setPage] = useState(0)
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  const load = useCallback(() => { api(`/admin/comments?page=${page}&size=15`).then(setData).catch((e) => setErr(e.message)) }, [page])
  useEffect(load, [load])

  const remove = async (c) => {
    if (!window.confirm('이 댓글을 삭제할까요?')) return
    setErr('')
    try { await api(`/posts/${c.postId}/comments/${c.id}`, { method: 'DELETE' }); load() } catch (e) { setErr(e.message) }
  }
  return (
    <section className="adminSec">
      <h2>최근 댓글</h2>
      {err && <p className="err">{err}</p>}
      <div className="tableWrap"><table className="table">
        <thead><tr><th>글</th><th>작성자</th><th>내용</th><th>작성일</th><th /></tr></thead>
        <tbody>
          {data?.content.map((c) => (
            <tr key={c.id}>
              <td><Link to={`/board/${c.postId}`}>{c.postTitle}</Link></td>
              <td>{c.author}</td><td className="table__text">{c.content}</td><td>{fmtDate(c.createdAt)}</td>
              <td className="table__act"><button onClick={() => remove(c)}>삭제</button></td>
            </tr>
          ))}
          {data && !data.content.length && <tr><td colSpan={5} className="empty">댓글이 없습니다.</td></tr>}
        </tbody>
      </table></div>
      <Pager data={data} onPage={setPage} />
    </section>
  )
}

export default function BoardAdmin() {
  return (
    <div>
      <p className="btns adminBtns">
        <Link to="/board/write?category=NOTICE" className="btn btn--primary">새소식 작성</Link>
        <Link to="/board/write?category=ARCHIVE" className="btn btn--line">자료실 글 작성</Link>
        <Link to="/board/write?category=GALLERY" className="btn btn--line">갤러리 사진 올리기</Link>
      </p>
      <Posts />
      <Comments />
    </div>
  )
}
