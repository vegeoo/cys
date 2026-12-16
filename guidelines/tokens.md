# 볕 BYEOT 디자인 토큰

모든 색, 글꼴, 간격, 모서리, 움직임은 `styles/globals.css`에서 정의한다. 웹사이트의 'Design System' 카드에는 화면에 적용한 이유를 설명한다.

## 색

조명의 재료(젖빛 아크릴, 그린 아크릴, 알루미늄)와 배경의 마른 꽃에서 가져왔다.

| 이름 | 토큰 | 값 | 용도 |
| --- | --- | --- | --- |
| Mist | `--mist` | #E6E9E3 | 바탕, 흐린 날의 젖빛 공기 |
| Frost | `--frost` | #F6F7F3 | 젖빛 아크릴 패널, 카드 |
| Fog | `--fog` | #D3D9CF | 보조 면 |
| Sage | `--sage` | #A3B094 | 마른 잎, 카드 그림 |
| Leaf | `--leaf` | #6F8F52 | 현재 카테고리 표시(네모, 패널 번호) |
| Moss | `--moss` | #3E5233 | 색 견본 |
| Glow | `--glow` | #A6D47A | 그린 아크릴을 지난 LED 빛 |
| Alloy | `--alloy` | #B7BCBF | 알루미늄 프로파일 |
| Ink | `--ink` | #262A24 | 글자 |
| Ink soft | `--ink-soft` | #5D6458 | 보조 글자 |
| Olive | `--olive` | #3F4134 | 꺼짐 상태 바탕 |
| Olive text | `--olive-text` | #E4E6DC | 꺼짐 상태 글자 |

투명도가 필요한 경우 위 색의 RGB 토큰만 쓴다: `--ink-rgb`, `--frost-rgb`, `--glow-rgb`, `--leaf-rgb`, `--olive-rgb`, `--olive-text-rgb`, `--fog-rgb`.

### 상태별 역할 토큰

| 토큰 | 켜짐 | 꺼짐 |
| --- | --- | --- |
| `--text` / `--text-rgb` | Ink | Olive text |
| 배경 베일 | Frost, 볕이 강할수록 옅어짐 | Olive 78% |
| `--light` | LED 밝기 / 255 (최소 0.06) | 0 |
| `--p` | 스크롤 진행도 0~3 (조명 회전 = `--p` × −90°) | 같음 |

## 글꼴

| 이름 | 글꼴 | 크기 | 용도 |
| --- | --- | --- | --- |
| Giant | Poppins 700 | `clamp(14px, 1.6vw, 22px)` | 브랜드 글자 BYEOT. |
| Title | Poppins 700 | clamp(28px, 3.6vw, 56px) | 카테고리 이름 (Concept. 등) |
| Number | Poppins 600 | clamp(12px, 1.1vw, 16px) | 오른쪽 번호 01–04 |
| Menu | Poppins / Pretendard 600 | 14px | 연결 방식, 조명 전원 |
| Readings | Poppins 400 / 700 | 14px / 18px | 온도·습도 라벨 / 값 |
| Detail title | Noto Serif KR 600 | 18–28px | 상세정보 라벨 제목 |
| Detail body | Noto Serif KR 400 | 14–17px | 상세정보 설명, 사양 |
| Detail number | Georgia / Times New Roman | 29–49px | 라벨 순서 |
| Korean | Pretendard | 글자 크기와 굵기는 위를 따름 | 한글은 위 글꼴에서 Pretendard로 표시 |

- 첫 화면 글꼴은 npm 패키지(`@fontsource/poppins`, `pretendard`)로 제공하며, 라벨의 Noto Serif KR은 Google Fonts에서 불러온다.

## 간격

`--space-1` 4, `--space-2` 8, `--space-3` 12, `--space-4` 16, `--space-6` 24, `--space-8` 32, `--space-12` 48, `--space-16` 64

`--edge`: 화면 가장자리 여백, max(12px, 0.9vw)

## 모서리

| 토큰 | 값 | 용도 |
| --- | --- | --- |
| `--radius-panel` | 3px | 아크릴 패널 |

## 움직임 (하드웨어와 같은 값)

| 토큰 | 값 | 하드웨어 대응 |
| --- | --- | --- |
| `--duration-light` | 2000ms | LED 페이드 시간 `FADE_TIME` |
| `--ease-light` | cubic-bezier(.45, 0, .55, 1) | LED 페이드의 S자 곡선 |
| `--ease-panel` | linear | 서보의 일정한 회전 속도 |
| 패널 시간 | 열림 100%당 3500ms, 패널 1→4 차례로 | `MAX_OPEN_MS`, 한 번에 한 장씩 |
| `--duration-control` | 180ms | 버튼, 메뉴 반응 |

## 반응형

- 가로 화면: BYEOT.은 왼쪽 가운데, 온도와 습도는 오른쪽 카테고리 제목 아래 (조명 가로 37%, 카테고리 이름 가로 67%)
- 세로 화면(가로 ≤ 세로): BYEOT. 위, 조명 가운데, 카테고리 이름 아래.
- 상세정보: 흐릿한 기존 화면 위에 직조 질감 라벨을 세로로 쌓음. 화면이 낮으면 라벨 목록만 세로로 스크롤함.
- 390px에서 가로 스크롤이 없어야 한다.
