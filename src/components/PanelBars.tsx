import type { CSSProperties } from "react"
import { usePanelTiming } from "../lib/useLamp"

// 패널 1~4의 열림 정도. 실제 조명과 같은 순서, 같은 속도로 채워진다.
export default function PanelBars({ panels }: { panels: readonly number[] }) {
  const timing = usePanelTiming(panels)
  return (
    <div className="panel-bars" aria-label="패널별 열림">
      {panels.map((open, i) => (
        <div className="panel-bar" key={i}>
          <span>패널 {i + 1}</span>
          <span className="panel-track">
            <span
              className="panel-fill"
              style={
                {
                  display: "block",
                  "--open": open,
                  "--panel-ms": `${timing[i].ms}ms`,
                  "--panel-delay": `${timing[i].delay}ms`,
                } as CSSProperties
              }
            />
          </span>
        </div>
      ))}
    </div>
  )
}
