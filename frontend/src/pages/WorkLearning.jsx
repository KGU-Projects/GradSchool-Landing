import { useSite } from '../SiteContext.jsx'
import { Reveal } from '../Reveal.jsx'
import { Section, SubPage } from '../SubPage.jsx'
import { SystemParts } from '../SystemParts.jsx'

export default function WorkLearning() {
  const { vision, system } = useSite().dual
  return (
    <SubPage path="/work-learning" image="/images/work-learning.webp" lead="일하면서 배우고, 배운 것을 현장에서 검증합니다.">
      <Section id="vision" title="비전 및 목표">
        <Reveal>
          <p className="statement">{vision.title}</p>
          <p className="lead">{vision.text}</p>
        </Reveal>
        <div className="goals">
          {vision.goals.map((g, i) => <Reveal as="p" key={g.who} delay={i * 120}><strong>{g.who}</strong>{g.text}</Reveal>)}
        </div>
      </Section>
      <Section id="system" title="운영체계" tone="sec--pale">
        <Reveal as="p" className="lead">{system.text}</Reveal>
        <SystemParts />
        <dl className="rows">
          {system.roles.map((r) => <Reveal key={r.who}><dt>{r.who}</dt><dd>{r.text}</dd></Reveal>)}
        </dl>
      </Section>
    </SubPage>
  )
}
