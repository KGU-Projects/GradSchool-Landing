import { useSite } from '../SiteContext.jsx'
import { Reveal } from '../Reveal.jsx'
import { Block, SectionPage } from '../SubPage.jsx'

export default function About() {
  const { center, site } = useSite()
  const { greeting, organization: org, location } = center
  return (
    <SectionPage path="/about" image="/images/about.webp" lead={center.lead} sections={{
      greeting: () => (
        <div className="split">
          <Reveal className="prose">
            <p className="prose__lead">{greeting.title}</p>
            {greeting.paragraphs.map((p) => <p key={p}>{p}</p>)}
            <p className="prose__sign">{greeting.sign}</p>
          </Reveal>
          <Reveal delay={150}><img className="photo" src="/images/greeting.webp" alt="수원대학교 고운첨단과학기술연구원 건물" loading="lazy" /></Reveal>
        </div>
      ),
      organization: () => (
        <Reveal className="org">
          <p className="org__box org__box--top">{org.top}</p>
          <p className="org__box org__box--grad">{org.graduate}</p>
          <div className="org__branches">
            <div className="org__branch">
              <p className="org__box">{org.dept.name}<small>{org.dept.sub}</small></p>
            </div>
            <div className="org__branch org__branch--center">
              <div className="org__group">
                <div className="org__centerRow">
                  <p className="org__box org__box--center">{org.center}</p>
                  <p className="org__box org__box--committee">{org.committee}</p>
                </div>
                <p className="org__box org__box--main">{org.contract.name}<small>{org.contract.sub}</small></p>
              </div>
            </div>
          </div>
        </Reveal>
      ),
      location: () => (
        <>
          <p className="address">{site.address}<br />대학원 교학과 {site.tel}</p>
          <iframe
            className="map" title="수원대학교 위치 지도" loading="lazy" allowFullScreen
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3177.622213747533!2d126.97474781525938!3d37.209201679866304!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x357b4194c1fde71b%3A0x9c8c0557c0b06b1d!2z6rK96riw64-EIO2ZlOyEseyLnCDrtInri7TsnY0g7JmA7Jqw7JWI6ri4IDE3!5e0!3m2!1sko!2skr!4v1629262183501!5m2!1sko!2skr"
          />
          <Block title="교통편">
            <dl className="rows">
              {location.routes.map((r) => <div key={r.name}><dt>{r.name}</dt><dd>{r.text}</dd></div>)}
            </dl>
            <p className="footnote"><a href={location.officialUrl} target="_blank" rel="noreferrer">통학버스와 전체 경로를 수원대학교 홈페이지에서 보기</a></p>
          </Block>
          <Block title="교내 약도">
            <a href="/images/campus-map.jpg" target="_blank" rel="noreferrer" className="campus">
              <img src="/images/campus-map.jpg" alt="수원대학교 캠퍼스 약도. 대학원 교학과는 1번 인문사회융합대학 109호에 있습니다." loading="lazy" width="1200" height="900" />
            </a>
            {location.campusNote && <p className="footnote">{location.campusNote}</p>}
          </Block>
        </>
      ),
    }} />
  )
}
