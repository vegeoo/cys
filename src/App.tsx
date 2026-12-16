import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import Cards from "./components/Cards"
import LampTurntable, { type LampFace } from "./components/LampTurntable"
import { HW, type LinkStatus, type Source } from "./lib/lamp"
import { useLamp } from "./lib/useLamp"
import { CATEGORIES, PRODUCT } from "./product"

const media = (file: string) => `${import.meta.env.BASE_URL}media/${file}`

// 1~4면 실물 렌더와, 질감으로 쓸 앞 패널·받침 앞면의 위치(%)
const LAMP_FACES: readonly LampFace[] = [
  { src: media("lamp-1.webp"), panel: [26, 16.6, 43, 48.4], tray: [1.7, 84.1, 96.4, 14.4] },
  { src: media("lamp-2.webp"), panel: [28.4, 19, 43.4, 46.3], tray: [3.7, 84.3, 92.6, 14.2] },
  { src: media("lamp-3.webp"), panel: [31.3, 15.2, 42.6, 48.8], tray: [1, 84.4, 97.9, 14.1] },
  { src: media("lamp-4.webp"), panel: [26.3, 12, 45.4, 47.5], tray: [9.7, 85.3, 80.5, 13.1] },
]

const SOURCES: { id: Source; label: string }[] = [
  { id: "demo", label: "Demo" },
  { id: "cloud", label: "Live" },
  { id: "usb", label: "USB" },
]

function statusText(source: Source, status: LinkStatus) {
  if (source === "demo") return ""
  if (status === "connected") return source === "usb" ? "USB로 연결됐어요" : "실시간 연결됐어요"
  if (status === "connecting") return source === "usb" ? "조명 데이터를 기다리는 중" : "연결하는 중"
  if (status === "unsupported")
    return source === "usb" ? "데스크톱 크롬에서 열어 주세요" : "실시간 연결이 설정되지 않았어요"
  if (status === "cancelled") return "포트를 골라 주세요"
  if (status === "busy") return "아두이노 IDE를 닫고 다시 눌러 주세요"
  if (status === "idle") return "USB 연결이 끊겼어요"
  return "연결에 실패했어요"
}

