// 제품 정보는 여기에서만 정의하고, 화면은 모두 이 값을 읽는다.
// (제품명과 기능 이름을 하드웨어 라벨과 같게 유지하기 위함)

export const DEVICE_ID = "lamp-01"
export const LEVEL_DEVICE_ID = "lamp-01-level"

export const PRODUCT = {
  name: "볕",
  latin: "BYEOT",
  tagline: "눅눅한 공간에 드는 볕",
  summary:
    "습도가 오르면 빛을 밝히고 네 장의 패널을 열어, 젖은 공간을 말리는 조명이에요.",
  story:
    "장마철 방이 눅눅해지면 우리는 창을 열고 볕을 들여요. 볕은 그 장면을 조명 하나에 담았어요. 공기 중 습기가 늘어나면 햇볕처럼 밝아지고, 네 장의 패널이 창처럼 열려요. 습기가 걷히면 다시 은은한 빛으로 돌아와요.",
  fictionNote:
    "볕이 실제로 습도를 낮추지는 않아요. 습기에 반응해 빛과 바람길을 여는 모습을 상상한 가상 컨셉이에요.",
}

// 기능 이름 = 컨셉 키워드. 하드웨어와 화면에서 같은 이름을 쓴다.
export const KEYWORDS = [
  {
    id: "sense",
    name: "감지",
    english: "Sense",
    hardware: "DHT22 센서가 2초마다 공간의 습도와 온도를 읽어요.",
    screen: "화면의 습도 숫자와 상태 문장이 센서와 같은 값으로 바뀌어요.",
  },
  {
    id: "light",
    name: "볕",
    english: "Light",
    hardware: "LED 36개가 습도가 오른 만큼, 2초 동안 부드럽게 밝아져요.",
    screen: "화면의 빛 그래픽과 배경도 같은 비율, 같은 속도로 밝아져요.",
  },
  {
    id: "air",
    name: "환기",
    english: "Air",
    hardware: "서보모터 4개가 패널을 한 장씩 차례로 열고, 8초 뒤 다시 닫아요.",
    screen: "그래픽의 패널 네 장도 같은 순서와 시간으로 열리고 닫혀요.",
  },
] as const

export const STATES = [
  {
    id: "off",
    name: "꺼짐",
    hardware: "빛이 꺼지고 패널이 모두 닫혀요.",
    screen: "화면이 비 오는 날의 어두운 색으로 바뀌어요.",
  },
  {
    id: "idle",
    name: "맑음",
    hardware: "은은한 빛만 켜 두고 패널은 닫혀 있어요.",
    screen: "젖빛 아크릴처럼 밝고 차분한 화면이에요.",
  },
  {
    id: "humid",
    name: "습함",
    hardware: "평소보다 습도가 3% 오르면 밝아지기 시작하고, 20% 오르면 가장 밝게 패널을 끝까지 열어요.",
    screen: "그래픽에 초록빛 볕이 차오르고 패널이 열려요.",
  },
  {
    id: "dry",
    name: "다시 맑음",
    hardware: "열린 지 8초가 지나거나 습기가 걷히면 패널을 닫고 빛을 낮춰요.",
    screen: "패널 그래픽이 닫히고 화면이 원래 밝기로 돌아와요.",
  },
] as const

export const SCENARIOS = [
  {
    place: "장마철 원룸",
    time: "비가 사흘째 오는 저녁",
    story:
      "방 습도가 오르자 볕이 천천히 밝아지고 패널이 열려요. 습도계를 보지 않아도 지금 방이 눅눅하다는 걸 알 수 있어요.",
  },
  {
    place: "샤워 후 욕실 앞",
    time: "아침 출근 준비 시간",
    story:
      "욕실 문을 열자 습한 공기가 밀려 나와요. 복도의 볕이 순간 환해졌다가, 8초 뒤 패널을 닫고 제자리로 돌아와요.",
  },
  {
    place: "빨래를 말리는 방",
    time: "실내에 빨래를 널어 둔 밤",
    story:
      "볕이 습기를 감지해 밝아지며 패널을 열어요. 지금 창문을 열어 환기할 때라는 신호가 돼요.",
  },
] as const

// 실제 하드웨어 사양 (모르는 값은 빈 문자열로 두면 화면에 '측정 예정'으로 표시)
export const SPECS = [
  { label: "제품명", value: "볕 BYEOT" },
  { label: "크기", value: "" },
  {
    label: "소재",
    value: "알루미늄 프로파일 프레임, 반투명 아크릴 패널 4장, 그린 아크릴 내부 갓",
  },
  { label: "광원", value: "5V 주소 지정형 RGB LED(WS2812B 호환) 36개, 흰색 최대 밝기 255" },
  { label: "센서", value: "DHT22 온습도 센서, 2초 간격 측정" },
  {
    label: "패널 구동",
    value: "MG996R 360° 서보모터 4개, PCA9685 서보 드라이버, 실과 드럼으로 개폐",
  },
  {
    label: "반응",
    value: "평소 습도 +3%부터 열림, +20%에서 최대, 열린 뒤 8초 후 자동으로 닫힘",
  },
  { label: "제어", value: "Arduino UNO" },
  { label: "전원", value: "5V 3A USB 어댑터 2개(빛, 패널) + 제어부 USB" },
  { label: "연결", value: "USB 시리얼 → 노트북 브리지 → Supabase 실시간 → 웹사이트" },
] as const
