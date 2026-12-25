import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useSite } from '../SiteContext.jsx'
import { Reveal } from '../Reveal.jsx'
import { Section, SubPage } from '../SubPage.jsx'
import { useMagnetic, useStepsLine } from '../motion.js'
import { dot, roundStatus } from '../rounds.js'

export default function Admission() {
  const { admission: a, site } = useSite()
  const stepsRef = useRef(null)
  useStepsLine(stepsRef)
  useMagnetic()
  return (
    <SubPage path="/admission" image="/images/admission.webp" lead="지원 요건과 전형일정을 확인하고 원서를 접수하세요.">
      <Section id="apply" title="원서접수">
        <Reveal as="p" className="lead">{a.requirement}</Reveal>
        <p className="btns">
          <a className="btn btn--primary btn--mag" href={a.applyUrl} target="_blank" rel="noreferrer">원서접수 페이지 열기</a>
          <a className="btn btn--line" href={a.guideUrl} target="_blank" rel="noreferrer">모집요강 보기</a>
        </p>
        <h3 className="subTitle">접수 절차</h3>
        <div className="steps__wrap" ref={stepsRef}>
          <svg className="steps__svg" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden="true">
            <path className="steps__track" d="M0 1 H100" />
            <path className="steps__fill" d="M0 1 H100" />
          </svg>
          <ol className="steps">
            {a.steps.map((s, i) => <li key={s.title}><Reveal delay={i * 100}><span>{i + 1}</span><strong>{s.title}</strong><p>{s.text}</p></Reveal></li>)}
          </ol>
        </div>
        <h3 className="subTitle">{a.scheduleTitle}</h3>
        <Reveal className="tableWrap">
          <table className="sched">
            <thead><tr><th>구분</th><th>원서접수</th><th>면접</th><th>합격자 발표</th><th>등록</th></tr></thead>
            <tbody>
              {a.rounds.map((r) => {
                const status = roundStatus(r)
                return (
                  <tr key={r.name} className={status === '마감' ? 'is-closed' : ''}>
                    <th scope="row">{r.name} <span className="status">{status}</span></th>
                    <td>{dot(r.start)} ~ {dot(r.end.slice(5))}</td><td>{dot(r.interview)}</td><td>{dot(r.result)}</td><td>{dot(r.register)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Reveal>
        <p className="footnote">{a.scheduleNote}</p>
        <h3 className="subTitle">제출서류와 문의</h3>
        <dl className="rows rows--first">
          <div><dt>제출서류</dt><dd>{a.documents.join(', ')}<br /><Link to="/board?category=ARCHIVE">자료실에서 서식 확인</Link></dd></div>
          <div><dt>보낼 곳</dt><dd>{a.mailTo}</dd></div>
          <div><dt>문의</dt><dd>대학원 교학과 {site.tel}<br /><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
        </dl>
      </Section>
    </SubPage>
  )
}
