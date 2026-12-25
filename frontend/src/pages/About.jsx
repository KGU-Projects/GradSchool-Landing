import { useSite } from '../SiteContext.jsx'
import { Reveal } from '../Reveal.jsx'
import { Section, SubPage } from '../SubPage.jsx'

export default function About() {
  const { center, site } = useSite()
  const { greeting, organization: org, location } = center
  return (
    <SubPage path="/about" image="/images/about.webp" lead="기업의 현장훈련과 대학원 교육을 잇는 센터입니다.">
      <Section id="greeting" title="인사말">
        <div className="split">
          <Reveal className="prose">
            <p className="prose__lead">{greeting.title}</p>
            {greeting.paragraphs.map((p) => <p key={p}>{p}</p>)}
            <p className="prose__sign">{greeting.sign}</p>
          </Reveal>
          <Reveal delay={150}><img className="photo" src="/images/greeting.webp" alt="수원대학교 고운첨단과학기술연구원 건물" loading="lazy" /></Reveal>
        </div>
      </Section>
      <Section id="organization" title="조직도" tone="sec--pale">
        <Reveal className="org">
          <p className="org__box">{org.top}</p>
          <p className="org__box org__box--main">{org.center}</p>
          <ul className="org__units">
            {org.units.map((u) => (
              <li key={u.name}>
                <h3>{u.name}</h3>
                <ul>{u.items.map((t) => <li key={t}>{t}</li>)}</ul>
              </li>
            ))}
          </ul>
        </Reveal>
        <p className="footnote">{org.note}</p>
      </Section>
      <Section id="location" title="찾아오시는 길">
        <p className="address">{site.address}<br />대학원 교학과 {site.tel}</p>
        <iframe
          className="map" title="수원대학교 위치 지도" loading="lazy" allowFullScreen
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3177.622213747533!2d126.97474781525938!3d37.209201679866304!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x357b4194c1fde71b%3A0x9c8c0557c0b06b1d!2z6rK96riw64-EIO2ZlOyEseyLnCDrtInri7TsnY0g7JmA7Jqw7JWI6ri4IDE3!5e0!3m2!1sko!2skr!4v1629262183501!5m2!1sko!2skr"
        />
        <dl className="rows">
          {location.routes.map((r) => <Reveal key={r.name}><dt>{r.name}</dt><dd>{r.text}</dd></Reveal>)}
        </dl>
        <p className="footnote"><a href={location.officialUrl} target="_blank" rel="noreferrer">통학버스와 전체 경로를 수원대학교 홈페이지에서 보기</a></p>
        <h3 className="subTitle">교내 약도</h3>
        <a href="/images/campus-map.jpg" target="_blank" rel="noreferrer" className="campus">
          <img src="/images/campus-map.jpg" alt="수원대학교 캠퍼스 약도. 대학원 교학과는 1번 인문사회융합대학 109호에 있습니다." loading="lazy" width="1200" height="900" />
        </a>
        <p className="footnote">대학원 교학과는 정문에서 가까운 1번 인문사회융합대학 109호에 있습니다. 약도를 누르면 크게 볼 수 있습니다.</p>
      </Section>
    </SubPage>
  )
}
