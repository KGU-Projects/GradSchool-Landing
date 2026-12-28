import { useState } from 'react'
import { api } from '../api.js'
import { useSite } from '../SiteContext.jsx'
import { SECTIONS } from './contentSchema.js'
import { Field } from './fields.jsx'

export default function ContentAdmin() {
  const site = useSite()
  const [key, setKey] = useState('site')
  const [msg, setMsg] = useState('')
  const section = SECTIONS.find((s) => s.key === key)

  // 편집 중인 값. 어느 메뉴(key)의 어떤 저장값(base)에서 시작했는지 함께 둔다.
  // 메뉴를 바꾸거나 서버 저장값이 바뀌면(첫 불러오기, 저장, 되돌리기) 그리는 즉시 새로 시작한다.
  // 다른 메뉴의 값으로 한 번이라도 그려지면 입력이 섞이므로 effect 가 아니라 렌더 중에 바꾼다.
  // 구성원 목록처럼 다른 데이터가 늦게 와도 저장값이 같으면 편집 중인 내용은 그대로다. 안내 문구(msg)는 여기서 지우지 않는다
  const current = JSON.stringify(site[key])
  const fresh = () => ({ key, base: current, data: JSON.parse(current), dirty: false, json: null })
  const [edit, setEdit] = useState(fresh)
  let e = edit
  if (edit.key !== key || edit.base !== current) { e = fresh(); setEdit(e) }
  const { data, dirty, json } = e
  const setJson = (v) => setEdit((x) => ({ ...x, json: v }))

  const change = (v) => { setEdit((x) => ({ ...x, data: v, dirty: true })); setMsg('') }
  const pick = (k) => { if (k !== key && (!dirty || window.confirm('저장하지 않은 내용이 있습니다. 다른 메뉴로 이동할까요?'))) { setKey(k); setMsg('') } }

  const save = async () => {
    let body = data
    if (json !== null) {
      try { body = JSON.parse(json) } catch { return setMsg('JSON 형식이 올바르지 않습니다.') }
    }
    try { await api(`/admin/content/${key}`, { method: 'PUT', body }); setEdit((x) => ({ ...x, dirty: false })); site.reload(); setMsg('저장했습니다. 홈페이지에 바로 반영됩니다.') }
    catch (e) { setMsg(e.message) }
  }
  const reset = async () => {
    if (!window.confirm(`'${section.label}'을(를) 처음 상태로 되돌릴까요? 저장한 내용이 지워집니다.`)) return
    try { await api(`/admin/content/${key}`, { method: 'DELETE' }); site.reload(); setMsg('처음 상태로 되돌렸습니다.') }
    catch (e) { setMsg(e.message) }
  }

  return (
    <div className="cform">
      <nav className="cform__menu" aria-label="고칠 메뉴">
        {SECTIONS.map((s) => <button key={s.key} type="button" className={s.key === key ? 'on' : ''} aria-pressed={s.key === key} onClick={() => pick(s.key)}>{s.label}</button>)}
      </nav>
      <div className="cform__body">
        <div className="cform__top">
          <h2>{section.label}</h2>
          <button type="button" className="cform__mode" onClick={() => setJson(json === null ? JSON.stringify(data, null, 2) : null)}>
            {json === null ? 'JSON으로 직접 편집' : '입력칸으로 돌아가기'}
          </button>
        </div>
        {json !== null ? (
          <>
            <p className="note">개발자용입니다. 키 이름은 바꾸지 말고 값만 수정하세요. 입력칸으로 돌아가면 여기서 고친 내용은 버려집니다.</p>
            <textarea className="code" rows={24} spellCheck={false} value={json} onChange={(ev) => setEdit((x) => ({ ...x, json: ev.target.value, dirty: true }))} />
          </>
        ) : section.root
          ? <Field f={section.root} value={data} onChange={change} />
          : section.fields.map((f) => <Field key={f.key ?? f.label} f={f} value={f.key ? data[f.key] : data} onChange={(x) => change(f.key ? { ...data, [f.key]: x } : x)} />)}
        <div className="cform__save">
          {msg && <p className="note" role="status">{msg}</p>}
          <button type="button" className="btn btn--line" onClick={reset}>처음 상태로</button>
          <button type="button" className="btn btn--primary" onClick={save} disabled={!dirty}>저장</button>
        </div>
      </div>
    </div>
  )
}
