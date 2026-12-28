// 관리자 '홈페이지 내용' 입력칸 편집기의 구성. content.js 의 섹션 구조와 같아야 한다.
// 칸 종류
//   text, textarea, url, date : 한 칸
//   strings : 글 여러 개 (item: 'text' | 'textarea')
//   list    : 같은 모양의 묶음 여러 개 (fields 로 칸 지정, itemLabel 로 묶음 이름)
//   group   : 묶음. key 가 있으면 그 이름의 하위 객체, 없으면 같은 단계의 칸을 묶어 보여 주기만 한다.
const t = (key, label, extra) => ({ type: 'text', key, label, ...extra })
const ta = (key, label, extra) => ({ type: 'textarea', key, label, ...extra })
const url = (key, label) => ({ type: 'url', key, label })
const lead = ta('lead', '메뉴 소개 문구', { rows: 2, help: '메뉴 상단 사진 위에 보이는 한 줄 소개입니다.' })

export const SECTIONS = [
  {
    key: 'site', label: '기본 정보', fields: [
      t('name', '센터 이름'), t('school', '학교 이름'), t('graduate', '대학원 이름'),
      t('tel', '대표 전화'), t('email', '대표 이메일'), t('address', '주소'),
      ta('boardLead', '커뮤니티 소개 문구', { rows: 2 }),
    ],
  },
  {
    key: 'hero', label: '메인 배너', fields: [
      { type: 'strings', key: 'title', label: '큰 제목', item: 'text', help: '한 칸이 화면에서 한 줄입니다.' },
      ta('sub', '설명', { rows: 2 }),
    ],
  },
  {
    key: 'center', label: '공동훈련센터 소개', fields: [
      lead,
      { type: 'group', key: 'greeting', label: '인사말', fields: [
        t('title', '첫 문장'),
        { type: 'strings', key: 'paragraphs', label: '본문 문단', item: 'textarea' },
        t('sign', '서명'),
      ] },
      { type: 'group', key: 'organization', label: '조직도', fields: [
        t('top', '맨 위'), t('graduate', '대학원'),
        { type: 'group', key: 'dept', label: '왼쪽 학과', fields: [t('name', '이름'), t('sub', '설명')] },
        t('center', '공동훈련센터'), t('committee', '운영위원회'),
        { type: 'group', key: 'contract', label: '계약학과', fields: [t('name', '이름'), t('sub', '설명')] },
      ] },
      { type: 'group', key: 'location', label: '찾아오시는 길', fields: [
        { type: 'list', key: 'routes', label: '교통편', itemLabel: '교통편', fields: [t('name', '구분'), ta('text', '안내', { rows: 2 })] },
        url('officialUrl', '학교 홈페이지 교통 안내 주소'),
        ta('campusNote', '교내 약도 설명', { rows: 2 }),
      ] },
    ],
  },
  {
    key: 'dual', label: '일학습병행 소개', fields: [
      lead,
      { type: 'group', key: 'vision', label: '비전 및 목표', fields: [
        ta('title', '비전', { rows: 2 }), ta('text', '설명', { rows: 3 }),
        { type: 'list', key: 'goals', label: '목표', itemLabel: '목표', fields: [t('who', '대상 (예: 재직자는)'), ta('text', '내용', { rows: 2 })] },
      ] },
      { type: 'group', key: 'system', label: '운영체계', fields: [
        ta('text', '설명', { rows: 3 }),
        { type: 'list', key: 'parts', label: '훈련 구성 칸', itemLabel: '칸', fields: [t('place', '장소'), t('name', '이름'), t('abbr', '약어'), ta('text', '설명', { rows: 2 })] },
        { type: 'group', key: 'pbl', label: 'PBL 단계', fields: [
          t('title', '제목'),
          { type: 'list', key: 'steps', label: '단계', itemLabel: '단계', fields: [t('name', '이름'), ta('text', '설명', { rows: 2 })] },
          { type: 'strings', key: 'outcomes', label: '기대성과', item: 'text' },
        ] },
        { type: 'list', key: 'roles', label: '참여 주체별 역할', itemLabel: '주체', fields: [t('who', '주체'), ta('text', '역할', { rows: 2 })] },
      ] },
    ],
  },
  {
    key: 'training', label: '훈련과정', fields: [
      lead,
      { type: 'group', key: 'degree', label: '석사학위과정', fields: [
        t('name', '과정 이름'), ta('text', '소개', { rows: 3 }),
        { type: 'list', key: 'overview', label: '과정 개요 표', itemLabel: '행', fields: [t('label', '항목'), ta('value', '내용', { rows: 2 })] },
        { type: 'list', key: 'facts', label: '메인 화면 과정 요약 (4칸)', itemLabel: '칸', fields: [t('label', '항목'), t('value', '내용')] },
        { type: 'list', key: 'areas', label: '학습 분야', itemLabel: '분야', fields: [t('name', '분야'), t('text', '내용')] },
        ta('areasNote', '학습 분야 아래 안내', { rows: 2 }),
      ] },
      { type: 'group', key: 'academic', label: '학사제도 안내', fields: [
        { type: 'list', key: 'rows', label: '학사제도 표', itemLabel: '행', fields: [t('label', '항목'), ta('text', '내용', { rows: 2 })] },
        ta('note', '표 아래 안내', { rows: 2 }),
        url('officialUrl', '학교 학사안내 주소'),
      ] },
    ],
  },
  {
    key: 'admission', label: '입학안내', fields: [
      lead,
      { type: 'group', label: '지원 안내', fields: [
        ta('requirement', '안내 문장', { rows: 3 }),
        url('applyUrl', '원서접수 페이지 주소'), url('guideUrl', '모집요강 주소'),
        t('recruit', '모집인원'),
        { type: 'list', key: 'eligibility', label: '지원자격 표', itemLabel: '행', fields: [t('label', '항목'), ta('value', '내용', { rows: 2 })] },
        { type: 'list', key: 'steps', label: '접수 절차', itemLabel: '단계', fields: [t('title', '단계 이름'), ta('text', '설명', { rows: 2 })] },
      ] },
      { type: 'group', label: '전형일정', fields: [
        t('scheduleTitle', '일정 제목'),
        { type: 'list', key: 'rounds', label: '모집 차수', itemLabel: '차수', help: '원서접수 시작일과 마감일로 예정·접수 중·마감 표시와 메인 화면 안내가 자동으로 바뀝니다.', fields: [
          t('name', '이름 (예: 정시모집)'),
          { type: 'date', key: 'start', label: '원서접수 시작' }, { type: 'date', key: 'end', label: '원서접수 마감' },
          { type: 'date', key: 'interview', label: '면접' }, { type: 'date', key: 'result', label: '합격자 발표' },
          t('register', '등록 기간 (예: 2026-11-27 ~ 12-04)'),
        ] },
        ta('scheduleNote', '일정 아래 안내', { rows: 2 }),
      ] },
      { type: 'group', label: '제출서류 및 문의', fields: [
        { type: 'strings', key: 'documents', label: '제출서류', item: 'text' },
        t('documentsNote', '서식 안내'),
        t('mailTo', '보낼 곳'),
      ] },
      { type: 'group', label: '메인 화면 입학 바로가기', fields: [
        t('quickTarget', '지원자격 칸 큰 글씨'), t('quickTargetNote', '지원자격 칸 설명'),
      ] },
    ],
  },
  {
    key: 'faq', label: '자주 묻는 질문', root: { type: 'list', label: '질문', itemLabel: '질문', fields: [t('q', '질문'), ta('a', '답변', { rows: 3 })] },
  },
]

