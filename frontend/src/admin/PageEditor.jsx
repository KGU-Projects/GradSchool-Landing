import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api, getToken } from '../api.js'
import { useSite } from '../SiteContext.jsx'
import { PAGE_EDITS } from './contentSchema.js'
import { Field } from './fields.jsx'

// 관리자로 로그인한 상태면 페이지 오른쪽 아래에 '이 페이지 수정' 버튼을 띄운다.
// 패널에서 고치는 내용은 저장 전에도 페이지에 바로 보이고, 저장하면 서버에 반영된다.
// Layout 이 주소마다 새로 그리므로(key) 다른 페이지로 가면 패널은 닫히고 미리보기는 지워진다.
export default function PageEditor() {
  const { pathname } = useLocation()
  const parts = PAGE_EDITS[pathname.replace(/\/$/, '') || '/']
  const [open, setOpen] = useState(false)
  if (!parts || !getToken()) return null
  if (!open) return <button type="button" className="pedit__open" onClick={() => setOpen(true)}>이 페이지 수정</button>
  return <Panel parts={parts} onClose={() => setOpen(false)} />
}

function Panel({ parts, onClose }) {
  const site = useSite()
  const { setPreview } = site
  const [data, setData] = useState(() => Object.fromEntries(parts.map((p) => [p.key, structuredClone(site[p.key])])))
  const [dirty, setDirty] = useState([]) // 고친 섹션 key
  const [msg, setMsg] = useState('')
  const [saving, setSaving] = useState(false)
  const ref = useRef(null)

  // 열면 패널로 초점을 옮기고, 넓은 화면에서는 페이지를 왼쪽으로 밀어 고친 결과가 가려지지 않게 한다
  useEffect(() => {
    ref.current?.focus()
    document.documentElement.classList.add('has-pedit')
    return () => { document.documentElement.classList.remove('has-pedit'); setPreview(null) }
  }, [setPreview])

  const change = (k, v) => {
    setData((d) => ({ ...d, [k]: v }))
    setDirty((ks) => (ks.includes(k) ? ks : [...ks, k]))
    setPreview((p) => ({ ...p, [k]: v }))
    setMsg('')
  }
  const close = () => { if (!dirty.length || window.confirm('저장하지 않은 내용은 버리고 닫을까요?')) onClose() }
  const save = async () => {
    setSaving(true); setMsg('')
    try {
      for (const k of dirty) await api(`/admin/content/${k}`, { method: 'PUT', body: data[k] })
      await site.reload()
      setDirty([]); setMsg('저장했습니다.')
    } catch (e) { setMsg(e.message) } finally { setSaving(false) }
  }

  return (
    <aside className="pedit" role="dialog" aria-labelledby="pedit-title" tabIndex={-1} ref={ref}
      onKeyDown={(e) => { if (e.key === 'Escape') close() }}>
      <div className="pedit__head">
        <h2 id="pedit-title">이 페이지 수정</h2>
        <button type="button" className="pedit__x" onClick={close} aria-label="수정 창 닫기">닫기</button>
      </div>
      <div className="pedit__body">
        <p className="cform__help">고치는 내용이 왼쪽 페이지에 바로 보입니다. 저장해야 방문자에게 반영됩니다.</p>
        {parts.map((p) => (
          <section key={p.label} className="pedit__part">
            {parts.length > 1 && <h3>{p.label}</h3>}
            {p.root
              ? <Field f={p.root} value={data[p.key]} onChange={(v) => change(p.key, v)} />
              : p.fields.map((f) => (
                <Field key={f.key ?? f.label} f={f} value={f.key ? data[p.key][f.key] : data[p.key]}
                  onChange={(x) => change(p.key, f.key ? { ...data[p.key], [f.key]: x } : x)} />
              ))}
          </section>
        ))}
        <p className="cform__help">다른 메뉴 내용과 '처음 상태로'는 <Link to="/admin">관리자 페이지</Link>의 '홈페이지 내용'에서 다룹니다.</p>
      </div>
      <div className="pedit__foot">
        {msg && <p className="note" role="status">{msg}</p>}
        <button type="button" className="btn btn--line" onClick={close}>닫기</button>
        <button type="button" className="btn btn--primary" onClick={save} disabled={!dirty.length || saving}>{saving ? '저장 중' : '저장'}</button>
      </div>
    </aside>
  )
}
