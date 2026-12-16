import { useLayoutEffect, useRef } from "react"
import type { Category } from "../product"
import { HW, type LampState, type Source } from "../lib/lamp"

type Props = {
  category: Category | null
  state: LampState
  source: Source
  hasReadings: boolean
  onClose: () => void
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
      aria-labelledby="detail-title"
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
        <article className="detail-sheet" tabIndex={0} aria-labelledby="detail-title" lang="ko">
          <header>
            <h2 id="detail-title">{category.headline}</h2>
            <p>{category.intro}</p>
          </header>
          {category.details.map(({ title, body, rows, reading }) => (
            <section className="detail-section" key={title}>
              <h3>{title}</h3>
              {body && <p>{body}</p>}
              {reading && hasReadings && readings[reading] && <p className="detail-reading">{readings[reading]}</p>}
              {rows && (
                <dl className="detail-specs">
                  {rows.map(([name, value]) => (
                    <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
                  ))}
                </dl>
              )}
            </section>
          ))}
        </article>
      </div>
    </dialog>
  )
}
