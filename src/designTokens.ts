// 디자인 시스템 섹션에 보여 주는 토큰 (styles/globals.css와 같은 값)
export const COLOR_TOKENS = [
  { name: "Mist", token: "--mist", hex: "#E6E9E3", role: "바탕, 흐린 날의 젖빛 공기" },
  { name: "Frost", token: "--frost", hex: "#F6F7F3", role: "젖빛 아크릴 패널, 버튼 글자" },
  { name: "Fog", token: "--fog", hex: "#D3D9CF", role: "보조 면" },
  { name: "Sage", token: "--sage", hex: "#A3B094", role: "보조 그래픽, 간격 막대" },
  { name: "Leaf", token: "--leaf", hex: "#6F8F52", role: "키워드, 슬라이더" },
  { name: "Moss", token: "--moss", hex: "#3E5233", role: "강조 글자, 포커스" },
  { name: "Glow", token: "--glow", hex: "#A6D47A", role: "그린 아크릴을 지난 LED 빛" },
  { name: "Alloy", token: "--alloy", hex: "#B7BCBF", role: "알루미늄 프로파일" },
  { name: "Ink", token: "--ink", hex: "#262A24", role: "본문 글자, 버튼" },
  { name: "Ink soft", token: "--ink-soft", hex: "#5D6458", role: "보조 글자" },
  { name: "Olive", token: "--olive", hex: "#3F4134", role: "꺼짐 상태 바탕" },
  { name: "Olive text", token: "--olive-text", hex: "#E4E6DC", role: "꺼짐 상태 글자" },
] as const

export const TYPE_TOKENS = [
  { name: "제목", font: "Noto Serif KR 300", size: "38–64px", sample: "눅눅한 공간에 드는 볕", serif: true, px: 38 },
  { name: "소제목", font: "Noto Serif KR 500", size: "21–28px", sample: "장마철 원룸", serif: true, px: 28 },
  { name: "본문", font: "Pretendard 400", size: "16px", sample: "습한 만큼 빛이 밝아져요.", serif: false, px: 16 },
] as const

export const SPACE_TOKENS = [4, 8, 16, 24, 32, 48, 64, 96] as const
