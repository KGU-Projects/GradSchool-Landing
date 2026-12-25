// 홈페이지 기본 콘텐츠. 관리자가 /admin 에서 저장한 섹션이 있으면 그 값이 우선한다.
// 출처: [구성안] 센터가 전달한 홈페이지 구성안, [공식] www.suwon.ac.kr, [초안] 센터 확인이 필요한 내용
export const site = {
  name: '일학습병행 공동훈련센터',
  school: '수원대학교',
  graduate: '고용서비스대학원',
  // [공식] 대학원 교학과 연락처
  tel: '031-220-2251~2',
  email: 'grad@suwon.ac.kr',
  address: '(18323) 경기도 화성시 효행구 봉담읍 와우안길 17',
}

// 구성원 메뉴와 메인 '교수진' 노출 여부. 구성원이 정해지면 true 로 바꾼다. (/members 페이지와 관리자 기능은 유지)
export const SHOW_MEMBERS = false

export const nav = [
  { to: '/about', label: '공동훈련센터 소개', children: [
    { to: '/about#greeting', label: '인사말' },
    { to: '/about#organization', label: '조직도' },
    { to: '/about#location', label: '찾아오시는 길' },
  ] },
  { to: '/work-learning', label: '일학습병행 소개', children: [
    { to: '/work-learning#vision', label: '비전 및 목표' },
    { to: '/work-learning#system', label: '운영체계' },
  ] },
  { to: '/training', label: '훈련과정', children: [
    { to: '/training#degree', label: '석사학위과정' },
    { to: '/training#academic', label: '학사제도 안내' },
  ] },
  ...(SHOW_MEMBERS ? [{ to: '/members', label: '구성원' }] : []),
  { to: '/board', label: '커뮤니티', children: [
    { to: '/board?category=NOTICE', label: '새소식' },
    { to: '/board?category=ARCHIVE', label: '자료실' },
    { to: '/board?category=GALLERY', label: '갤러리' },
    { to: '/board?category=QNA', label: 'Q&A' },
  ] },
  { to: '/admission', label: '입학안내', children: [
    { to: '/admission#apply', label: '원서접수' },
  ] },
]

export const hero = {
  title: ['반도체 현장기술에', '경영 역량을 더하다'],
  sub: '재직자가 일과 학업을 병행하며 석사학위를 취득하는 고용노동부 지원 과정입니다.',
}

export const center = {
  // [구성안]
  greeting: {
    title: '일학습병행 공동훈련센터에 오신 것을 환영합니다.',
    paragraphs: [
      '우리 센터는 기업의 현장훈련과 대학원 교육을 연계해 재직자가 일과 학업을 병행하고, 기업이 현장에 필요한 핵심인재를 육성할 수 있도록 지원합니다.',
      '반도체 현장기술에 인적자원관리와 경영 역량을 더해, 현장의 문제를 해결하고 조직의 성장을 이끄는 인재를 양성하겠습니다.',
    ],
    sign: '수원대학교 고용서비스대학원 일학습병행 공동훈련센터',
  },
  // [초안] 사업계획서의 조직도로 교체 필요
  organization: {
    note: '센터의 주요 기능을 기준으로 정리한 조직도(안)입니다. 세부 조직과 담당자는 확정 후 안내합니다.',
    top: '수원대학교 고용서비스대학원',
    center: '일학습병행 공동훈련센터',
    units: [
      { name: '훈련과정 개발·운영', items: ['훈련과정 개발', '대학 현장외훈련(OFF-JT) 운영', '현장문제 해결형 프로젝트 지도'] },
      { name: '기업 협력', items: ['참여기업 발굴 및 협약', '기업 현장훈련(OJT) 지원'] },
      { name: '학사·행정 지원', items: ['입학 및 학사 안내', '훈련생 상담과 행정 지원'] },
    ],
  },
  // [공식]
  location: {
    routes: [
      { name: '지하철', text: '전철 1호선 수원역에서 내려 2층 철도 대합실을 지나 서문(TMO 출구 방향)으로 나온 뒤, 좌측 약 150m 앞 고가도로 밑 우측 10m 지점에서 학교버스를 탑니다.' },
      { name: '승용차, 서울 방면', text: '사당동에서 봉담과천간고속화도로를 타고 봉담IC로 나옵니다.' },
      { name: '승용차, 경부고속도로', text: '수원IC에서 터미널사거리, 병점육교, 융건릉을 지나거나, 동탄JC에서 정남IC와 수원과학대를 지납니다.' },
    ],
    officialUrl: 'https://www.suwon.ac.kr/index.html?menuno=654',
  },
}

