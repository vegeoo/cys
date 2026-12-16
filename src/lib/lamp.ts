// 조명 상태 모델: 화면의 모든 그래픽과 문장은 이 값 하나에서 나온다.
export type PanelOpen = [number, number, number, number]

export type LampState = {
  humidity: number | null // 상대 습도 %
  temperature: number | null // 섭씨
  level: number // 0~1, 하드웨어의 Level (빛과 패널의 목표치)
  brightness: number // 0~255, LED 실제 밝기
  power: boolean // 조명 켜짐 여부
  panels: PanelOpen // 0~1, 패널 1~4 실제 열림 정도
}

export type Source = "demo" | "cloud" | "usb"
export type LinkStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "error"
  | "unsupported"
  | "busy" // USB 포트를 다른 프로그램이 쓰는 중
  | "cancelled" // USB 포트를 고르지 않음

// 하드웨어(lamp_full.ino)와 같은 값
export const HW = {
  baseBrightness: 15,
  maxBrightness: 255,
  lowOffset: 3, // 기준 습도 +3%부터 열림
  highOffset: 20, // 기준 습도 +20%에서 최대
  fadeMs: 2000, // LED 페이드 시간
  panelFullMs: 2800, // 패널이 끝까지 열리는 시간
  holdMs: 8000, // 열린 뒤 자동으로 닫히기까지
} as const

export const DEMO_BASE_HUMIDITY = 45
export const DEMO_TEMPERATURE = 24

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}

export function levelFromHumidity(humidity: number, base = DEMO_BASE_HUMIDITY) {
  const low = base + HW.lowOffset
  const high = base + HW.highOffset
  const level = clamp01((humidity - low) / (high - low))
  return level < 0.05 ? 0 : level
}

export function brightnessFromLevel(level: number, power: boolean) {
  if (!power) return 0
  return Math.round(HW.baseBrightness + level * (HW.maxBrightness - HW.baseBrightness))
}

export function stateFromLevel(
  humidity: number | null,
  level: number,
  power: boolean,
  temperature: number | null = null,
): LampState {
  const effective = power ? level : 0
  return {
    humidity,
    temperature,
    level: effective,
    brightness: brightnessFromLevel(effective, power),
    power,
    panels: [effective, effective, effective, effective],
  }
}

export const INITIAL_STATE: LampState = stateFromLevel(DEMO_BASE_HUMIDITY, 0, true, DEMO_TEMPERATURE)

// 아두이노 한 줄: DATA,습도,온도,레벨%,LED밝기,전원,패널1%,패널2%,패널3%,패널4%
export function parseDataLine(line: string): LampState | null {
  if (!line.startsWith("DATA,")) return null
  const parts = line.trim().split(",").slice(1).map(Number)
  if (parts.length < 9 || parts.some((n) => !Number.isFinite(n))) return null
  const [humidity, temperature, levelPct, brightness, power, p1, p2, p3, p4] = parts
  return {
    humidity,
    temperature,
    level: clamp01(levelPct / 100),
    brightness,
    power: power === 1,
    panels: [p1, p2, p3, p4].map((p) => clamp01(p / 100)) as PanelOpen,
  }
}
