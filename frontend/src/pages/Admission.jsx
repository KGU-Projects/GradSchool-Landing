import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useSite } from '../SiteContext.jsx'
import { Reveal } from '../Reveal.jsx'
import { Block, InfoTable, SectionPage } from '../SubPage.jsx'
import { useMagnetic, useStepsLine } from '../motion.js'
import { dot, roundStatus } from '../rounds.js'

function Steps({ steps }) {
  const ref = useRef(null)
  useStepsLine(ref)
  return (
    <div className="steps__wrap" ref={ref}>
      <svg className="steps__svg" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden="true">
        <path className="steps__track" d="M0 1 H100" />
        <path className="steps__fill" d="M0 1 H100" />
      </svg>
      <ol className="steps">
        {steps.map((s, i) => <li key={s.title}><Reveal delay={i * 100}><span>{i + 1}</span><strong>{s.title}</strong><p>{s.text}</p></Reveal></li>)}
      </ol>
    </div>
  )
}

export default function Admission() {
  const { admission: a, site } = useSite()
  useMagnetic()
  return (
    <SectionPage path="/admission" image="/images/admission.webp" lead={a.lead} sections={{
      apply: () => (
        <>
          <Reveal as="p" className="lead">{a.requirement}</Reveal>
          <p className="btns">
            <a className="btn btn--primary btn--mag" href={a.applyUrl} target="_blank" rel="noreferrer">원서접수 페이지 열기</a>
            <a className="btn btn--line" href={a.guideUrl} target="_blank" rel="noreferrer">모집요강 보기</a>
          </p>
          {a.eligibility && (
            <Block title="지원자격">
              <InfoTable rows={[{ label: '모집인원', value: a.recruit }, ...a.eligibility]} />
            </Block>
          )}
          <Block title="접수 절차">
            <Steps steps={a.steps} />
          </Block>
        </>
      ),
      schedule: () => (
        <>
          <h2 className="block__title">{a.scheduleTitle}</h2>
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
        </>
      ),
      documents: () => (
        <InfoTable rows={[
          { label: '제출서류', value: <>{a.documents.join(', ')}<br />{a.documentsNote && <>{a.documentsNote} </>}<Link to="/board?category=ARCHIVE">자료실 바로가기</Link></> },
          { label: '보낼 곳', value: a.mailTo },
          { label: '문의', value: <>대학원 교학과 {site.tel}<br /><a href={`mailto:${site.email}`}>{site.email}</a></> },
        ]} />
      ),
    }} />
  )
}
