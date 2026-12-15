import { HW, type LampState, type LinkStatus, type Source } from "../lib/lamp"
import type { LampController } from "../lib/useLamp"
import PanelBars from "./PanelBars"

const SOURCES: { id: Source; label: string }[] = [
  { id: "demo", label: "데모" },
  { id: "cloud", label: "실시간" },
  { id: "usb", label: "USB" },
]

export function stateSentence(state: LampState, autoClosed: boolean) {
  if (!state.power) return "꺼져 있어요. 켜면 은은한 빛부터 돌아와요."
  if (autoClosed) return "열린 지 8초가 지나 패널을 닫았어요. 다시 습해지면 열려요."
  if (state.level === 0) return "공기가 맑아요. 은은한 빛만 켜 두었어요."
  const pct = Math.round(state.level * 100)
  if (pct >= 100) return "많이 습해요. 볕을 가장 밝게 켜고 패널을 끝까지 열었어요."
  return `습기를 감지했어요. 볕을 ${pct}% 밝히고 패널을 열었어요.`
}

function statusText(source: Source, status: LinkStatus) {
  if (source === "demo") return "데모 모드: 아래 막대로 습도를 바꿔 볼 수 있어요."
  if (status === "unsupported") {
    return source === "usb"
      ? "이 브라우저는 USB 연결을 지원하지 않아요. 데스크톱 크롬이나 엣지에서 열어 주세요."
      : "실시간 연결이 설정되지 않았어요. 데모로 둘러봐 주세요."
  }
  if (status === "connecting") return source === "usb" ? "조명을 고르고 연결하는 중이에요." : "조명과 연결하는 중이에요."
  if (status === "cancelled") return "포트를 고르지 않았어요. USB를 다시 누르고 usbmodem이 들어간 포트를 골라 주세요."
  if (status === "busy") {
    return "포트를 열 수 없어요. 아두이노 IDE(시리얼 모니터)나 다른 탭이 포트를 쓰고 있는지 확인하고 닫은 뒤 USB를 다시 눌러 주세요."
  }
  if (status === "error") {
    return source === "usb"
      ? "USB 연결에 문제가 생겼어요. 케이블을 다시 꽂고 USB를 눌러 주세요."
      : "실시간 연결에 실패했어요. 노트북에서 bridge.py가 실행 중인지 확인하거나 USB로 연결해 주세요."
  }
  if (status === "connecting" && source === "usb") {
    return "연결됐어요. 조명 데이터를 기다리는 중이에요. 몇 초가 지나도 그대로면 새 아두이노 코드를 업로드했는지 확인해 주세요."
  }
  if (status === "idle") return "USB 연결이 끊겼어요. USB를 다시 눌러 연결해 주세요."
  return source === "usb" ? "USB로 조명과 연결됐어요." : "실시간으로 조명과 연결됐어요."
}

export default function LivePanel({ lamp }: { lamp: LampController }) {
  const { state, source, status } = lamp
  const openPct = Math.round((state.panels.reduce((a, b) => a + b, 0) / 4) * 100)
  const lightPct = Math.round((state.brightness / HW.maxBrightness) * 100)

  return (
    <section className="live glass" aria-label="조명 상태">
      <p className="live-sentence" aria-live="polite">
        {stateSentence(state, lamp.autoClosed)}
      </p>

      <div className="live-readings">
        <div>
          <span className="reading-label">습도 (감지)</span>
          <span className="reading-value">
            {state.humidity === null ? "–" : Math.round(state.humidity)}
            <span className="reading-unit">%</span>
          </span>
        </div>
        <div>
          <span className="reading-label">밝기 (볕)</span>
          <span className="reading-value">
            {lightPct}
            <span className="reading-unit">%</span>
          </span>
        </div>
        <div>
          <span className="reading-label">패널 (환기)</span>
          <span className="reading-value">
            {openPct}
            <span className="reading-unit">%</span>
          </span>
        </div>
      </div>

      <PanelBars panels={state.panels} />

      {source === "demo" && (
        <label className="slider">
          <span className="slider-row">
            <span>습도 바꿔 보기</span>
            <span>{lamp.demoHumidity}%</span>
          </span>
          <input
            type="range"
            min={30}
            max={95}
            value={lamp.demoHumidity}
            onChange={(event) => lamp.setDemoHumidity(Number(event.target.value))}
          />
        </label>
      )}

      <div className="controls">
        <button type="button" className="button" onClick={lamp.togglePower}>
          {state.power ? "조명 끄기" : "조명 켜기"}
        </button>
        <div className="segmented" role="group" aria-label="연결 방식">
          {SOURCES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={source === item.id}
              onClick={() => lamp.setSource(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <p className="link-status">{statusText(source, status)}</p>
    </section>
  )
}
