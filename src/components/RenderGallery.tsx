import { useEffect, useRef, type CSSProperties } from "react"
import { RENDER_ROWS } from "../product"

type Props = {
  open: boolean // false가 되면 흐려지며 사라진 뒤 닫힌다
  onClose: () => void
  onClosed: () => void
}

const media = (file: string) => `${import.meta.env.BASE_URL}media/renders/${file}`
const TOTAL = RENDER_ROWS.reduce((n, row) => n + row.images.length, 0)

// 렌더링 이미지 페이지. 열릴 때 흐릿하다가 또렷해진다(조명의 볕과 같은 움직임).
export default function RenderGallery({ open, onClose, onClosed }: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const backRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    document.documentElement.classList.add("is-locked")
    backRef.current?.focus({ preventScroll: true })
    return () => {
      window.removeEventListener("keydown", onKey)
      document.documentElement.classList.remove("is-locked")
    }
  }, [onClose])

  // 닫힐 때: 애니메이션이 끝나면 내린다 (움직임 줄이기 설정이면 바로)
  useEffect(() => {
    if (open) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const timer = window.setTimeout(onClosed, reduce ? 0 : 600)
    return () => window.clearTimeout(timer)
  }, [open, onClosed])

  let index = 0

  return (
    <div
      ref={rootRef}
      className="renders"
      data-state={open ? "open" : "closing"}
      role="dialog"
      aria-modal="true"
      aria-labelledby="renders-title"
    >
      <div className="renders-inner">
        <header className="renders-bar">
          <button ref={backRef} type="button" onClick={onClose}>
            Back to lamp
          </button>
          <span>{TOTAL} images</span>
        </header>

        <div className="renders-head">
          <h2 id="renders-title" className="renders-title">
            Rendering Images.
          </h2>
        </div>

        {RENDER_ROWS.map((row, r) => (
          <section key={r} className="renders-section" aria-label={row.section}>
            {row.section && <h3 className="renders-section-title">{row.section}</h3>}
            <div className="renders-row">
              {row.images.map((image) => {
                index += 1
                return (
                  <figure
                    key={image.file}
                    className="render"
                    style={{ "--ratio": image.w / image.h, "--n": index } as CSSProperties}
                  >
                    <img
                      src={media(image.file)}
                      alt={`볕 조명 렌더링: ${image.label}`}
                      width={image.w}
                      height={image.h}
                      loading={r < 2 ? "eager" : "lazy"}
                      decoding="async"
                    />
                    <figcaption>
                      <span className="render-num">{String(index).padStart(2, "0")}</span>
                      <span>{image.label}</span>
                      <span className="render-en">{image.en}</span>
                    </figcaption>
                  </figure>
                )
              })}
            </div>
          </section>
        ))}

        <footer className="renders-foot">
          <button type="button" onClick={onClose}>
            Back to lamp
          </button>
        </footer>
      </div>
    </div>
  )
}
