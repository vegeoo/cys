import { useLayoutEffect, useRef, type CSSProperties } from "react"
import type { Category, Detail } from "../product"
import { HW, type LampState, type Source } from "../lib/lamp"

type Props = {
  category: Category | null
  state: LampState
  source: Source
  hasReadings: boolean
  onClose: () => void
}

function CardVisual({ visual, brightness }: { visual: Detail["visual"]; brightness: number }) {
  if (visual === "light") {
    return <div className="ticket-light" style={{ "--value": brightness } as CSSProperties} />
  }
  if (visual === "materials") {
    return <div className="ticket-materials"><span /><span /><span /></div>
  }
  if (visual === "bloom") {
    return <div className="ticket-bloom"><span /><span /></div>
  }
  if (visual === "type") return <div className="ticket-type">Aa 볕</div>

  const drawings = {
    lamp: <><path d="M36 22h48l9 8H27zM30 32v36m60-36v36M27 70h66l-9 8H36z" /><path className="sketch-fill" d="M41 35h38v32H41z" /><path d="M60 40v22" /></>,
    sensor: <><rect x="43" y="23" width="34" height="44" rx="2" className="sketch-fill" /><path d="M50 31h20m-20 6h20m-20 6h20m-20 6h20m-20 6h20M48 68v9m8-9v9m8-9v9m8-9v9" /></>,
    panels: <><path className="sketch-fill" d="M27 36h15v34H27zM45 33l14 3v34H45zM62 29l14 7v34H62zM79 25l14 11v34H79z" /><path d="M24 70h72" /></>,
    laundry: <><path d="M19 25q41 13 82 0" /><path className="sketch-fill" d="M29 29l24 4-4 40-24-4zM63 32l27-4 4 33-28 4z" /></>,
    rain: <><path className="sketch-fill" d="M33 23h54v54H33z" /><path d="M60 24v52M34 50h52m-41-18-5 9m13 15-5 9m30-34-5 9m3 15-5 9" /></>,
    steam: <><path d="M29 78h62M78 78V24H48v54m23-24h1M35 64c-13-11 12-14 0-26m-12 17c-11-10 11-14 0-24" /></>,
    frame: <><path className="sketch-fill" d="M35 32l43-9 14 11-40 10zM35 32v36l17 12V44m0 36 40-11V34M78 23v11" /><path d="M35 68l43-10 14 11" /></>,
    drive: <><rect x="27" y="35" width="42" height="32" rx="2" className="sketch-fill" /><circle cx="68" cy="48" r="12" /><circle cx="68" cy="48" r="5" /><path d="M68 36h23v40M22 44h5m-5 14h5" /></>,
  }
  return <svg className="ticket-sketch" viewBox="0 0 120 100" fill="none">{drawings[visual]}</svg>
}

export default function DetailSheet({ category, state, source, hasReadings, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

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

  const model = source !== "usb"
  const readings = {
    humidity: state.humidity === null ? null : `${source === "demo" ? "데모 습도" : "측정 습도"} ${Math.round(state.humidity)}%`,
    light: `${model ? "모형의 밝기" : "LED 밝기"} ${Math.round(state.brightness / HW.maxBrightness * 100)}%`,
    air: model
      ? `모형의 목표 열림 ${Math.round(state.level * 100)}%`
      : `패널 평균 열림 ${Math.round(state.panels.reduce((a, b) => a + b, 0) * 25)}%`,
  }

  return (
    <dialog
      ref={dialogRef}
      className="deck"
      aria-label={`${category.title} 상세정보`}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className="deck-backdrop" aria-hidden="true" onClick={onClose} />
      <div className="deck-shell">
        <button type="button" ref={closeRef} className="deck-close" aria-label="상세정보 닫기" onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </button>
        <div className="deck-row" role="region" aria-label="상세정보 카드 목록" tabIndex={0}>
          {category.details.map(({ title, visual, body, rows, reading }, i) => (
            <article className="ticket" key={title} style={{ "--i": i } as CSSProperties} aria-labelledby={`detail-title-${i}`}>
              <div className="ticket-top" aria-hidden="true">
                <CardVisual visual={visual} brightness={reading === "light" && hasReadings ? state.brightness / HW.maxBrightness : 0.5} />
              </div>
              <div className="ticket-bar" aria-hidden="true" />
              <div className="ticket-body" tabIndex={0} aria-labelledby={`detail-title-${i}`}>
                <h2 id={`detail-title-${i}`}>{title}</h2>
                {reading && hasReadings && readings[reading] && <p className="ticket-reading">{readings[reading]}</p>}
                {body && <p className="ticket-text">{body}</p>}
                {rows && (
                  <dl className="ticket-rows">
                    {rows.map(([name, value]) => (
                      <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
                    ))}
                  </dl>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </dialog>
  )
}
