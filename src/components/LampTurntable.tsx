import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import { usePanelTiming } from "../lib/useLamp"

// 앞 패널이 사진 안에서 차지하는 영역 (%): x, y, 너비, 높이
type Rect = readonly [number, number, number, number]

export type LampFace = { src: string; panel: Rect }

type Props = {
  faces: readonly LampFace[] // 1~4면 실물 렌더 (배경 투명, 같은 크기로 맞춤)
  panels: readonly number[] // 패널 1~4 열림 0~1
  active: number // 지금 앞을 보는 면
  onOpen: () => void // 짧게 누르기: 카드 열기
  onBreath: (active: boolean) => void // 길게 누르기: 숨 불기
  label: string
}

const HOLD_MS = 220

// 스크롤(--p)에 따라 1→4면 렌더가 돌아가며 바뀐다. 앞 패널은 습할수록 위쪽이 바깥으로 열린다.
export default function LampTurntable({ faces, panels, active, onOpen, onBreath, label }: Props) {
  const timing = usePanelTiming(panels)
  const holdTimer = useRef<number | null>(null)
  const holding = useRef(false)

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
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className="l-glow" />
      {faces.map((face, i) => {
        const [x, y, w, h] = face.panel
        const mask = { maskImage: `url(${face.src})`, WebkitMaskImage: `url(${face.src})` } as CSSProperties
        return (
          <div
            key={face.src}
            className="l-view"
            data-active={i === active}
            aria-hidden={i !== active}
            style={{ "--i": i } as CSSProperties}
          >
            <img className="l-photo" src={face.src} alt="" draggable={false} />
            <div className="l-light" style={mask} />
            <div
              className="l-door"
              style={
                {
                  left: `${x}%`,
                  top: `${y}%`,
                  width: `${w}%`,
                  height: `${h}%`,
                  "--open": panels[i] ?? 0,
                  "--panel-ms": `${timing[i]?.ms ?? 0}ms`,
                  "--panel-delay": `${timing[i]?.delay ?? 0}ms`,
                } as CSSProperties
              }
            >
              <img
                src={face.src}
                alt=""
                draggable={false}
                style={{
                  left: `${(-x / w) * 100}%`,
                  top: `${(-y / h) * 100}%`,
                  width: `${(100 / w) * 100}%`,
                  height: `${(100 / h) * 100}%`,
                }}
              />
              <span className="l-door-light" />
              <span className="l-num">{String(i + 1).padStart(2, "0")}</span>
            </div>
          </div>
        )
      })}
      <span className="l-panel-hint" aria-hidden="true">Click the panel</span>
    </div>
  )
}
