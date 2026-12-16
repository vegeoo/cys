// 제품 정보는 여기에서만 정의하고, 화면은 모두 이 값을 읽는다.
// (제품명과 기능 이름을 하드웨어 라벨과 같게 유지하기 위함)

export const DEVICE_ID = "lamp-01"
export const LEVEL_DEVICE_ID = "lamp-01-level"

export const PRODUCT = {
  name: "볕",
  latin: "BYEOT",
}

// 카드의 실시간 값: 조명 상태에서 읽는다
export type LiveKey = "humidity" | "light" | "air"

// 카드 위쪽 그림
export type Visual =
  | "lamp"
  | "gauge"
  | "orb"
  | "panels"
  | "rain"
  | "steam"
  | "laundry"
  | "frame"
  | "states"
  | "colors"
  | "type"
  | "spacing"

export type Card = {
  code: string // 카드 제목
  tag: string // [ ] 안의 라벨
  meta?: string // 오른쪽 고정 값
  live?: LiveKey // 고정 값 대신 실시간 값
  dot: number // 선 위 점 위치 0~1 (live가 있으면 실시간 값)
  visual: Visual
  body: string
  rows?: readonly (readonly [string, string])[] // 표 형태 내용
  foot: string
}

export type Category = {
  id: string
  title: string // 영어 카테고리 이름
  cards: readonly Card[]
}

// 조명의 네 패널 = 네 카테고리. 조명이 90°씩 돌 때마다 하나씩 보인다.
export const CATEGORIES: readonly Category[] = [
  {
    id: "concept",
    title: "Concept",
    cards: [
      {
        code: "BYEOT 00",
        tag: "[CONCEPT]",
        meta: "볕",
        dot: 0.5,
        visual: "lamp",
        body: "젖은 빨래를 볕과 바람에 말리듯. 공간이 눅눅해지면 빛이 밝아지고 네 장의 패널이 열려요.",
        foot: "SENSE / LIGHT / AIR",
      },
      {
        code: "SENSE 01",
        tag: "[감지]",
        live: "humidity",
        dot: 0,
        visual: "gauge",
        body: "습도 센서가 2초마다 공간의 습기를 읽어요. 화면의 숫자도 같은 값으로 바뀌어요.",
        foot: "DHT22 / 2 SEC",
      },
      {
        code: "LIGHT 02",
        tag: "[볕]",
        live: "light",
        dot: 0,
        visual: "orb",
        body: "습한 만큼 빛이 2초에 걸쳐 밝아지고, 흐릿하던 배경도 또렷해져요.",
        foot: "LED × 36 / 2000 MS",
      },
      {
        code: "AIR 03",
        tag: "[환기]",
        live: "air",
        dot: 0,
        visual: "panels",
        body: "패널이 한 장씩 차례로 열리고 8초 뒤 닫혀요. 화면의 패널도 같은 순서로 움직여요.",
        foot: "SERVO × 4 / 8 SEC",
      },
    ],
  },
  {
    id: "scenario",
    title: "Scenario",
    cards: [
      {
        code: "RAINY 01",
        tag: "[장마철 원룸]",
        meta: "19:00 PM",
        dot: 0.78,
        visual: "rain",
        body: "사흘째 비 오는 저녁. 방이 눅눅해지면 볕이 천천히 밝아지고 패널이 열려요.",
        foot: "RH 78% / PANEL 70%",
      },
      {
        code: "SHOWER 02",
        tag: "[욕실 앞]",
        meta: "07:10 AM",
        dot: 0.9,
        visual: "steam",
        body: "샤워 후 습한 공기가 밀려오면 잠시 환해졌다가, 8초 뒤 제자리로 돌아와요.",
        foot: "RH 90% / PANEL 100%",
      },
      {
        code: "LAUNDRY 03",
        tag: "[빨래 말리는 방]",
        meta: "23:00 PM",
        dot: 0.7,
        visual: "laundry",
        body: "실내에 빨래를 널어 둔 밤. 열린 패널이 창문을 열 때라고 알려 줘요.",
        foot: "RH 70% / PANEL 40%",
      },
    ],
  },
  {
    id: "specs",
    title: "Specs",
    cards: [
      {
        code: "FRAME 01",
        tag: "[구조]",
        meta: "SIZE TBD",
        dot: 0.2,
        visual: "frame",
        body: "알루미늄 프로파일 프레임에 젖빛 아크릴 패널 네 장, 안쪽에 그린 아크릴 갓.",
        rows: [
          ["크기", "측정 예정"],
          ["패널", "젖빛 아크릴 × 4"],
          ["프레임", "알루미늄 프로파일"],
        ],
        foot: "ALUMINUM / ACRYLIC",
      },
      {
        code: "LIGHT 02",
        tag: "[빛]",
        meta: "MAX 255",
        dot: 1,
        visual: "orb",
        body: "주소 지정형 RGB LED 36개가 같은 색과 밝기로 켜져요.",
        rows: [
          ["광원", "WS2812B 호환 × 36"],
          ["밝기", "15 → 255"],
          ["전원", "5V 3A USB"],
        ],
        foot: "LED / 5V",
      },
      {
        code: "MOTION 03",
        tag: "[구동]",
        meta: "3.5 SEC",
        dot: 0.6,
        visual: "panels",
        body: "서보모터 네 개가 실과 드럼으로 패널을 한 장씩 열고 닫아요.",
        rows: [
          ["모터", "360° 서보 × 4"],
          ["드라이버", "PCA9685"],
          ["제어", "Arduino UNO"],
        ],
        foot: "SERVO / PCA9685",
      },
      {
        code: "STATES 04",
        tag: "[상태]",
        meta: "4 STATES",
        dot: 0.4,
        visual: "states",
        body: "조명이 바뀌면 화면도 같이 바뀌어요.",
        rows: [
          ["꺼짐", "빛이 꺼지고 화면이 어두워져요"],
          ["맑음", "은은한 빛, 패널 닫힘"],
          ["습함", "+3%부터 열리고 +20%에서 최대"],
          ["다시 맑음", "8초 뒤 닫히고 배경이 흐려져요"],
        ],
        foot: "OFF / CLEAR / HUMID / DRY",
      },
    ],
  },
  {
    id: "design",
    title: "Design System",
    cards: [
      {
        code: "COLOR 01",
        tag: "[색]",
        meta: "8 TOKENS",
        dot: 0.3,
        visual: "colors",
        body: "조명의 재료(젖빛 아크릴, 그린 아크릴, 알루미늄)와 마른 꽃에서 가져온 색이에요.",
        foot: "MIST / FROST / LEAF / GLOW",
      },
      {
        code: "TYPE 02",
        tag: "[글꼴]",
        meta: "3 FAMILIES",
        dot: 0.5,
        visual: "type",
        body: "제목은 Poppins, 카드는 Roboto Mono, 한글은 Pretendard.",
        rows: [
          ["Display", "Poppins 700, 56px"],
          ["Card", "Roboto Mono 400, 15px"],
          ["Label", "Poppins 500, 10px"],
        ],
        foot: "POPPINS / MONO / PRETENDARD",
      },
      {
        code: "SPACING 03",
        tag: "[간격]",
        meta: "4 PX GRID",
        dot: 0.7,
        visual: "spacing",
        body: "모든 간격은 4px의 배수예요.",
        foot: "4 / 8 / 16 / 24 / 32 / 48 / 64",
      },
    ],
  },
]