export default function App() {
  const lamp = useLamp()
  const { state } = lamp
  const light = state.power ? Math.max(0.06, state.brightness / HW.maxBrightness) : 0

  const pageRef = useRef<HTMLDivElement | null>(null)
  const snapRef = useRef<HTMLDivElement | null>(null)
  const lampStageRef = useRef<HTMLDivElement | null>(null)
  const scrollCueRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState(0)
  const [atStart, setAtStart] = useState(true)
  const [openCategory, setOpenCategory] = useState<number | null>(null)

  // 스크롤 한 화면 = 조명 90° 회전 = 다음 카테고리
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const step = snapRef.current?.offsetHeight || window.innerHeight
      const progress = Math.min(CATEGORIES.length - 1, Math.max(0, window.scrollY / step))
      pageRef.current?.style.setProperty("--p", progress.toFixed(4))
      setActive(Math.round(progress))
      setAtStart(window.scrollY <= 8)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  useLayoutEffect(() => {
    const stage = lampStageRef.current
    const cue = scrollCueRef.current
    const title = cue?.parentElement
    if (!atStart || !stage || !cue || !title) return

    const panels = stage.querySelectorAll(".lamp3d")
    let frame = 0
    const placeCue = () => {
      frame = 0
      const titleBounds = title.getBoundingClientRect()
      const y = (titleBounds.top + titleBounds.bottom) / 2
      let rightEdge = 0

      panels.forEach((panel) => {
        const bounds = panel.getBoundingClientRect()
        if (bounds.top <= y && bounds.bottom >= y) rightEdge = Math.max(rightEdge, bounds.right)
      })

      if (rightEdge) {
        cue.style.setProperty("--panel-edge-offset", `${rightEdge - titleBounds.left}px`)
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(placeCue)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(stage)
    observer.observe(title)
    stage.addEventListener("transitionend", schedule)
    window.addEventListener("resize", schedule)
    window.addEventListener("scroll", schedule, { passive: true })
    placeCue()

    return () => {
      observer.disconnect()
      stage.removeEventListener("transitionend", schedule)
      window.removeEventListener("resize", schedule)
      window.removeEventListener("scroll", schedule)
      cancelAnimationFrame(frame)
    }
  }, [atStart])

  const goTo = (index: number) => {
    const step = snapRef.current?.offsetHeight || window.innerHeight
    window.scrollTo({ top: index * step, behavior: "smooth" })
  }

  const closeCards = useCallback(() => setOpenCategory(null), [])
  const category = CATEGORIES[active]
  const hasReadings = lamp.source === "demo" || lamp.status === "connected"
  const readings = [
    { label: "온도", value: hasReadings && state.temperature !== null ? `${state.temperature.toFixed(1)}°C` : null },
    { label: "습도", value: hasReadings && state.humidity !== null ? `${Math.round(state.humidity)}%` : null },
  ]

  return (
    <div
      ref={pageRef}
      className="page"
      data-power={state.power ? "on" : "off"}
      data-deck={openCategory === null ? "closed" : "open"}
      style={{ "--light": light } as CSSProperties}
    >
      {/* 배경: 젖빛 너머의 마른 꽃. 볕이 들수록 또렷해진다 */}
      <div className="bloom" aria-hidden="true">
        <img src={media("bloom.jpg")} alt="" />
      </div>
      <div className="veil" aria-hidden="true" />

      <div className="frame">
        <span className="progress" aria-hidden="true" />

        <nav className="top-nav" aria-label="연결 방식">
          {SOURCES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={lamp.source === item.id}
              onClick={() => lamp.setSource(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <nav className="side-numbers" aria-label="카테고리 번호">
          {CATEGORIES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={`${String(i + 1).padStart(2, "0")} ${item.title}`}
              aria-current={i === active}
              onClick={() => goTo(i)}
            >
              {String(i + 1).padStart(2, "0")}
            </button>
          ))}
        </nav>

        <p className="giant" aria-hidden="true">
          {PRODUCT.latin}.
        </p>

        <div className="stage-lamp" ref={lampStageRef}>
          <LampTurntable
            faces={LAMP_FACES}
            panels={state.panels}
            active={active}
            onOpen={() => setOpenCategory(active)}
            onBreath={lamp.setBreathing}
            label={`${category.title} 패널. 눌러서 카드 열기, 길게 눌러 숨 불기`}
          />
          <p className="stage-hint">
            <span className="stage-touch-hint">{lamp.source === "demo" ? "Tap the panel / " : "Tap the panel"}</span>
            {lamp.source === "demo" ? "Hold to breathe" : null}
          </p>
        </div>

        <div className="stage-title">
          <h1 key={category.id} className="title">
            <button type="button" onClick={() => setOpenCategory(active)}>
              {category.title}.
            </button>
          </h1>
          <dl className="stage-readings" aria-label={lamp.source === "demo" ? "데모 센서 값" : "센서 측정값"}>
            {readings.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value ?? <span aria-label="측정값 없음">—</span>}</dd>
              </div>
            ))}
          </dl>
          {atStart && (
            <div className="scroll-cue" ref={scrollCueRef}>
              <span>scroll</span>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 2.5v10m-4-4 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          )}
        </div>

        <nav className="bottom-nav" aria-label="조명 전원">
          <button type="button" aria-pressed={state.power} onClick={() => !state.power && lamp.togglePower()}>
            On
          </button>
          <span aria-hidden="true">/</span>
          <button type="button" aria-pressed={!state.power} onClick={() => state.power && lamp.togglePower()}>
            Off
          </button>
        </nav>

        <p className="corner-right" aria-live="polite">
          {statusText(lamp.source, lamp.status)}
        </p>
      </div>

      {/* 스크롤 구간: 카테고리마다 한 화면 */}
      <div className="scroller" aria-hidden="true">
        {CATEGORIES.map((item, i) => (
          <div key={item.id} ref={i === 0 ? snapRef : undefined} className="snap" />
        ))}
      </div>

      <Cards
        category={openCategory === null ? null : CATEGORIES[openCategory]}
        state={state}
        light={light}
        onClose={closeCards}
      />
    </div>
  )
}
