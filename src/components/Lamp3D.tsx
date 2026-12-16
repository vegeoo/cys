import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import { usePanelTiming } from "../lib/useLamp"

type Props = {
  panels: readonly number[] // 패널 1~4 열림 0~1
  active: number // 지금 앞을 보는 패널
  onOpen: () => void // 짧게 누르기: 카드 열기
  onBreath?: (active: boolean) => void // 데모에서 길게 누르면 습도 상승
  label: string
}

const HOLD_MS = 220

// 네 면이 젖빛 아크릴 패널인 조명. 스크롤하면(--p) 90°씩 돌아 패널이 하나씩 앞으로 온다.
export default function Lamp3D({ panels, active, onOpen, onBreath, label }: Props) {
  const timing = usePanelTiming(panels)
  const holdTimer = useRef<number | null>(null)
  const holding = useRef(false)
  const [hoveredPanel, setHoveredPanel] = useState<number | null>(null)

  const start = () => {
    holding.current = false
    if (!onBreath) return
    holdTimer.current = window.setTimeout(() => {
      holding.current = true
      onBreath(true)
    }, HOLD_MS)
  }

  const end = (open: boolean) => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current)
    holdTimer.current = null
    if (holding.current) {
      onBreath?.(false)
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
    if (event.key === "Enter" && !event.repeat) onOpen()
    if (event.key === " " && !event.repeat) {
      event.preventDefault()
      if (!onBreath) return
      holding.current = true
      onBreath(true)
    }
  }

  const onKeyUp = (event: KeyboardEvent) => {
    if (event.key === " ") {
      if (onBreath) {
        holding.current = false
        onBreath(false)
      } else {
        onOpen()
      }
    }
  }

  return (
    <div
      className="lamp3d"
      role="button"
      tabIndex={0}
      aria-label={label}
      onPointerDown={onPointerDown}
      onPointerUp={() => end(true)}
      onPointerCancel={() => end(false)}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onBlur={() => end(false)}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className="l-glow" />
      <div className="rig">
        <div className="l-plate" />
        {[0, 1, 2, 3].map((k) => (
          <div key={`side${k}`} className="l-side" style={{ "--k": k } as CSSProperties}>
            <div className="l-plate-edge" />
            <div className="l-post" />
            <div className="l-base-edge" />
          </div>
        ))}
        {[0, 1, 2, 3].map((k) => (
          <div key={`inner${k}`} className="l-inner" style={{ "--k": k } as CSSProperties} />
        ))}
        {panels.map((open, i) => (
          <div key={`face${i}`} className={i === active ? "l-face is-active" : "l-face"} style={{ "--k": i } as CSSProperties}>
            <div
              className="l-panel"
              data-hovered={hoveredPanel === i}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setHoveredPanel(i)
              }}
              onPointerLeave={() => setHoveredPanel((current) => current === i ? null : current)}
              style={
                {
                  "--open": open,
                  "--panel-ms": `${timing[i].ms}ms`,
                  "--panel-delay": `${timing[i].delay}ms`,
                } as CSSProperties
              }
            >
              <span className="l-knot" />
              <span className="l-hinge" />
              <span className="l-panel-hint" aria-hidden="true">상세정보</span>
            </div>
          </div>
        ))}
        <div className="l-stem" />
        <div className="l-stem is-cross" />
        <div className="l-base" />
      </div>
    </div>
  )
}
