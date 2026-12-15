import type { CSSProperties, KeyboardEvent } from "react"

type Props = {
  humidity: number
  active: boolean
  onChange: (active: boolean) => void
}

// 길게 누르면 숨을 부는 것처럼 습도가 오른다 (데모 모드)
export default function BreathButton({ humidity, active, onChange }: Props) {
  const fill = Math.min(1, Math.max(0, (humidity - 30) / 65))

  const onKey = (down: boolean) => (event: KeyboardEvent) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault()
      if (!event.repeat) onChange(down)
    }
  }

  return (
    <button
      type="button"
      className="breath"
      data-active={active}
      style={{ "--fill": fill } as CSSProperties}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        onChange(true)
      }}
      onPointerUp={() => onChange(false)}
      onPointerCancel={() => onChange(false)}
      onKeyDown={onKey(true)}
      onKeyUp={onKey(false)}
      onContextMenu={(event) => event.preventDefault()}
      aria-pressed={active}
    >
      <span className="breath-ring" aria-hidden="true" />
      <span className="breath-label">숨 불기</span>
      <span className="breath-hint">길게 누르기</span>
    </button>
  )
}
