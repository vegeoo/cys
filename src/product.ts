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
  headline: string
  intro: string
  details: readonly Detail[]
}

// 조명의 네 패널 = 네 카테고리. 조명이 90°씩 돌 때마다 하나씩 보인다.
export const CATEGORIES: readonly Category[] = [
  {
    id: "concept",
    title: "Concept",
    headline: "습기에 반응하는 조명, 볕",
    intro: "젖은 빨래를 볕과 바람에 말리는 모습에서 출발했어요. 방의 습도가 오르면 빛이 밝아지고 아크릴 패널이 한 장씩 열려요.",
    details: [
      {
        title: "방의 습도를 읽어요",
        reading: "humidity",
        body: "처음 잰 습도를 기준으로 삼아요. 실물의 센서는 습도를 약 2초 간격으로 읽도록 설정했어요.",
      },
      {
        title: "빛이 밝아지고 패널이 열려요",
        reading: "light",
        body: "기준보다 습도가 높아지면 LED가 밝아지고 패널이 더 많이 열려요.",
      },
      {
        title: "잠시 열린 뒤 닫혀요",
        reading: "air",
        body: "실물은 패널이 마지막으로 더 열린 뒤 약 8초가 지나면 닫히기 시작해요. 패널이 닫혀도 방의 습도가 낮아졌다는 뜻은 아니에요.",
      },
    ],
  },
  {
    id: "scenario",
    title: "Scenario",
    headline: "실내에 빨래를 넌 저녁",
    intro: "젖은 빨래를 방 안에 널면 마르는 동안 습도가 올라요. 볕은 이 변화를 빛과 패널의 움직임으로 보여줘요.",
    details: [
      {
        title: "화면에서 시험해 보기",
        body: "데모에서 조명 모형을 길게 누르면 습도가 오르는 상황을 볼 수 있어요. 손을 떼면 습도가 서서히 처음 값으로 돌아가요.",
      },
    ],
  },
  {
    id: "specs",
    title: "Specs",
    headline: "볕의 구조와 구동",
    intro: "알루미늄 프레임에 젖빛 아크릴 패널 네 장을 달았어요. 안쪽에는 초록 아크릴 갓이 있어요.",
    details: [
      {
        title: "부품",
        rows: [
          ["센서", "DHT22 온습도 센서"],
          ["광원", "RGB LED 스트립 3개"],
          ["구동", "연속 회전 서보모터 4개"],
          ["제어", "Arduino Uno, PCA9685"],
        ],
      },
      {
        title: "패널이 움직이는 방식",
        body: "서보모터가 드럼에 실을 감거나 풀어 패널을 한 장씩 움직여요. 닫힌 패널 한 장이 끝까지 열리는 구동 시간은 코드에서 3.5초로 설정했어요.",
      },
    ],
  },
  {
    id: "design",
    title: "Design System",
    headline: "조명의 재료를 화면에 옮겼어요",
    intro: "웹의 조명 모형은 젖빛 패널과 알루미늄 프레임을 단순화해 그렸어요. 조명을 돌려 보듯 스크롤할 때마다 다음 패널이 앞에 와요.",
    details: [
      {
        title: "빛이 밝아지면 배경이 선명해져요",
        body: "젖빛 아크릴 너머로 마른 꽃을 보는 장면이에요. 화면에서는 조명이 밝아질수록 꽃의 윤곽이 드러나요.",
      },
    ],
  },
]
