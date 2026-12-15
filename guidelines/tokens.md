# 볕 BYEOT 디자인 토큰

모든 색, 글꼴, 간격, 모서리, 움직임은 `styles/globals.css`의 CSS 변수로만 정의한다. 컴포넌트 안에 색이나 글꼴을 직접 쓰지 않는다. 웹사이트의 '디자인 시스템' 섹션은 `src/designTokens.ts`로 같은 값을 보여 준다.

## 색

조명의 재료(젖빛 아크릴, 그린 아크릴, 알루미늄)와 무드보드의 흐린 초록에서 가져왔다.

| 이름 | 토큰 | 값 | 용도 |
| --- | --- | --- | --- |
| Mist | `--mist` | #E6E9E3 | 바탕, 흐린 날의 젖빛 공기 |
| Frost | `--frost` | #F6F7F3 | 젖빛 아크릴 패널, 버튼 글자 |
| Fog | `--fog` | #D3D9CF | 보조 면 |
| Sage | `--sage` | #A3B094 | 보조 그래픽, 간격 막대, 인용선 |
| Leaf | `--leaf` | #6F8F52 | 괄호 키워드, 슬라이더, 패널 막대 |
| Moss | `--moss` | #3E5233 | 강조 글자, 포커스, 버튼 hover |
| Glow | `--glow` | #A6D47A | 그린 아크릴을 지난 LED 빛 |
| Alloy | `--alloy` | #B7BCBF | 알루미늄 프로파일 |
| Ink | `--ink` | #262A24 | 본문 글자, 버튼 |
| Ink soft | `--ink-soft` | #5D6458 | 보조 글자 |
| Olive | `--olive` | #3F4134 | 꺼짐 상태 바탕 |
| Olive text | `--olive-text` | #E4E6DC | 꺼짐 상태 글자 |
| Olive soft | `--olive-soft` | #A9AB98 | 꺼짐 상태 보조 글자 |

투명도가 필요한 경우 위 색에서 파생한 토큰만 쓴다: `--frost-glass`, `--frost-veil`, `--olive-glass`, `--glow-rgb`, `--leaf-shadow-rgb`, `--ink-rgb`, `--frost-rgb`.

### 상태별 역할 토큰

| 토큰 | 켜짐 | 꺼짐 |
| --- | --- | --- |
| `--bg` | Mist | Olive |
| `--text` | Ink | Olive text |
| `--text-soft` | Ink soft | Olive soft |
| `--accent` | Moss | Olive text |
| `--glass` | Frost glass | Olive glass |
| `--light` | LED 밝기 / 255 (최소 0.06) | 0 |

## 글꼴

| 이름 | 글꼴 | 크기 | 용도 |
| --- | --- | --- | --- |
| Hero | Noto Serif KR 300 | clamp(120px, 17vw, 240px) | 제품명 '볕' |
| Title | Noto Serif KR 300 | clamp(38px, 5.4vw, 64px) | 섹션 제목 |
| Keyword | Noto Serif KR 300 | clamp(52px, 8vw, 104px) | (감지) (볕) (환기) |
| Heading | Noto Serif KR 500 | 28px | 상태, 장면 이름 |
| Lead | Noto Serif KR 400 | 21px | 상태 문장, 태그라인 |
| Body | Pretendard 400 | 16px | 본문 |
| Caption | Pretendard 400 | 12–14px | 라벨, 보조 정보 |

- 수치는 `font-variant-numeric: tabular-nums`
- 영문 대문자 라벨을 쓰지 않는다.

## 간격

`--space-1` 4, `--space-2` 8, `--space-3` 12, `--space-4` 16, `--space-6` 24, `--space-8` 32, `--space-12` 48, `--space-16` 64, `--space-24` 96

## 모서리

| 토큰 | 값 | 용도 |
| --- | --- | --- |
| `--radius-panel` | 3px | 아크릴 패널, 사진, 색 견본 |
| `--radius-pill` | 999px | 젖빛 유리 컨트롤, 버튼 |

## 움직임 (하드웨어와 같은 값)

| 토큰 | 값 | 하드웨어 대응 |
| --- | --- | --- |
| `--duration-light` | 2000ms | LED 페이드 시간 `FADE_TIME` |
| `--ease-light` | cubic-bezier(.45, 0, .55, 1) | LED 페이드의 S자 곡선 |
| `--ease-panel` | linear | 서보의 일정한 회전 속도 |
| 패널 시간 | 열림 100%당 3500ms, 패널 1→4 차례로 | `MAX_OPEN_MS`, 한 번에 한 장씩 |
| `--duration-control` | 180ms | 버튼, 메뉴 반응 |

## 반응형

- 900px 미만: 히어로와 섹션 머리를 세로로 쌓는다.
- 560px 미만: 키워드, 상태, 사진, 사양을 한 줄로 쌓고 조명 그래픽을 70%로 줄인다.
- 375px에서 가로 스크롤이 없어야 한다.
