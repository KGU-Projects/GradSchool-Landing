import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import * as defaults from './content.js'
import { api } from './api.js'

const Ctx = createContext(null)
export const useSite = () => useContext(Ctx)

const OBJECT_SECTIONS = ['site', 'hero', 'center', 'dual', 'training', 'admission']

// 서버에 저장된 섹션이 있으면 기본값(content.js) 위에 덮어쓴다. 서버가 꺼져 있어도 기본값으로 렌더링된다.
export function SiteProvider({ children }) {
  const [remote, setRemote] = useState({})
  const [members, setMembers] = useState([])
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    api('/content').then((c) => setRemote(c ?? {})).catch(() => {})
    api('/members').then((m) => setMembers(m ?? [])).catch(() => {})
  }, [reloadKey])

  const value = useMemo(() => ({
    ...Object.fromEntries(OBJECT_SECTIONS.map((k) => [k, { ...defaults[k], ...remote[k] }])),
    faq: remote.faq ?? defaults.faq,
    nav: defaults.nav,
    members,
    reload: () => setReloadKey((k) => k + 1),
  }), [remote, members])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
