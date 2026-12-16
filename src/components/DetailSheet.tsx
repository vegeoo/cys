import { useLayoutEffect, useRef, type CSSProperties } from "react"
import { PRODUCT, type Category, type Detail } from "../product"
import { HW, type LampState, type Source } from "../lib/lamp"

type Props = {
  category: Category | null
  state: LampState
  source: Source
  hasReadings: boolean
  onClose: () => void
}

const photoDescriptions: Record<Detail["visual"], string> = {
  lamp: "젖빛 소재와 천 위로 비스듬히 들어오는 햇빛",
  sensor: "통풍구가 난 흰 온습도 센서",
  light: "밝게 빛나는 LED 스트립",
  panels: "겹쳐 놓은 젖빛 아크릴 판",
  laundry: "실내 건조줄에 널어 둔 옷",
  rain: "빗방울이 맺힌 창유리",
  steam: "수증기로 흐려진 유리",
  frame: "알루미늄 프로파일의 단면",
  "led-strip": "둥글게 감아 놓은 LED 스트립",
  drive: "서보모터와 실을 감은 실패",
  controller: "보드와 온습도 센서를 나란히 놓은 모습",
  materials: "젖빛 아크릴, 색 아크릴, 알루미늄 견본",
  bloom: "젖빛 아크릴 너머로 보이는 마른 꽃",
  type: "빛이 비스듬히 비치는 인쇄용 종이 표면",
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
        <header className="folio-header">
          <p><span lang="en">{category.title}</span> <span className="folio-credit">/ 연출 이미지</span></p>
          <button type="button" ref={closeRef} className="deck-close" aria-label="상세정보 닫기" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </header>
        <div className="folio-page" style={{ "--panels": category.details.length } as CSSProperties}>
          {category.details.map(({ title, visual, body, rows, reading }, i) => (
            <article className={`folio-panel folio-panel--${visual}`} key={title} aria-labelledby={`detail-title-${i}`}>
              <div className="folio-media">
                <img
                  src={`${import.meta.env.BASE_URL}media/editorial/${visual}.webp`}
                  alt={photoDescriptions[visual]}
                  width="316"
                  height="236"
                  onError={(event) => {
                    const image = event.currentTarget
                    image.hidden = true
                    image.parentElement?.setAttribute("data-missing", "")
                  }}
                />
              </div>
              <div className="folio-caption">
                <div className="folio-heading">
                  <h2 id={`detail-title-${i}`}>{title}</h2>
                  {reading && hasReadings && readings[reading] && <p className="folio-reading">{readings[reading]}</p>}
                </div>
                <div className="folio-text">
                  {body && <p>{body}</p>}
                  {rows && (
                    <dl>
                      {rows.map(([name, value]) => (
                        <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
                      ))}
                    </dl>
                  )}
                </div>
                {i === 0 && <span className="folio-wordmark" lang="en">{PRODUCT.latin}</span>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </dialog>
  )
}
