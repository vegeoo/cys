import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"

type Props = {
  src: string // 조명 실물 렌더 (배경을 지운 사진)
  onOpen: () => void // 짧게 누르기: 카드 열기
  onBreath: (active: boolean) => void // 길게 누르기: 숨 불기
  label: string
}

const HOLD_MS = 220

// 실물 조명 렌더. 볕(--light)이 강할수록 패널 안쪽이 초록 빛으로 밝아진다.
export default function LampPhoto({ src, onOpen, onBreath, label }: Props) {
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

  const mask = { maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` } as CSSProperties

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
      <img className="l-photo" src={src} alt="" draggable={false} />
      <div className="l-light" style={mask} />
      <span className="l-panel-hint" aria-hidden="true">Click the panel</span>
    </div>
  )
}
