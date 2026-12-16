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
  visual: "lamp" | "sensor" | "light" | "panels" | "laundry" | "rain" | "steam" | "frame" | "drive" | "materials" | "bloom" | "type"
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
        body: "젖은 빨래를 볕과 바람에 말리는 모습에서 출발했어요. 볕은 방의 습도 변화를 빛과 패널의 움직임으로 보여줘요.",
      },
      {
        title: "습도 감지",
        visual: "sensor",
        reading: "humidity",
        body: "처음 잰 습도를 기준으로 삼아요. 실물의 센서는 습도를 약 2초 간격으로 읽도록 설정했어요.",
      },
      {
        title: "밝아지는 빛",
        visual: "light",
        reading: "light",
        body: "처음 잰 습도보다 높아지면 안쪽 LED가 더 밝게 켜져요.",
      },
      {
        title: "열리는 패널",
        visual: "panels",
        reading: "air",
        body: "패널 네 장이 차례로 열려요. 실물은 마지막으로 더 열린 뒤 약 8초가 지나면 닫히기 시작해요.",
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
        body: "젖은 빨래가 마르면서 방의 습도가 오를 때, 볕이 밝아지고 패널이 열려요. 데모에서는 조명 모형을 길게 눌러 이 변화를 볼 수 있어요.",
      },
      {
        title: "비가 오는 날",
        visual: "rain",
        body: "비가 오는지 판별하는 조명은 아니에요. 비가 와도 조명 근처의 습도가 켤 때와 비슷하면 패널은 닫힌 채로 있어요.",
      },
      {
        title: "샤워를 마친 뒤",
        visual: "steam",
        body: "욕실 문을 열어 습한 공기가 방으로 들어오면 볕이 반응할 수 있어요. 패널이 닫혀도 방이 마른 것은 아니에요.",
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
        body: "알루미늄 프레임에 젖빛 아크릴 패널 네 장을 달았어요. 안쪽에는 초록 아크릴 갓이 있어요.",
      },
      {
        title: "광원",
        visual: "light",
        body: "RGB LED 스트립 세 개에 같은 신호를 보내 밝기를 함께 조절해요.",
      },
      {
        title: "패널이 움직이는 방식",
        visual: "drive",
        body: "연속 회전 서보모터 네 개가 드럼에 실을 감거나 풀어 패널을 움직여요.",
        rows: [["전체 열림 설정", "패널 한 장당 3.5초"]],
      },
      {
        title: "센서와 제어",
        visual: "sensor",
        rows: [["온습도 센서", "DHT22"], ["제어 보드", "Arduino Uno"], ["서보 드라이버", "PCA9685"]],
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
        body: "젖빛 아크릴의 흰색, 초록 아크릴을 지난 빛, 알루미늄의 회색을 화면에 옮겼어요.",
      },
      {
        title: "빛에 따라 달라지는 배경",
        visual: "bloom",
        body: "젖빛 아크릴 너머로 마른 꽃을 보는 장면이에요. 모형의 조명이 밝아지면 화면에서 꽃의 윤곽이 또렷해져요.",
      },
      {
        title: "글꼴",
        visual: "type",
        body: "영문과 숫자는 Poppins, 한글은 Pretendard예요. 온습도 값과 제목은 본문보다 굵게 표시해요.",
      },
    ],
  },
]