// 페이지의 '이 페이지 수정' 패널에서 보여 줄 칸. 주소마다 [{ key: 섹션, label, fields | root }].
// 섹션 전체 값을 고치되 그 페이지에 보이는 칸만 보여 준다.
const sec = (k) => SECTIONS.find((s) => s.key === k)
const pick = (k, ...labels) => ({ key: k, label: sec(k).label, fields: sec(k).fields.filter((f) => labels.includes(f.label)) })
const degreeFacts = sec('training').fields.find((f) => f.key === 'degree').fields.find((f) => f.key === 'facts')

export const PAGE_EDITS = {
  '/': [
    { key: 'hero', label: '메인 배너', fields: sec('hero').fields },
    { key: 'training', label: '과정 요약', fields: [{ type: 'group', key: 'degree', label: '메인 화면 과정 요약', fields: [degreeFacts] }] },
    pick('admission', '메인 화면 입학 바로가기'),
    { key: 'faq', label: '자주 묻는 질문', root: sec('faq').root },
  ],
  '/about/greeting': [pick('center', '메뉴 소개 문구', '인사말')],
  '/about/organization': [pick('center', '메뉴 소개 문구', '조직도')],
  '/about/location': [pick('center', '메뉴 소개 문구', '찾아오시는 길')],
  '/work-learning/vision': [pick('dual', '메뉴 소개 문구', '비전 및 목표')],
  '/work-learning/system': [pick('dual', '메뉴 소개 문구', '운영체계')],
  '/training/degree': [pick('training', '메뉴 소개 문구', '석사학위과정')],
  '/training/academic': [pick('training', '메뉴 소개 문구', '학사제도 안내')],
  '/admission/apply': [pick('admission', '메뉴 소개 문구', '지원 안내')],
  '/admission/schedule': [pick('admission', '메뉴 소개 문구', '전형일정')],
  '/admission/documents': [pick('admission', '메뉴 소개 문구', '제출서류 및 문의')],
  '/board': [
    { key: 'site', label: '커뮤니티', fields: sec('site').fields.filter((f) => f.key === 'boardLead') },
    { key: 'faq', label: '자주 묻는 질문', root: sec('faq').root },
  ],
}
