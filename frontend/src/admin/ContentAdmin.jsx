import { useId, useState } from 'react'
import { api } from '../api.js'
import { useSite } from '../SiteContext.jsx'
import { SECTIONS } from './contentSchema.js'

// 새 묶음을 추가할 때 쓰는 빈 값
const emptyOf = (fields) => Object.fromEntries(fields.filter((f) => f.key).map((f) => [f.key,
  f.type === 'strings' || f.type === 'list' ? [] : f.type === 'group' ? emptyOf(f.fields) : '']))

const move = (arr, i, d) => { const a = [...arr]; [a[i], a[i + d]] = [a[i + d], a[i]]; return a }

function ItemTools({ i, n, onMove, onRemove, label }) {
  return (
    <span className="cform__tools">
      <button type="button" disabled={i === 0} onClick={() => onMove(i, -1)} aria-label={`${label} 위로`}>위로</button>
      <button type="button" disabled={i === n - 1} onClick={() => onMove(i, 1)} aria-label={`${label} 아래로`}>아래로</button>
      <button type="button" className="cform__del" onClick={() => onRemove(i)} aria-label={`${label} 삭제`}>삭제</button>
    </span>
  )
}

// 칸 하나. value 는 이 칸의 값, onChange 는 새 값을 받는다
function Field({ f, value, onChange }) {
  const id = useId()
  if (f.type === 'group') {
    const v = f.key ? value ?? {} : value
    const set = (k, x) => onChange(f.key ? { ...v, [k]: x } : { ...value, [k]: x })
    return (
      <fieldset className="cform__group">
        <legend>{f.label}</legend>
        {f.help && <p className="cform__help">{f.help}</p>}
        {f.fields.map((c) => <Field key={c.key ?? c.label} f={c} value={c.key ? v[c.key] : v} onChange={(x) => (c.key ? set(c.key, x) : onChange(f.key ? { ...v, ...x } : x))} />)}
      </fieldset>
    )
  }
  if (f.type === 'list' || f.type === 'strings') {
    // 여러 개인 항목은 실제 표로 보여 준다: 열 머리는 칸 이름, 한 줄이 항목 하나
    const arr = Array.isArray(value) ? value : []
    const label = f.itemLabel ?? f.label
    const cols = f.type === 'strings' ? [{ key: null, label: f.label, type: f.item }] : f.fields
    const get = (item, c) => (c.key ? item?.[c.key] : item) ?? ''
    const set = (i, c, x) => onChange(arr.map((o, j) => (j !== i ? o : c.key ? { ...o, [c.key]: x } : x)))
    const onMove = (i, d) => onChange(move(arr, i, d))
    const onRemove = (i) => { if (window.confirm(`${label} ${i + 1}을(를) 삭제할까요?`)) onChange(arr.filter((_, j) => j !== i)) }
    return (
      <div className="cform__list">
        <p className="cform__label">{f.label}</p>
        {f.help && <p className="cform__help">{f.help}</p>}
        <div className="ctable__wrap">
          <table className="ctable">
            <thead>
              <tr>
                <th scope="col" className="ctable__no">번호</th>
                {cols.map((c) => <th scope="col" key={c.label} className={`ctable__${c.type}`}>{c.label}</th>)}
                <th scope="col" className="ctable__tools">순서·삭제</th>
              </tr>
            </thead>
            <tbody>
              {arr.map((item, i) => (
                <tr key={i}>
                  <td className="ctable__no">{i + 1}</td>
                  {cols.map((c) => {
                    const props = { value: get(item, c), 'aria-label': `${label} ${i + 1} ${c.label}`, onChange: (e) => set(i, c, e.target.value) }
                    return (
                      <td key={c.label}>
                        {c.type === 'textarea' ? <textarea rows={c.rows ?? 2} {...props} />
                          : <input type={c.type === 'date' ? 'date' : c.type === 'url' ? 'url' : 'text'} {...props} />}
                      </td>
                    )
                  })}
                  <td className="ctable__tools"><ItemTools i={i} n={arr.length} onMove={onMove} onRemove={onRemove} label={`${label} ${i + 1}`} /></td>
                </tr>
              ))}
              {!arr.length && <tr><td colSpan={cols.length + 2} className="ctable__empty">아직 없습니다. 아래 버튼으로 추가하세요.</td></tr>}
            </tbody>
          </table>
        </div>
        <button type="button" className="btn btn--line cform__add" onClick={() => onChange([...arr, f.type === 'strings' ? '' : emptyOf(f.fields)])}>{label} 추가</button>
      </div>
    )
  }
  const common = { id, value: value ?? '', onChange: (e) => onChange(e.target.value) }
  return (
    <div className="cform__field">
      <label htmlFor={id}>{f.label}</label>
      {f.type === 'textarea' ? <textarea rows={f.rows ?? 3} {...common} />
        : <input type={f.type === 'date' ? 'date' : f.type === 'url' ? 'url' : 'text'} {...common} />}
      {f.help && <p className="cform__help">{f.help}</p>}
    </div>
  )
}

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
