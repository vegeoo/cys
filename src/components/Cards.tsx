import { useLayoutEffect, useRef, type CSSProperties } from "react"
import type { Card, Category, LiveKey, Visual } from "../product"
import type { LampState } from "../lib/lamp"

type Live = Record<LiveKey, number> // 0~1

const SWATCHES = ["--mist", "--frost", "--fog", "--sage", "--leaf", "--moss", "--glow", "--alloy"]

function CardVisual({ visual, live }: { visual: Visual; live: Live }) {
  switch (visual) {
    case "gauge":
      return (
        <div className="v-gauge" style={{ "--v": live.humidity } as CSSProperties}>
          <span />
        </div>
      )
    case "orb":
      return <div className="v-orb" style={{ "--v": live.light } as CSSProperties} />
    case "panels":
      return (
        <div className="v-panels" style={{ "--v": live.air } as CSSProperties}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} />
          ))}
        </div>
      )
    case "colors":
      return (
        <div className="v-colors">
          {SWATCHES.map((token) => (
            <span key={token} style={{ background: `var(${token})` }} />
          ))}
        </div>
      )
    case "type":
      return (
        <div className="v-type">
          <span className="v-type-display">Aa</span>
          <span className="v-type-mono">Aa</span>
          <span className="v-type-kr">가</span>
        </div>
      )
    case "spacing":
      return (
        <div className="v-spacing">
          {[4, 8, 16, 24, 32, 48, 64].map((n) => (
            <span key={n} style={{ height: `${n}px` }} />
          ))}
        </div>
      )
    case "lamp":
      return (
        <div className="v-lamp" style={{ "--v": live.light } as CSSProperties}>
          <span className="v-lamp-body" />
          <span className="v-lamp-cap" />
        </div>
      )
    case "laundry":
      return (
        <div className="v-scene v-laundry">
          {[0, 1, 2].map((i) => (
            <span key={i} />
          ))}
        </div>
      )
    case "states":
      return (
        <div className="v-states">
          {[0, 0.06, 1, 0.3].map((v, i) => (
            <span key={i} style={{ "--v": v } as CSSProperties} />
          ))}
        </div>
      )
    default:
      return <div className={`v-scene v-${visual}`} />
  }
}

function liveText(key: LiveKey, live: Live) {
  const pct = `${Math.round(live[key] * 100)}%`
  if (key === "humidity") return `RH ${pct}`
  if (key === "light") return `LIGHT ${pct}`
  return `OPEN ${pct}`
}

type Props = {
  category: Category | null
  state: LampState
  light: number
  onClose: () => void
}

export default function Cards({ category, state, light, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!category || !dialog) return
    const previousFocus = document.activeElement
    dialog.showModal()
    closeRef.current?.focus({ preventScroll: true })
    document.documentElement.classList.add("is-locked")

    return () => {
      dialog.close()
      document.documentElement.classList.remove("is-locked")
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true })
    }
  }, [category])

  if (!category) return null

  const live: Live = {
    humidity: (state.humidity ?? 0) / 100,
    light,
    air: state.panels.reduce((a, b) => a + b, 0) / 4,
  }

  return (
    <dialog
      ref={dialogRef}
      className="deck"
      aria-label={`${category.title} 카드`}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className="deck-backdrop" aria-hidden="true" onClick={onClose} />
      <div className="deck-shell">
        <button type="button" ref={closeRef} className="deck-close" aria-label="상세정보 전체 닫기" onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </button>
        <div className="deck-row" role="region" aria-label="상세정보 카드 목록" tabIndex={0}>
        {category.cards.map((card: Card, i) => {
          const dot = card.live ? live[card.live] : card.dot
          return (
            <article className="ticket" key={card.code} style={{ "--i": i } as CSSProperties}>
              <div className="ticket-top">
                <CardVisual visual={card.visual} live={live} />
              </div>
              <span className="ticket-bar" aria-hidden="true" />
              <div className="ticket-body">
                <h3 className="ticket-code">{card.code}</h3>
                <p className="ticket-meta">
                  <span>{card.tag}</span>
                  <span>{card.live ? liveText(card.live, live) : card.meta}</span>
                </p>
                <div className="ticket-line" style={{ "--dot": dot } as CSSProperties}>
                  <span />
                </div>
                <p className="ticket-text">{card.body}</p>
                {card.rows && (
                  <dl className="ticket-rows">
                    {card.rows.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <p className="ticket-foot">{card.foot}</p>
              </div>
            </article>
          )
        })}
        </div>
      </div>
    </dialog>
  )
}