// [구성안]
export const dual = {
  vision: {
    title: '산업현장의 변화를 주도하는 융합형 관리자를 양성합니다.',
    text: '반도체 현장기술과 인적자원·경영 역량을 결합한 인재를 기릅니다.',
    goals: [
      { who: '재직자는', text: '현장 경험을 바탕으로 기술관리와 조직·인재관리 역량을 키웁니다.' },
      { who: '기업은', text: '자사에 필요한 핵심인재를 육성하며 현장의 문제를 개선할 수 있습니다.' },
    ],
  },
  system: {
    text: '일학습병행 대학원 과정은 기업에서 이루어지는 현장훈련과 대학에서 이루어지는 현장외훈련을 연계하는 고용노동부 지원 석사학위과정입니다.',
    parts: [
      { place: '기업', name: '기업 현장훈련', abbr: 'OJT', text: '기업의 실제 업무현장에서 설비·생산·품질·안전 관련 직무를 훈련합니다.' },
      { place: '대학', name: '대학 현장외훈련', abbr: 'OFF-JT', text: '반도체 산업과 경영, 인적자원관리, 데이터 활용을 학습합니다.' },
      { place: '기업과 대학', name: '현장문제 해결형 프로젝트', abbr: 'PBL', text: '기업의 실제 문제를 정의하고 분석해 개선안을 마련하고 검증합니다.' },
    ],
    roles: [
      { who: '참여기업', text: '교육대상자를 추천하고 대학과 협약을 체결합니다.' },
      { who: '공동훈련센터', text: '훈련과정 개발과 운영을 지원합니다.' },
    ],
  },
}

export const training = {
  degree: {
    name: '반도체 기술인재경영 석사과정',
    text: '반도체 관련 기업 재직자가 현장에서 쌓은 실무 경험을 대학원 교육과 연결해 전문성을 높이는 과정입니다.',
    facts: [
      { label: '학위', value: '석사' },
      { label: '대상', value: '참여기업의 추천을 받은 재직자' },
      { label: '수업', value: '토요일 중심, 기업 현장훈련 병행' },
      { label: '훈련 인원', value: '2027년 30명 (계획)' },
    ],
    // [구성안]의 OFF-JT 학습 분야. 세부 교과목은 확정 후 추가
    areas: [
      { name: '반도체 산업', text: '산업 구조와 현장기술에 대한 이해' },
      { name: '경영', text: '기술과 조직을 함께 보는 관리 역량' },
      { name: '인적자원관리', text: '현장 인재의 육성과 조직 관리' },
      { name: '데이터 활용', text: '현장 데이터에 기반한 분석과 개선' },
    ],
    areasNote: '세부 교과목과 학점 편성은 교육과정이 확정되면 안내합니다.',
  },
  // [공식] 수원대학교 특수대학원 공통 학사 기준
  academic: {
    note: '수원대학교 특수대학원 공통 기준입니다. 일학습병행 과정에 별도 기준이 적용되는 항목은 확정 후 안내합니다.',
    rows: [
      { label: '등록', text: '석사학위과정은 최소 4학기를 정규등록해야 합니다.' },
      { label: '수강신청', text: '한 학기에 9학점까지 신청할 수 있고, 과목별 70점(C) 이상이면 학점으로 인정합니다.' },
      { label: '자격시험', text: '어학시험은 2학기 이상 등록자가, 종합시험은 3학기 이상 등록자 중 어학시험 통과자가 응시합니다. 합격 기준은 각 70점 이상입니다.' },
      { label: '휴학', text: '1회에 1학기씩, 통산 3학기까지 가능합니다. 군복무와 육아 휴학 기간은 제외합니다.' },
      { label: '졸업', text: '30학점 이상(논문 6학점 포함) 취득, 총 평점평균 3.0 이상, 어학시험과 종합시험 합격, 학위논문 심사 통과가 필요합니다.' },
      { label: '논문 대체', text: '특수대학원은 추가 학점을 이수해 논문을 대체할 수 있습니다.' },
    ],
    officialUrl: 'https://www.suwon.ac.kr/index.html?menuno=1629',
  },
}

