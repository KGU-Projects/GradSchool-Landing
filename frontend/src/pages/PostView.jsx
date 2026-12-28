import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api.js'
import { boardPath, catLabel, fmtDate, fmtSize, isAdminNow } from './boardUtil.js'
import PostContent from './PostContent.jsx'

// 글 안에서 바로 보여 줄 첨부파일 (원본은 첨부파일 목록에서 계속 내려받을 수 있다)
const IMAGE_FILE = /\.(jpe?g|png|gif|webp)$/i

export default function PostView() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state } = useLocation()
  const [post, setPost] = useState(null)
  const [error, setError] = useState('')
  const [locked, setLocked] = useState(false) // 비밀글: 비밀번호 입력 전
  const [pw, setPw] = useState('') // 비밀글을 연 비밀번호. 수정·삭제·댓글에 다시 쓴다
  const [pwInput, setPwInput] = useState('')
  const [pwError, setPwError] = useState('')
  const [c, setC] = useState({ author: '', password: '', content: '' })
  const admin = isAdminNow()

  const load = useCallback((password = pw) => {
    api(`/posts/${id}`, { headers: password ? { 'X-Password': password } : {} })
      .then((p) => { setPost(p); setLocked(false); setPw(password) })
      .catch((e) => {
        // 403: 비밀번호 없음·틀림, 429: 여러 번 틀려 잠시 잠김. 안내 문구는 서버가 준다
        if ((e.status === 403 || e.status === 429) && !admin) { setLocked(true); if (password) setPwError(e.message) }
        else setError(e.message)
      })
  }, [id, pw, admin])
  // 글을 쓰거나 고친 직후에는 그때 입력한 비밀번호로 바로 연다
  // 비밀번호는 바로 지워 뒤로 가기 기록에 남기지 않는다
  useEffect(() => {
    load(state?.password || '')
    if (state?.password) nav('.', { replace: true, state: null })
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  const askPw = () => (admin ? '' : pw || window.prompt('작성 시 입력한 비밀번호를 입력하세요.'))

  const delPost = async () => {
    const p = askPw()
    if (p === null || !window.confirm('삭제하시겠습니까?')) return
    try { await api(`/posts/${id}`, { method: 'DELETE', headers: { 'X-Password': p } }); nav(boardPath(post.category)) }
    catch (e) { alert(e.message) }
  }
  const editPost = () => {
    const p = askPw()
    if (p === null) return
    nav(`/board/${id}/edit`, { state: { password: p, post } })
  }
  const delComment = async (cid) => {
    const p = admin ? '' : window.prompt('댓글 작성 시 입력한 비밀번호를 입력하세요.')
    if (p === null) return
    try { await api(`/posts/${id}/comments/${cid}`, { method: 'DELETE', headers: { 'X-Password': p } }); load() }
    catch (e) { alert(e.message) }
  }
  const addComment = async (e) => {
    e.preventDefault()
    try {
      await api(`/posts/${id}/comments`, { method: 'POST', headers: pw ? { 'X-Password': pw } : {}, body: { ...c, password: c.password || undefined } })
      setC({ author: '', password: '', content: '' }); load()
    } catch (err) { alert(err.message) }
  }

  if (error) return <div className="inner page"><p className="err">{error}</p><Link to="/board" className="more">목록으로</Link></div>
  if (locked) {
    return (
      <div className="inner page post">
        <span className="blist__cat">Q&amp;A</span>
        <h1 className="postTitle">비밀글입니다</h1>
        <form className="secretForm" onSubmit={(e) => { e.preventDefault(); setPwError(''); load(pwInput) }}>
          <p>작성자와 관리자만 볼 수 있습니다. 글을 쓸 때 입력한 비밀번호를 입력해 주세요.</p>
          <div className="form__row">
            <input required type="password" autoFocus placeholder="비밀번호" aria-label="비밀번호" value={pwInput} onChange={(e) => setPwInput(e.target.value)} />
            <button className="btn btn--primary">확인</button>
          </div>
          {pwError && <p className="err">{pwError}</p>}
        </form>
        <Link to="/board?category=QNA" className="more">목록으로</Link>
      </div>
    )
  }
  if (!post) return <div className="inner page" />
  const images = [
    ...post.imageUrls.map((url, i) => ({ url, alt: `${post.title} 사진 ${i + 1}` })),
    ...(post.attachments ?? []).filter((x) => IMAGE_FILE.test(x.name)).map((x) => ({ url: x.url, alt: x.name })),
  ]
  return (
    <div className="inner page post">
      <span className="blist__cat">{catLabel(post.category)}{post.secret && <i className="lock">비밀글</i>}</span>
      <h1 className="postTitle">{post.title}</h1>
      <p className="blist__meta">{post.author} · {fmtDate(post.createdAt)} · 조회 {post.viewCount}</p>
      {/* 글을 먼저 보여 주고, 예전 방식의 갤러리 사진과 사진 첨부파일은 그 아래에 바로 보인다 */}
      <div className="post__body">
        <PostContent post={post} />
        {images.length > 0 && (
          <div className="post__imgs">
            {images.map((m) => <img key={m.url} src={m.url} alt={m.alt} loading="lazy" />)}
          </div>
        )}
      </div>
      {post.attachments?.length > 0 && (
        <ul className="attach" aria-label="첨부파일">
          {post.attachments.map((a) => (
            <li key={a.url}><a href={a.url} download={a.name}>{a.name}</a> <small>{fmtSize(a.size)}</small></li>
          ))}
        </ul>
      )}
      <div className="post__actions">
        <Link to={boardPath(post.category)} className="btn btn--dark">목록</Link>
        <button className="btn btn--line" onClick={editPost}>수정</button>
        <button className="btn btn--line" onClick={delPost}>삭제</button>
      </div>
      <h2 className="cmt__h">댓글 ({post.comments.length})</h2>
      <ul className="cmt">
        {post.comments.map((x) => (
          <li key={x.id}>
            <div><strong>{x.author}</strong> <span>{fmtDate(x.createdAt)}</span>
              <button onClick={() => delComment(x.id)}>삭제</button></div>
            <p>{x.content}</p>
          </li>
        ))}
      </ul>
      <form className="cmt__form" onSubmit={addComment}>
        {!admin && <>
          <input required maxLength={30} placeholder="닉네임" value={c.author} onChange={(e) => setC({ ...c, author: e.target.value })} />
          <input required minLength={4} maxLength={50} type="password" placeholder="비밀번호 (4자 이상)" value={c.password} onChange={(e) => setC({ ...c, password: e.target.value })} />
        </>}
        <textarea required maxLength={1000} placeholder="댓글을 입력하세요" value={c.content} onChange={(e) => setC({ ...c, content: e.target.value, author: admin ? '관리자' : c.author })} />
        <button className="btn btn--primary">등록</button>
      </form>
    </div>
  )
}
