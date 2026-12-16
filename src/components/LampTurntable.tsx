import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import { usePanelTiming } from "../lib/useLamp"

type Props = {
  panels: readonly number[] // 패널 1~4 열림 0~1
  active: number // 지금 앞을 보는 면
  onOpen: () => void // 짧게 누르기: 카드 열기
  onBreath: (active: boolean) => void // 길게 누르기: 숨 불기
  label: string
}

const HOLD_MS = 220
const SIDES = [0, 1, 2, 3]
// 원본 렌더에서 가져온 두 면의 나사 위치.
const PANEL_FASTENERS = [
  [[175, 305], [176, 415]],
  [[193, 294], [198, 400]],
] as const

const BOX_FACES = ["front", "back", "left", "right", "top", "bottom"]
const CORNERS = [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const

function FrameProfile({ part, style }: { part: string; style?: CSSProperties }) {
  return (
    <div className={`l-profile l-profile--${part}`} style={style}>
      {BOX_FACES.map((face) => <span className={`l-profile-face l-profile-face--${face}`} key={face} />)}
    </div>
  )
}

// 스크롤(--p)에 따라 돌아가는 3D 조명. 패널은 습할수록 위쪽이 열린다.
export default function LampTurntable({ panels, active, onOpen, onBreath, label }: Props) {
  const timing = usePanelTiming(panels)
  const holdTimer = useRef<number | null>(null)
  const holding = useRef(false)
  const lampRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLSpanElement>(null)
  const panelCenters = useRef<(HTMLSpanElement | null)[]>([])

  useLayoutEffect(() => {
    const lamp = lampRef.current
    const hint = hintRef.current
    const panelCenter = panelCenters.current[active]
    if (!lamp || !hint || !panelCenter) return

    let frame = 0
    let previous = ""
    const placeHint = () => {
      frame = 0
      const left = panelCenter.getBoundingClientRect().left - lamp.getBoundingClientRect().left
      const position = `${left.toFixed(2)}px`
      if (position !== previous) {
        hint.style.setProperty("--panel-hint-x", position)
        previous = position
      }
      if (lamp.matches(":hover, :focus-visible")) frame = requestAnimationFrame(placeHint)
    }
    const refresh = () => {
      if (!frame) frame = requestAnimationFrame(placeHint)
    }
    placeHint()
    lamp.addEventListener("pointerenter", refresh)
    lamp.addEventListener("focus", refresh)
    return () => {
      cancelAnimationFrame(frame)
      lamp.removeEventListener("pointerenter", refresh)
      lamp.removeEventListener("focus", refresh)
    }
  }, [active])

  const start = () => {
    holding.current = false
    holdTimer.current = window.setTimeout(() => {
      holding.current = true
      onBreath(true)
    }, HOLD_MS)
  }

  const end = (open: boolean) => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current)
    holdTimer.current = null
    if (holding.current) {
      onBreath(false)
      holding.current = false
    } else if (open) {
      onOpen()
    }
  }

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    start()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") onOpen()
    if (event.key === " " && !event.repeat) {
      event.preventDefault()
      holding.current = true
      onBreath(true)
    }
  }

  const onKeyUp = (event: KeyboardEvent) => {
    if (event.key === " ") {
      holding.current = false
      onBreath(false)
    }
  }

  const k = (i: number) => ({ "--k": i }) as CSSProperties

  return (
    <div
      ref={lampRef}
      className="lamp3d"
      role="button"
      tabIndex={0}
      aria-label={label}
      onPointerDown={onPointerDown}
      onPointerUp={() => end(true)}
      onPointerCancel={() => end(false)}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className="l-float-shadow" aria-hidden="true" />
      <div className="l-glow" aria-hidden="true" />
      <div className="rig" aria-hidden="true">
        {/* 윗판과 알루미늄 프레임 */}
        <FrameProfile part="lid" />
        {CORNERS.map(([x, z]) => {
          const position = { "--x": x, "--z": z } as CSSProperties
          return (
            <FrameProfile key={`${x}:${z}`} part="post" style={position} />
          )
        })}
        {SIDES.map((i) => (
          <FrameProfile key={`rail${i}`} part="rail" style={k(i)} />
        ))}

        {/* 안쪽 그린 아크릴 (패널이 열리면 보인다) */}
        {SIDES.map((i) => (
          <div key={`core${i}`} className="l-core" style={k(i)} />
        ))}

        {/* 외부 패널과 나사 */}
        {SIDES.map((i) => (
          <div key={`face${i}`} className={i === active ? "l-face is-active" : "l-face"} style={k(i)}>
            <div
              className="l-panel"
              style={
                {
                  "--open": panels[i] ?? 0,
                  "--panel-ms": `${timing[i]?.ms ?? 0}ms`,
                  "--panel-delay": `${timing[i]?.delay ?? 0}ms`,
                } as CSSProperties
              }
            >
              <span className="l-panel-center" ref={(node) => { panelCenters.current[i] = node }} />
              <svg className="l-panel-surface" viewBox="0 0 380 590" preserveAspectRatio="none">
                {PANEL_FASTENERS[i % 2].map(([x, y]) => (
                  <g key={y} transform={`translate(${x} ${y})`}>
                    <circle r="10" fill="#a6ada8" stroke="#828c86" strokeWidth="1.25" />
                    <path d="M-4 0h8M0-4v8" stroke="#58635c" strokeWidth="1.8" strokeLinecap="round" />
                  </g>
                ))}
              </svg>
              <span className="l-panel-light" />
              <span className="l-shade" />
              <span className="l-num">{String(i + 1).padStart(2, "0")}</span>
            </div>
          </div>
        ))}

        {/* 받침 안쪽에 맞물리는 하부 기둥 */}
        {CORNERS.map(([x, z]) => (
          <FrameProfile key={`foot${x}:${z}`} part="stem" style={{ "--x": x, "--z": z } as CSSProperties} />
        ))}
        <FrameProfile part="base" />
      </div>
      <span ref={hintRef} className="l-panel-hint" aria-hidden="true">Click the panel</span>
    </div>
  )
}
