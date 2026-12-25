import { useSite } from '../SiteContext.jsx'
import { Reveal } from '../Reveal.jsx'
import { Facts } from '../Facts.jsx'
import { Section, SubPage } from '../SubPage.jsx'

export default function Training() {
  const { degree, academic } = useSite().training
  return (
    <SubPage path="/training" image="/images/training.webp" lead="반도체 산업과 경영을 함께 배우는 석사학위과정입니다.">
      <Section id="degree" title="석사학위과정">
        <Reveal>
          <p className="statement">{degree.name}</p>
          <p className="lead">{degree.text}</p>
        </Reveal>
        <Reveal><Facts items={degree.facts} /></Reveal>
        <h3 className="subTitle">학습 분야</h3>
        <ul className="areas">
          {degree.areas.map((a, i) => <Reveal as="li" key={a.name} delay={(i % 2) * 100}><strong>{a.name}</strong><span>{a.text}</span></Reveal>)}
        </ul>
        <p className="footnote">{degree.areasNote}</p>
      </Section>
      <Section id="academic" title="학사제도 안내" tone="sec--pale">
        <dl className="rows rows--first">
          {academic.rows.map((r) => <Reveal key={r.label}><dt>{r.label}</dt><dd>{r.text}</dd></Reveal>)}
        </dl>
        <p className="footnote">
          {academic.note} <a href={academic.officialUrl} target="_blank" rel="noreferrer">수원대학교 학사안내 보기</a>
        </p>
      </Section>
    </SubPage>
  )
}
