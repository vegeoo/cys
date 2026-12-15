# Setup

## 스택

- React, TypeScript, Vite, Tailwind CSS v4 구조를 유지한다.
- 글꼴: `pretendard`, `@fontsource/noto-serif-kr` (npm 패키지, 외부 요청 없음)
- `@supabase/supabase-js` v2

## 파일 구조

```text
src/
  product.ts          제품명, 컨셉, 키워드, 상태, 사용 장면, 사양
  designTokens.ts     디자인 시스템 섹션에 보여 줄 토큰
  lib/lamp.ts         조명 상태 모델, 하드웨어 값(HW), DATA 줄 해석
  lib/useLamp.ts      데모 / 실시간 / USB 상태 관리, 패널 타이밍
  lib/device.ts       Supabase 실시간 연결
  lib/serial.ts       Web Serial(USB) 연결
  components/
    Atmosphere.tsx    빛 번짐, 잎 그림자, 질감
    LampFigure.tsx    조명 정면 그래픽
    LivePanel.tsx     상태 문장, 수치, 컨트롤
    PanelBars.tsx     패널별 열림 막대
  App.tsx
styles/globals.css    토큰과 스타일
public/media/         조명 사진, 작동 영상
hardware/lamp_full/   아두이노 코드
bridge.py             아두이노 ↔ Supabase 브리지
```

## Supabase 테이블

```sql
create table sensor_readings (
  id bigint generated always as identity primary key,
  device_id text not null,
  value int not null,
  created_at timestamptz not null default now()
);
create table device_state (
  device_id text primary key,
  led_on boolean not null default false,
  updated_at timestamptz not null default now()
);
```

- `sensor_readings`: `device_id = 'lamp-01'`은 습도(%), `'lamp-01-level'`은 볕 레벨(%)
- `device_state`: `device_id = 'lamp-01'` 한 줄, `led_on` = 조명 전원
- 두 테이블 모두 Realtime을 켜고, anon 키로 읽기와 `sensor_readings` 삽입, `device_state` 수정이 가능해야 한다.
- 빌드 환경 변수: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (GitHub 저장소 Secrets)

## 아두이노 출력

1초마다 사람이 읽는 상태 줄과 함께 아래 줄을 보낸다.

```text
DATA,습도,온도,레벨%,LED밝기,전원(1/0),패널1%,패널2%,패널3%,패널4%
```

명령: `n` 켜기, `f` 끄기 (나머지 키는 `hardware/lamp_full/lamp_full.ino` 참고)
