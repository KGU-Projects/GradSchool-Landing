import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as defaults from './content.js'
import { api } from './api.js'

const Ctx = createContext(null)
export const useSite = () => useContext(Ctx)

const OBJECT_SECTIONS = ['site', 'hero', 'center', 'dual', 'training', 'admission']

// 서버에 저장된 섹션이 있으면 기본값(content.js) 위에 덮어쓴다. 서버가 꺼져 있어도 기본값으로 렌더링된다.
export function SiteProvider({ children }) {
  const [remote, setRemote] = useState({})
  const [members, setMembers] = useState([])
  // 관리자가 페이지에서 고치는 중인 섹션 값. 저장 전에도 화면에 바로 보여 준다
  const [preview, setPreview] = useState(null)

  const load = useCallback(() => Promise.all([
    api('/content').then((c) => setRemote(c ?? {})).catch(() => {}),
    api('/members').then((m) => setMembers(m ?? [])).catch(() => {}),
  ]), [])
  useEffect(() => { load() }, [load])

  const value = useMemo(() => ({
    ...Object.fromEntries(OBJECT_SECTIONS.map((k) => [k, preview?.[k] ?? { ...defaults[k], ...remote[k] }])),
    faq: preview?.faq ?? remote.faq ?? defaults.faq,
    nav: defaults.nav,
    members,
    reload: load, // 다시 불러오기가 끝나면 풀리는 Promise
    setPreview,
  }), [remote, members, preview, load])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
