import { useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../api.js'
import { ATTACHABLE, CATEGORIES, findCategory, fmtSize, isAdminNow } from './boardUtil.js'
import RichEditor, { textToHtml } from './RichEditor.jsx'

// 수정할 때 에디터에 넣을 처음 내용. 예전 글자 글은 문단으로, 예전 갤러리 사진은 본문 끝으로 옮긴다
const initialHtml = (old) => {
  if (!old) return ''
  const body = old.html ? old.content : textToHtml(old.content)
  return body + (old.imageUrls ?? []).map((u) => `<img src="${u}" alt="">`).join('')
}

export default function PostForm() {
  const { id } = useParams()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const admin = isAdminNow()
  const editing = !!id
  const old = state?.post
  const wanted = findCategory(params.get('category'))
  const [f, setF] = useState({
    category: old?.category || (wanted && (admin || !wanted.adminOnly) ? wanted.key : 'QNA'),
    title: old?.title || '', author: old?.author || '',
    password: '', pinned: old?.pinned || false, attachments: old?.attachments || [], secret: old?.secret || false,
  })
  const [initial] = useState(() => initialHtml(old))
  const [body, setBody] = useState(() => ({ html: initial, empty: !initial, hasImage: initial.includes('<img') }))
  const [err, setErr] = useState('')
  const [uploading, setUploading] = useState(false)
  const isGallery = f.category === 'GALLERY'
  const canAttach = ATTACHABLE.includes(f.category)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  if (editing && !old) { // 새로고침 등으로 비밀번호 상태가 사라진 경우
    return <div className="inner page"><p className="err">잘못된 접근입니다. 게시글에서 다시 수정을 눌러 주세요.</p></div>
  }

  const uploadImage = async (file) => {
    const form = new FormData(); form.append('file', file)
    return (await api('/admin/uploads', { method: 'POST', form })).url
  }
  const attach = async (e) => {
    const files = [...e.target.files]
    e.target.value = ''
    setErr(''); setUploading(true)
    try {
      for (const file of files) {
        if (file.size > 20 * 1048576) throw new Error(`'${file.name}'은(는) 20MB를 넘어 올릴 수 없습니다.`)
        const form = new FormData(); form.append('file', file)
        const a = await api('/admin/files', { method: 'POST', form })
        setF((p) => ({ ...p, attachments: [...p.attachments, a] }))
      }
    } catch (e2) { setErr(e2.message) } finally { setUploading(false) }
  }
  const removeAttachment = (url) => setF((p) => ({ ...p, attachments: p.attachments.filter((a) => a.url !== url) }))

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    if (body.empty && !body.hasImage) return setErr('내용을 입력해 주세요.')
    if (isGallery && !body.hasImage) return setErr('에디터의 \'사진\' 버튼으로 사진을 1장 이상 넣어 주세요.')
    // 예전 갤러리 사진은 에디터 본문으로 옮겼으므로 사진 목록은 비운다
    // 에디터가 끝에 붙여 두는 빈 문단은 빼고 보낸다
    const content = { content: body.html.replace(/(<p><\/p>)+$/, ''), html: true, imageUrls: [] }
    const attachmentUrls = canAttach ? f.attachments.map((a) => a.url) : []
    try {
      if (editing) {
        await api(`/posts/${id}`, { method: 'PUT', body: { title: f.title, ...content, password: state.password || undefined, pinned: f.pinned, attachmentUrls, secret: f.secret } })
        nav(`/board/${id}`, { state: { password: state.password || '' } })
      } else {
        const r = await api('/posts', { method: 'POST', body: { ...f, ...content, attachments: undefined, attachmentUrls, password: f.password || undefined, author: f.author || '관리자' } })
        nav(`/board/${r.id}`, { state: { password: f.password || '' } })
      }
    } catch (e2) { setErr(e2.message) }
  }

  return (
    <div className="inner page">
      <h1 className="pageTitle">{editing ? '글 수정' : '글쓰기'}</h1>
      <form className="form" onSubmit={submit}>
        {!editing && (
          <select value={f.category} onChange={set('category')}>
            {CATEGORIES.filter((c) => admin || !c.adminOnly).map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        )}
        {!editing && !admin && (
          <div className="form__row">
            <input required maxLength={30} placeholder="닉네임" value={f.author} onChange={set('author')} />
            <input required minLength={4} maxLength={50} type="password" placeholder="비밀번호 (수정/삭제용, 4자 이상)" value={f.password} onChange={set('password')} />
          </div>
        )}
        <input required maxLength={150} placeholder="제목" value={f.title} onChange={set('title')} />
        <RichEditor initial={initial} onUploadImage={admin ? uploadImage : undefined}
          onChange={(html, s) => setBody({ html, ...s })} />
        {admin && <p className="note">{isGallery ? '사진은 에디터의 \'사진\' 버튼으로 글 사이 원하는 곳에 넣습니다. 본문의 첫 사진이 갤러리 목록에 표시됩니다. ' : '사진은 에디터의 \'사진\' 버튼으로 글 사이에 넣을 수 있습니다. '}사진당 20MB</p>}
        {admin && canAttach && (
          <div className="files">
            <label className="btn btn--line">
              {uploading ? '업로드 중' : '첨부파일 추가'}
              <input type="file" accept=".pdf,.hwp,.hwpx,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,image/*" multiple hidden disabled={uploading} onChange={attach} />
            </label>
            <span className="note">pdf, 한글, 오피스, zip, 이미지 · 파일당 20MB, 최대 10개</span>
            <ul>
              {f.attachments.map((a) => (
                <li key={a.url}>{a.name} <small>{fmtSize(a.size)}</small><button type="button" onClick={() => removeAttachment(a.url)}>삭제</button></li>
              ))}
            </ul>
          </div>
        )}
        {f.category === 'QNA' && (
          <label className="check"><input type="checkbox" checked={f.secret} onChange={set('secret')} /> 비밀글 <small>작성자(비밀번호)와 관리자만 내용을 볼 수 있습니다</small></label>
        )}
        {admin && <label className="check"><input type="checkbox" checked={f.pinned} onChange={set('pinned')} /> 상단 고정</label>}
        {err && <p className="err">{err}</p>}
        <div className="post__actions">
          <button type="button" className="btn btn--line" onClick={() => nav(-1)}>취소</button>
          <button className="btn btn--primary" disabled={uploading}>{editing ? '수정' : '등록'}</button>
        </div>
      </form>
    </div>
  )
}
