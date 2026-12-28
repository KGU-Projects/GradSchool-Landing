import { useSite } from '../SiteContext.jsx'
import { Reveal } from '../Reveal.jsx'
import { Block, InfoTable, SectionPage } from '../SubPage.jsx'
import { SystemParts } from '../SystemParts.jsx'

export default function WorkLearning() {
  const { lead, vision, system } = useSite().dual
  return (
    <SectionPage path="/work-learning" image="/images/work-learning.webp" lead={lead} sections={{
      vision: () => (
        <>
          <Reveal>
            <p className="statement">{vision.title}</p>
            <p className="lead">{vision.text}</p>
          </Reveal>
          <div className="goals">
            {vision.goals.map((g, i) => <Reveal as="p" key={g.who} delay={i * 120}><strong>{g.who}</strong>{g.text}</Reveal>)}
          </div>
        </>
      ),
      system: () => (
        <>
          <Reveal as="p" className="lead">{system.text}</Reveal>
          <SystemParts />
          {system.pbl && (
            <Block title={system.pbl.title}>
              <ol className="pbl">
                {system.pbl.steps.map((s, i) => (
                  <Reveal as="li" key={s.name} delay={i * 100}><span>{i + 1}단계</span><strong>{s.name}</strong><p>{s.text}</p></Reveal>
                ))}
              </ol>
              <p className="pbl__out"><strong>기대성과</strong>{system.pbl.outcomes.map((o) => <span key={o}>{o}</span>)}</p>
            </Block>
          )}
          <Block title="참여 주체별 역할">
            <InfoTable rows={system.roles.map((r) => ({ label: r.who, value: r.text }))} />
          </Block>
        </>
      ),
    }} />
  )
}
