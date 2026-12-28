import { useSite } from '../SiteContext.jsx'
import { Reveal } from '../Reveal.jsx'
import { Block, InfoTable, SectionPage } from '../SubPage.jsx'

export default function Training() {
  const { lead, degree, academic } = useSite().training
  return (
    <SectionPage path="/training" image="/images/training.webp" lead={lead} sections={{
      degree: () => (
        <>
          <Reveal>
            <p className="statement">{degree.name}</p>
            <p className="lead">{degree.text}</p>
          </Reveal>
          <Block title="과정 개요">
            <InfoTable rows={degree.overview ?? degree.facts} />
          </Block>
          <Block title="학습 분야">
            <ul className="areas">
              {degree.areas.map((a, i) => <Reveal as="li" key={a.name} delay={(i % 2) * 100}><strong>{a.name}</strong><span>{a.text}</span></Reveal>)}
            </ul>
            <p className="footnote">{degree.areasNote}</p>
          </Block>
        </>
      ),
      academic: () => (
        <>
          <InfoTable rows={academic.rows.map((r) => ({ label: r.label, value: r.text }))} />
          <p className="footnote">
            {academic.note} <a href={academic.officialUrl} target="_blank" rel="noreferrer">수원대학교 학사안내 보기</a>
          </p>
        </>
      ),
    }} />
  )
}