export const admission = {
  // [구성안]
  requirement: '개인 입학원서 제출과 함께, 소속 참여기업 대표자의 추천과 기업·대학 간 협약이 필요합니다. 출신 학과와 관계없이 지원할 수 있으나 학력과 재직 등 지원 요건을 충족해야 합니다.',
  // [공식]
  steps: [
    { title: '온라인 원서 작성', text: '접수 기간에 원서접수 페이지에서 정보를 입력하고 전형료 50,000원을 납부합니다.' },
    { title: '서류 제출', text: '입학원서를 출력해 제출서류와 함께 대학원 교학과로 등기 발송하거나 방문 제출합니다.' },
    { title: '서류전형과 면접', text: '면접 일정은 개별로 안내합니다.' },
    { title: '합격자 발표와 등록', text: '홈페이지에서 합격을 확인하고 고지서의 가상계좌로 등록금을 납부합니다.' },
  ],
  documents: ['입학원서', '개인정보 동의서', '기업 추천 및 협약 관련 서식'],
  mailTo: '(18323) 경기도 화성시 봉담읍 와우안길 17 수원대학교 인문사회융합대학 109호 대학원 교학과',
  scheduleTitle: '2027학년도 전기 전형일정',
  scheduleNote: '수원대학교 특수대학원 공통 일정입니다. 일학습병행 과정의 모집 일정이 별도로 정해지면 새소식에서 안내합니다.',
  // start/end 는 접수 상태(예정·접수 중·마감) 계산에 쓰인다 (YYYY-MM-DD)
  rounds: [
    { name: '정시모집', start: '2026-10-26', end: '2026-11-05', interview: '2026-11-17', result: '2026-11-27', register: '2026-11-27 ~ 12-04' },
    { name: '1차 추가모집', start: '2026-12-10', end: '2026-12-16', interview: '2026-12-23', result: '2026-12-31', register: '2027-01-04 ~ 01-07' },
    { name: '2차 추가모집', start: '2027-01-11', end: '2027-01-13', interview: '2027-01-20', result: '2027-01-29', register: '2027-02-01 ~ 02-02' },
  ],
  applyUrl: 'https://info.suwon.ac.kr/websquare/websquare.jsp?w2xPath=/views/main.xml',
  guideUrl: 'https://www.suwon.ac.kr/index.html?menuno=1625',
}

// [구성안]
export const faq = [
  { q: '개인이 단독으로 지원할 수 있나요?', a: '개인 입학원서 제출과 함께 소속 참여기업 대표자의 추천 및 기업과 대학 간 협약이 필요합니다.' },
  { q: '학부 전공이 달라도 지원할 수 있나요?', a: '출신 학과와 관계없이 지원할 수 있습니다. 다만 학력·재직 등 지원 요건을 충족해야 합니다.' },
  { q: '일과 수업을 어떻게 병행하나요?', a: '대학 수업은 토요일 중심으로 운영하며, 기업 현장훈련을 함께 진행합니다.' },
]
