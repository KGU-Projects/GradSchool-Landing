export const CATEGORIES = [
  { key: 'NOTICE', label: '새소식', lead: '신입생 모집, 전형일정 변경, 개강과 훈련 관련 공지를 안내합니다.', adminOnly: true },
  { key: 'ARCHIVE', label: '자료실', lead: '모집요강과 입학원서, 개인정보 동의서, 기업 추천 및 협약 관련 서식을 안내합니다.', adminOnly: true },
  { key: 'GALLERY', label: '갤러리', lead: '대학 수업, 기업 현장훈련, 프로젝트 등 일학습병행의 교육 현장을 사진으로 소개합니다.', adminOnly: true },
  { key: 'QNA', label: 'Q&A', lead: '궁금한 점을 남겨 주세요. 로그인 없이 닉네임과 비밀번호로 질문할 수 있습니다.', adminOnly: false },
]
export const findCategory = (key) => CATEGORIES.find((c) => c.key === key)
// 자유게시판(FREE)은 폐지되어 목록에 노출하지 않는다. 남아 있는 글의 상세 화면에서만 쓰인다.
export const catLabel = (key) => findCategory(key)?.label ?? '커뮤니티'
export const boardPath = (key) => (findCategory(key) ? `/board?category=${key}` : '/board')
export const fmtDate = (s) => (s ? s.slice(0, 10) : '')
export const isAdminNow = () => {
  try { return !!localStorage.getItem('admin_token') } catch { return false }
}
// 첨부파일은 새소식·자료실에만 붙는다 (백엔드 PostController.ATTACHABLE 과 같아야 한다)
export const ATTACHABLE = ['NOTICE', 'ARCHIVE']
export const fmtSize = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)}MB` : `${Math.max(1, Math.round(n / 1024))}KB`)
