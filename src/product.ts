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
        title: "Humidity-Responsive Lamp",
        body: "빨래를 말리는 볕과 바람에서 착안해 습도의 변화를 보여줘요.",
      },
      {
        title: "Humidity Sensing",
        reading: "humidity",
        body: "처음 잰 값을 기준으로, 약 2초마다 습도를 읽어요.",
      },
      {
        title: "Light Response",
        reading: "light",
        body: "습도가 기준보다 높아지면 LED가 밝아져요.",
      },
      {
        title: "Opening Panels",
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
        title: "Drying Laundry Indoors",
        body: "젖은 빨래로 습도가 오르면 빛이 밝아지고 패널이 열려요. 데모에서는 모형을 길게 눌러 보세요.",
      },
      {
        title: "A Rainy Day",
        body: "비가 와도 조명 주변 습도가 처음과 비슷하면 패널은 닫혀 있어요.",
      },
      {
        title: "After a Shower",
        body: "욕실 문을 열어 습한 공기가 방으로 들어오면 볕이 반응할 수 있어요.",
      },
    ],
  },
  {
    id: "specs",
    title: "Specs",
    details: [
      {
        title: "Frame and Panels",
        body: "알루미늄 프레임, 젖빛 아크릴 패널 네 장, 안쪽 초록 아크릴 갓.",
      },
      {
        title: "Light Source",
        body: "RGB LED 스트립 세 개의 밝기를 함께 조절해요.",
      },
      {
        title: "Panel Mechanism",
        body: "연속 회전 서보 네 개가 실을 감고 풀어요. 한 장을 끝까지 여는 설정은 3.5초예요.",
      },
      {
        title: "Sensors and Controls",
        rows: [["센서", "DHT22"], ["제어", "Arduino Uno"], ["서보 드라이버", "PCA9685"]],
      },
    ],
  },
  {
    id: "design",
    title: "Design System",
    details: [
      {
        title: "Material Palette",
        body: "젖빛 아크릴의 흰색, 초록 아크릴을 지난 빛, 알루미늄의 회색을 썼어요.",
      },
      {
        title: "Light and Backdrop",
        body: "빛이 밝아지면 젖빛 아크릴 너머 마른 꽃의 윤곽이 또렷해져요.",
      },
      {
        title: "Typography",
        body: "메인 화면과 상세정보 모두 영문과 숫자는 Poppins, 한글은 Pretendard로 표시해요.",
      },
    ],
  },
]
