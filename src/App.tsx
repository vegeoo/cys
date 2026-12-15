import type { CSSProperties } from "react"
import Atmosphere from "./components/Atmosphere"
import LampFigure from "./components/LampFigure"
import LivePanel from "./components/LivePanel"
import { COLOR_TOKENS, MOTION_TOKENS, SPACE_TOKENS, TYPE_TOKENS } from "./designTokens"
import { HW } from "./lib/lamp"
import { useLamp } from "./lib/useLamp"
import { KEYWORDS, PRODUCT, SCENARIOS, SPECS, STATES } from "./product"

const media = (file: string) => `${import.meta.env.BASE_URL}media/${file}`

const STATE_FIGURES: Record<string, { panels: number[]; light: number; power: boolean }> = {
  off: { panels: [0, 0, 0, 0], light: 0, power: false },
  idle: { panels: [0, 0, 0, 0], light: 0.06, power: true },
  humid: { panels: [1, 1, 1, 1], light: 1, power: true },
  dry: { panels: [0.25, 0.25, 0.25, 0.25], light: 0.25, power: true },
}

export default function App() {
  const lamp = useLamp()
  const { state } = lamp
  const light = state.power ? Math.max(0.06, state.brightness / HW.maxBrightness) : 0

  const currentState = !state.power
    ? "off"
    : lamp.autoClosed
      ? "dry"
      : state.level > 0
        ? "humid"
        : "idle"

  const liveValue = {
    sense: state.humidity === null ? "–" : `${Math.round(state.humidity)}%`,
    light: `${Math.round(light * (state.power ? 100 : 0))}%`,
    air: `${Math.round((state.panels.reduce((a, b) => a + b, 0) / 4) * 100)}%`,
  } as const

  return (
    <div
      className="page"
      data-power={state.power ? "on" : "off"}
      style={{ "--light": light } as CSSProperties}
    >
      <Atmosphere />

      <nav className="nav glass" aria-label="페이지 메뉴">
        <a className="nav-brand" href="#top">
          {PRODUCT.name}
        </a>
        <a href="#concept">컨셉</a>
        <a href="#states">작동</a>
        <a href="#scenes">사용 장면</a>
        <a href="#specs">사양</a>
        <a href="#design">디자인 시스템</a>
      </nav>

      <div className="content">
        <header id="top" className="hero wrap">
          <div>
            <h1 className="hero-name">
              {PRODUCT.name}
              <span className="hero-latin">{PRODUCT.latin}</span>
            </h1>
            <p className="hero-tagline">{PRODUCT.tagline}</p>
            <p className="hero-summary">{PRODUCT.summary}</p>
          </div>

          <div className="hero-stage">
            <LampFigure
              panels={state.panels}
              label={`조명 그래픽: 밝기 ${Math.round(light * 100)}%, 패널 열림 ${liveValue.air}`}
            />
            <LivePanel lamp={lamp} />
          </div>
        </header>

        <section id="concept" className="section wrap">
          <div className="section-head">
            <h2 className="section-title">젖은 빨래를 볕과 바람에 말리듯</h2>
            <div>
              <p className="section-lead">{PRODUCT.story}</p>
              <p className="note">{PRODUCT.fictionNote}</p>
            </div>
          </div>

          {KEYWORDS.map((keyword) => (
            <article className="keyword" key={keyword.id}>
              <h3 className="keyword-word">
                ({keyword.name})<small>{keyword.english}</small>
              </h3>
              <p>
                <span className="pair-label">조명에서</span>
                {keyword.hardware}
              </p>
              <p>
                <span className="pair-label">화면에서</span>
                {keyword.screen}
              </p>
              <p className="keyword-live" aria-label={`지금 ${keyword.name} 값`}>
                <span className="pair-label">지금</span>
                {liveValue[keyword.id]}
              </p>
            </article>
          ))}
        </section>

        <section id="states" className="section wrap">
          <div className="section-head">
            <h2 className="section-title">조명이 바뀌면 화면도 바뀌어요</h2>
            <p className="section-lead">
              화면은 조명과 같은 값을 받아 같은 순서와 속도로 움직여요. 위의 데모 막대로 습도를 바꾸거나 조명을
              꺼 보면, 지금 상태에 표시가 따라 움직여요.
            </p>
          </div>

          <div className="states">
            {STATES.map((item) => {
              const figure = STATE_FIGURES[item.id]
              const isNow = currentState === item.id
              return (
                <article className="state" key={item.id} aria-current={isNow}>
                  <div
                    className="state-figure"
                    data-power={figure.power ? "on" : "off"}
                    style={{ "--light": figure.light } as CSSProperties}
                  >
                    <LampFigure panels={figure.panels} size={0.42} label={`${item.name} 상태의 조명`} />
                  </div>
                  <h3 className="state-name">
                    {item.name}
                    {isNow && <span className="state-now">지금</span>}
                  </h3>
                  <p>
                    <span className="pair-label">조명</span>
                    {item.hardware}
                  </p>
                  <p>
                    <span className="pair-label">화면</span>
                    {item.screen}
                  </p>
                </article>
              )
            })}
          </div>

          <div className="photos">
            <figure className="photo">
              <img src={media("lamp-closed.jpg")} alt="패널이 닫힌 볕 조명" loading="lazy" />
              <figcaption>맑음: 패널이 닫히고 은은하게 빛나요.</figcaption>
            </figure>
            <figure className="photo">
              <img src={media("lamp-open.jpg")} alt="패널이 열린 볕 조명" loading="lazy" />
              <figcaption>습함: 패널이 열리고 빛이 밝아져요.</figcaption>
            </figure>
            <figure className="photo">
              <video
                src={media("lamp-demo.mp4")}
                poster={media("lamp-demo-poster.jpg")}
                muted
                loop
                playsInline
                autoPlay
                controls
                aria-label="볕 조명이 습기에 반응해 패널을 여는 영상"
              />
              <figcaption>실제 작동 영상: 숨을 불면 패널이 한 장씩 열려요.</figcaption>
            </figure>
          </div>
        </section>

        <section id="scenes" className="section wrap">
          <div className="section-head">
            <h2 className="section-title">눅눅한 순간마다</h2>
            <p className="section-lead">볕은 습기가 생기는 생활 속 장면에서 지금 공기가 어떤지 빛으로 알려 줘요.</p>
          </div>
          <div className="scenes">
            {SCENARIOS.map((scene) => (
              <article className="scene" key={scene.place}>
                <h3 className="scene-place">{scene.place}</h3>
                <p className="scene-time">{scene.time}</p>
                <p>{scene.story}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="specs" className="section wrap">
          <div className="section-head">
            <h2 className="section-title">사양</h2>
            <p className="section-lead">실제로 만든 조명의 부품과 동작 값이에요.</p>
          </div>
          <dl className="specs">
            {SPECS.map((spec) => (
              <div key={spec.label} style={{ display: "contents" }}>
                <dt>{spec.label}</dt>
                <dd>{spec.value || "측정 예정"}</dd>
              </div>
            ))}
          </dl>
          <div className="flow" aria-label="연결 흐름">
            <span className="flow-step glass">습도 센서</span>
            <span className="flow-arrow">→</span>
            <span className="flow-step glass">아두이노</span>
            <span className="flow-arrow">→</span>
            <span className="flow-step glass">빛과 패널</span>
            <span className="flow-arrow">→</span>
            <span className="flow-step glass">노트북 브리지</span>
            <span className="flow-arrow">→</span>
            <span className="flow-step glass">Supabase</span>
            <span className="flow-arrow">→</span>
            <span className="flow-step glass">이 화면</span>
          </div>
        </section>

        <section id="design" className="section wrap">
          <div className="section-head">
            <h2 className="section-title">디자인 시스템</h2>
            <p className="section-lead">
              색은 조명의 재료(젖빛 아크릴, 그린 아크릴, 알루미늄)에서 가져왔고, 움직임은 하드웨어와 같은 시간
              값을 써요. 화면의 모든 색과 글꼴은 아래 토큰만 사용해요.
            </p>
          </div>

          <div className="ds-block">
            <h3 className="ds-title">색</h3>
            <div className="swatches">
              {COLOR_TOKENS.map((color) => (
                <div key={color.token}>
                  <div className="swatch-chip" style={{ background: `var(${color.token})` }} />
                  <p className="swatch-name">{color.name}</p>
                  <p className="swatch-meta">
                    {color.hex} {color.token}
                    <br />
                    {color.role}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="ds-block">
            <h3 className="ds-title">글꼴</h3>
            {TYPE_TOKENS.map((type) => (
              <div className="type-row" key={type.name}>
                <p className="type-meta">
                  {type.name}
                  <br />
                  {type.font}, {type.size}
                </p>
                <p
                  style={{
                    fontFamily: type.serif ? "var(--font-serif)" : "var(--font-sans)",
                    fontSize: `${type.px}px`,
                    fontWeight: type.font.includes("300") ? 300 : type.font.includes("500") ? 500 : 400,
                    lineHeight: 1.3,
                  }}
                >
                  {type.sample}
                </p>
              </div>
            ))}
          </div>

          <div className="ds-block">
            <h3 className="ds-title">간격</h3>
            {SPACE_TOKENS.map((space) => (
              <div className="space-row" key={space}>
                <span style={{ width: "3em" }}>{space}px</span>
                <span className="space-bar" style={{ width: `${space}px` }} />
              </div>
            ))}
          </div>

          <div className="ds-block">
            <h3 className="ds-title">움직임</h3>
            <dl className="specs">
              {MOTION_TOKENS.map((motion) => (
                <div key={motion.token} style={{ display: "contents" }}>
                  <dt>
                    {motion.token}
                    <br />
                    {motion.value}
                  </dt>
                  <dd>{motion.role}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="ds-block">
            <h3 className="ds-title">컴포넌트</h3>
            <dl className="specs">
              <dt>버튼</dt>
              <dd>검은 알약 하나의 모양만 써요. 누르면 무엇이 일어나는지 이름에 적어요. (예: 조명 끄기)</dd>
              <dt>젖빛 유리 면</dt>
              <dd>메뉴, 상태 창, 연결 흐름에 같은 반투명 면을 써요. 젖빛 아크릴 패널에서 가져온 모양이에요.</dd>
              <dt>조명 그래픽</dt>
              <dd>실제 조명의 정면 모습이에요. 히어로와 상태 설명에서 같은 그래픽을 크기만 바꿔 써요.</dd>
              <dt>괄호 키워드</dt>
              <dd>(감지) (볕) (환기)처럼 컨셉 키워드는 언제나 괄호와 큰 명조체로 표시해요.</dd>
            </dl>
          </div>
        </section>

        <footer className="footer">
          <div className="wrap">
            <strong>
              {PRODUCT.name} {PRODUCT.latin}
            </strong>
            {PRODUCT.tagline}
          </div>
        </footer>
      </div>
    </div>
  )
}
