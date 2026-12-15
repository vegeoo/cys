import type { CSSProperties } from "react"
import Atmosphere from "./components/Atmosphere"
import BreathButton from "./components/BreathButton"
import KeywordTiles from "./components/KeywordTiles"
import LampDrawing from "./components/LampDrawing"
import LampFigure from "./components/LampFigure"
import LivePanel from "./components/LivePanel"
import { COLOR_TOKENS, SPACE_TOKENS, TYPE_TOKENS } from "./designTokens"
import { HW } from "./lib/lamp"
import { useLamp } from "./lib/useLamp"
import { PRODUCT, SCENARIOS, SPECS, STATES } from "./product"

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
        <a href="#scenes">장면</a>
        <a href="#specs">사양</a>
        <a href="#design">디자인</a>
      </nav>

      <div className="content">
        {/* 첫 화면: 직접 숨을 불어 조명을 움직여 보는 곳 */}
        <header id="top" className="stage">
          <div className="stage-copy">
            <h1 className="stage-name">
              {PRODUCT.name}
              <span className="stage-latin">{PRODUCT.latin}</span>
            </h1>
            <p className="stage-tagline">{PRODUCT.tagline}</p>
          </div>

          <div className="stage-lamp">
            <LampFigure
              panels={state.panels}
              label={`조명 그래픽: 빛 ${Math.round(light * 100)}%`}
            />
            {lamp.source === "demo" ? (
              <BreathButton
                humidity={lamp.demoHumidity}
                active={lamp.breathing}
                onChange={lamp.setBreathing}
              />
            ) : (
              <p className="stage-hint">실제 조명의 센서에 숨을 불어 보세요</p>
            )}
          </div>

          <div className="stage-live">
            <LivePanel lamp={lamp} />
          </div>

          <a className="scroll-cue" href="#concept" aria-label="아래로 이동해 제품 소개 보기">
            <span />
          </a>
        </header>

        <section id="concept" className="section wrap">
          <div className="section-head">
            <h2 className="section-title">{PRODUCT.conceptTitle}</h2>
            <p className="section-lead">{PRODUCT.conceptLine}</p>
          </div>
          <KeywordTiles state={state} light={light} />
        </section>

        <section id="states" className="section wrap">
          <div className="section-head">
            <h2 className="section-title">조명이 바뀌면, 화면도</h2>
          </div>

          <ol className="track">
            {STATES.map((item) => {
              const figure = STATE_FIGURES[item.id]
              const isNow = currentState === item.id
              return (
                <li className="station" key={item.id} aria-current={isNow}>
                  <div
                    className="station-figure"
                    data-power={figure.power ? "on" : "off"}
                    style={{ "--light": figure.light } as CSSProperties}
                  >
                    <LampFigure panels={figure.panels} size={0.36} label={`${item.name} 상태의 조명`} />
                  </div>
                  <span className="station-dot" />
                  <h3 className="station-name">
                    {item.name}
                    {isNow && <span className="station-now">지금</span>}
                  </h3>
                  <p className="station-line">{item.line}</p>
                </li>
              )
            })}
          </ol>

          <div className="gallery">
            <figure className="shot is-video">
              <video
                src={media("lamp-demo.mp4")}
                poster={media("lamp-demo-poster.jpg")}
                muted
                loop
                playsInline
                autoPlay
                aria-label="볕 조명이 습기에 반응해 패널을 여는 영상"
              />
              <figcaption className="shot-tag glass">작동 영상</figcaption>
            </figure>
            <figure className="shot">
              <img src={media("lamp-closed.jpg")} alt="패널이 닫힌 볕 조명" loading="lazy" />
              <figcaption className="shot-tag glass">닫힘</figcaption>
            </figure>
            <figure className="shot">
              <img src={media("lamp-open.jpg")} alt="패널이 열린 볕 조명" loading="lazy" />
              <figcaption className="shot-tag glass">열림</figcaption>
            </figure>
          </div>
        </section>

        <section id="scenes" className="section wrap">
          <div className="section-head">
            <h2 className="section-title">이런 순간에</h2>
          </div>
          <div className="scenes">
            {SCENARIOS.map((scene, i) => (
              <article className={`scene is-${i + 1}`} key={scene.place}>
                <span className="scene-mark" aria-hidden="true">
                  ({scene.mark})
                </span>
                <div className="scene-body">
                  <p className="scene-meta">
                    {scene.time}
                    <span>습도 {scene.humidity}%</span>
                  </p>
                  <h3 className="scene-place">{scene.place}</h3>
                  <p>{scene.line}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="specs" className="section wrap">
          <div className="section-head">
            <h2 className="section-title">사양</h2>
          </div>
          <div className="spec-layout">
            <LampDrawing />
            <dl className="specs">
              {SPECS.map((spec) => (
                <div key={spec.label} style={{ display: "contents" }}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value || "측정 예정"}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="design" className="section wrap">
          <div className="section-head">
            <h2 className="section-title">디자인 시스템</h2>
            <p className="section-lead">조명의 재료에서 가져온 색, 두 가지 글꼴, 4px 단위 간격.</p>
          </div>

          <div className="ds-block">
            <h3 className="ds-title">색</h3>
            <div className="swatches">
              {COLOR_TOKENS.map((color) => (
                <div key={color.token}>
                  <div className="swatch-chip" style={{ background: `var(${color.token})` }} />
                  <p className="swatch-name">{color.name}</p>
                  <p className="swatch-meta">{color.hex}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="ds-grid">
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
          </div>
        </section>

        <footer className="footer">
          <div className="wrap">
            <strong>
              {PRODUCT.name} {PRODUCT.latin}
            </strong>
          </div>
        </footer>
      </div>
    </div>
  )
}
