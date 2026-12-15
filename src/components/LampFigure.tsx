import type { CSSProperties } from "react"
import { usePanelTiming } from "../lib/useLamp"

type Props = {
  panels: readonly number[] // 0~1, 패널 1~4 (정면, 오른쪽, 뒤, 왼쪽)
  size?: number
  label: string
}

// 실제 조명을 정면에서 본 모습: 위판, 알루미늄 기둥, 그린 아크릴 속 빛, 젖빛 패널, 받침
export default function LampFigure({ panels, size, label }: Props) {
  const timing = usePanelTiming(panels)

  const panelStyle = (index: number): CSSProperties =>
    ({
      "--open": panels[index],
      "--panel-ms": `${timing[index].ms}ms`,
      "--panel-delay": `${timing[index].delay}ms`,
    }) as CSSProperties

  return (
    <div className="lamp" style={size ? ({ "--size": size } as CSSProperties) : undefined} role="img" aria-label={label}>
      <div className="lamp-plate" />
      <div className="lamp-post is-left" />
      <div className="lamp-post is-right" />
      <div className="lamp-core" />
      <div className="lamp-panel is-left" style={panelStyle(3)} />
      <div className="lamp-panel is-right" style={panelStyle(1)} />
      <div className="lamp-panel is-front" style={panelStyle(0)}>
        <span className="lamp-knot" />
        <span className="lamp-hinge" />
      </div>
      <div className="lamp-stem" />
      <div className="lamp-base" />
    </div>
  )
}
