// 홈페이지 내용 입력칸. 관리자 '홈페이지 내용' 탭과 페이지의 '이 페이지 수정' 패널이 함께 쓴다.
import { useId } from 'react'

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
export function Field({ f, value, onChange }) {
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
