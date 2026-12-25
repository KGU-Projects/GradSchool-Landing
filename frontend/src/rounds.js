const pad = (n) => String(n).padStart(2, '0')
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }

// 원서접수 기간(YYYY-MM-DD) 기준 상태
export const roundStatus = (r, now = today()) => (now < r.start ? '예정' : now > r.end ? '마감' : '접수 중')
// 지금 접수 중이거나 가장 먼저 열릴 모집. 모두 끝났으면 undefined
export const nextRound = (rounds) => rounds.find((r) => roundStatus(r) !== '마감')
export const dot = (s) => s.replaceAll('-', '.')
