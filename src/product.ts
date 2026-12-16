// 제품 정보는 여기에서만 정의하고, 화면은 모두 이 값을 읽는다.
// (제품명과 기능 이름을 하드웨어 라벨과 같게 유지하기 위함)

export const DEVICE_ID = "lamp-01"
export const LEVEL_DEVICE_ID = "lamp-01-level"

export const PRODUCT = {
  name: "볕",
  latin: "BYEOT",
}

export type Detail = {
  title: string
  visual: "lamp" | "sensor" | "light" | "panels" | "laundry" | "rain" | "steam" | "frame" | "led-strip" | "drive" | "controller" | "materials" | "bloom" | "type"
  body?: string
  reading?: "humidity" | "light" | "air"
  rows?: readonly (readonly [string, string])[]
}

export type Category = {
  id: string
  title: string // 영어 카테고리 이름
  details: readonly Detail[]
}

// 조명의 네 패널 = 네 카테고리. 조명이 90°씩 돌 때마다 하나씩 보인다.
export const CATEGORIES: readonly Category[] = [
  {
    id: "concept",
    title: "Concept",
    details: [
      {
        title: "습기에 반응하는 조명",
        visual: "lamp",
        body: "빨래를 말리는 볕과 바람에서 착안해 습도의 변화를 보여줘요.",
      },
      {
        title: "습도 감지",
        visual: "sensor",
        reading: "humidity",
        body: "처음 잰 값을 기준으로, 약 2초마다 습도를 읽어요.",
      },
      {
        title: "밝아지는 빛",
        visual: "light",
        reading: "light",
        body: "습도가 기준보다 높아지면 LED가 밝아져요.",
      },
      {
        title: "열리는 패널",
        visual: "panels",
        reading: "air",
        body: "네 장이 차례로 열리고, 마지막 열림 약 8초 뒤 닫혀요.",
      },
    ],
  },
  {
    id: "scenario",
    title: "Scenario",
    details: [
      {
        title: "실내에 빨래를 넌 저녁",
        visual: "laundry",
        body: "젖은 빨래로 습도가 오르면 빛이 밝아지고 패널이 열려요. 데모에서는 모형을 길게 눌러 보세요.",
      },
      {
        title: "비가 오는 날",
        visual: "rain",
        body: "비가 와도 조명 주변 습도가 처음과 비슷하면 패널은 닫혀 있어요.",
      },
      {
        title: "샤워를 마친 뒤",
        visual: "steam",
        body: "욕실 문을 열어 습한 공기가 방으로 들어오면 볕이 반응할 수 있어요.",
      },
    ],
  },
  {
    id: "specs",
    title: "Specs",
    details: [
      {
        title: "외장 구조",
        visual: "frame",
        body: "알루미늄 프레임, 젖빛 아크릴 패널 네 장, 안쪽 초록 아크릴 갓.",
      },
      {
        title: "광원",
        visual: "led-strip",
        body: "RGB LED 스트립 세 개의 밝기를 함께 조절해요.",
      },
      {
        title: "패널 구동",
        visual: "drive",
        body: "연속 회전 서보 네 개가 실을 감고 풀어요. 한 장을 끝까지 여는 설정은 3.5초예요.",
      },
      {
        title: "센서와 제어",
        visual: "controller",
        rows: [["센서", "DHT22"], ["제어", "Arduino Uno"], ["서보 드라이버", "PCA9685"]],
      },
    ],
  },
  {
    id: "design",
    title: "Design System",
    details: [
      {
        title: "조명에서 가져온 색",
        visual: "materials",
        body: "젖빛 아크릴의 흰색, 초록 아크릴을 지난 빛, 알루미늄의 회색을 썼어요.",
      },
      {
        title: "빛에 따라 달라지는 배경",
        visual: "bloom",
        body: "빛이 밝아지면 젖빛 아크릴 너머 마른 꽃의 윤곽이 또렷해져요.",
      },
      {
        title: "글꼴",
        visual: "type",
        body: "영문과 숫자는 Poppins, 한글은 Pretendard. 제목과 온습도 값은 굵게 표시해요.",
      },
    ],
  },
]
