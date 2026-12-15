import type { CSSProperties } from "react"
import { KEYWORDS } from "../product"
import type { LampState } from "../lib/lamp"
import { usePanelTiming } from "../lib/useLamp"

// 키워드마다 실제 값으로 움직이는 작은 그래픽
export default function KeywordTiles({ state, light }: { state: LampState; light: number }) {
  const timing = usePanelTiming(state.panels)
  const humidity = state.humidity ?? 0

  return (
    <div className="tiles">
      {KEYWORDS.map((keyword) => (
        <article className="tile" key={keyword.id}>
          <div className="tile-graphic" aria-hidden="true">
            {keyword.id === "sense" && (
              <div className="gauge" style={{ "--fill": humidity / 100 } as CSSProperties}>
                <span className="gauge-fill" />
              </div>
            )}
            {keyword.id === "light" && (
              <div className="orb" style={{ "--orb": light } as CSSProperties} />
            )}
            {keyword.id === "air" && (
              <div className="mini-panels">
                {state.panels.map((open, i) => (
                  <span
                    key={i}
                    className="mini-panel"
                    style={
                      {
                        "--open": open,
                        "--panel-ms": `${timing[i].ms}ms`,
                        "--panel-delay": `${timing[i].delay}ms`,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
            )}
          </div>
          <h3 className="tile-word">({keyword.name})</h3>
          <p className="tile-line">{keyword.line}</p>
          <p className="tile-value">
            {keyword.id === "sense" && `${Math.round(humidity)}%`}
            {keyword.id === "light" && `${Math.round(light * 100)}%`}
            {keyword.id === "air" &&
              `${Math.round((state.panels.reduce((a, b) => a + b, 0) / 4) * 100)}%`}
          </p>
        </article>
      ))}
    </div>
  )
}
