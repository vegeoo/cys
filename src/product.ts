// 제품 정보는 여기에서만 정의하고, 화면은 모두 이 값을 읽는다.
// (제품명과 기능 이름을 하드웨어 라벨과 같게 유지하기 위함)

export const DEVICE_ID = "lamp-01"
export const LEVEL_DEVICE_ID = "lamp-01-level"

export const PRODUCT = {
  name: "볕",
  latin: "BYEOT",
  tagline: "눅눅한 공간에 드는 볕",
  summary: "습기를 느끼면 볕처럼 밝아지고, 창처럼 열려요.",
  conceptTitle: "젖은 빨래를 볕과 바람에 말리듯",
  conceptLine: "공간이 눅눅해지면 빛이 밝아지고 네 장의 패널이 열려요.",
}

// 기능 이름 = 컨셉 키워드. 하드웨어와 화면에서 같은 이름을 쓴다.
export const KEYWORDS = [
  { id: "sense", name: "감지", line: "센서가 공간의 습기를 읽어요." },
  { id: "light", name: "볕", line: "습한 만큼 빛이 밝아져요." },
  { id: "air", name: "환기", line: "패널이 한 장씩 열려요." },
] as const

export const STATES = [
  { id: "off", name: "꺼짐", line: "빛도 화면도 어두워져요." },
  { id: "idle", name: "맑음", line: "은은하게 켜져 있어요." },
  { id: "humid", name: "습함", line: "밝아지며 패널이 열려요." },
  { id: "dry", name: "다시 맑음", line: "8초 뒤 다시 닫혀요." },
] as const

export const SCENARIOS = [
  { mark: "장마", place: "장마철 원룸", time: "비 오는 저녁", humidity: 78, line: "방이 눅눅해지면 볕이 천천히 열려요." },
  { mark: "샤워", place: "샤워 후 욕실 앞", time: "아침 7시", humidity: 90, line: "습한 공기가 밀려오면 잠시 환해졌다 닫혀요." },
  { mark: "빨래", place: "빨래 말리는 방", time: "밤 11시", humidity: 70, line: "열린 패널이 창문을 열 때라고 알려 줘요." },
] as const

// 실제 하드웨어 사양 (모르는 값은 빈 문자열 → '측정 예정')
export const SPECS = [
  { label: "크기", value: "" },
  { label: "소재", value: "알루미늄 프레임, 젖빛 아크릴 패널 4장, 그린 아크릴" },
  { label: "빛", value: "RGB LED 36개 (WS2812B 호환)" },
  { label: "센서", value: "DHT22 온습도 센서" },
  { label: "구동", value: "360° 서보모터 4개, PCA9685" },
  { label: "반응", value: "평소보다 습도 +3%부터 열림, +20%에서 최대" },
  { label: "제어 · 전원", value: "Arduino UNO, 5V USB 어댑터 2개" },
] as const
