import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import { usePanelTiming } from "../lib/useLamp"

// 렌더 사진 안의 영역 (%): x, y, 너비, 높이
type Rect = readonly [number, number, number, number]

export type LampFace = {
  src: string // 이 면을 정면에서 찍은 실물 렌더
  panel: Rect // 앞 패널 영역 → 패널 면의 질감
  tray: Rect // 받침 앞면 영역 → 받침 옆면의 질감
}

type Props = {
  faces: readonly LampFace[]
  panels: readonly number[] // 패널 1~4 열림 0~1
  active: number // 지금 앞을 보는 면
  onOpen: () => void // 짧게 누르기: 카드 열기
  onBreath: (active: boolean) => void // 길게 누르기: 숨 불기
  label: string
}

const HOLD_MS = 220
const SIDES = [0, 1, 2, 3]

// 렌더 사진의 일부를 잘라 면의 질감으로 쓴다
function Crop({ src, rect }: { src: string; rect: Rect }) {
  const [x, y, w, h] = rect
  return (
    <img
      className="l-tex"
      src={src}
      alt=""
      draggable={false}
      style={{
        left: `${(-x / w) * 100}%`,
        top: `${(-y / h) * 100}%`,
        width: `${(100 / w) * 100}%`,
        height: `${(100 / h) * 100}%`,
      }}
    />
  )
}

// 실물 렌더로 질감을 입힌 3D 조명. 스크롤(--p)에 따라 실제로 돌아가고, 패널은 습할수록 위쪽이 열린다.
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

  const k = (i: number) => ({ "--k": i }) as CSSProperties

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
      <div className="rig">
        {/* 윗판과 알루미늄 프레임 */}
        <div className="l-plate" />
        {SIDES.map((i) => (
          <div key={`top${i}`} className="l-part" style={k(i)}>
            <div className="l-plate-edge" />
            <div className="l-post" />
            <div className="l-bar" />
          </div>
        ))}

        {/* 안쪽 그린 아크릴 (패널이 열리면 보인다) */}
        {SIDES.map((i) => (
          <div key={`core${i}`} className="l-core" style={k(i)} />
        ))}

        {/* 패널 4장: 각 면의 렌더를 질감으로 쓴다 */}
        {faces.map((face, i) => (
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
              <Crop src={face.src} rect={face.panel} />
              <span className="l-panel-light" />
              <span className="l-shade" />
              <span className="l-num">{String(i + 1).padStart(2, "0")}</span>
            </div>
          </div>
        ))}

        {/* 기둥 */}
        {SIDES.map((i) => (
          <div key={`stem${i}`} className="l-stem" style={k(i)} />
        ))}

        {/* 받침: 윗면, 옆면(렌더 질감), 서보 4개 */}
        <div className="l-tray-top" />
        {faces.map((face, i) => (
          <div key={`tray${i}`} className="l-tray-side" style={k(i)}>
            <Crop src={face.src} rect={face.tray} />
            <span className="l-shade" />
          </div>
        ))}
        {SIDES.map((i) => (
          <div key={`servo${i}`} className="l-servo" style={k(i)}>
            <span className="s-front" />
            <span className="s-back" />
            <span className="s-left" />
            <span className="s-right" />
            <span className="s-top" />
            <span className="s-drum" />
          </div>
        ))}
      </div>
      <span className="l-panel-hint" aria-hidden="true">Click the panel</span>
    </div>
  )
}
