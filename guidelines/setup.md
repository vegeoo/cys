# Setup

## 스택

- React, TypeScript, Vite, Tailwind CSS v4 구조를 유지한다.
- 글꼴: `@fontsource/poppins`, `@fontsource/roboto-mono`, `pretendard` (npm 패키지, 외부 요청 없음)
- `@supabase/supabase-js` v2

## 파일 구조

```text
src/
  product.ts          제품명, 카테고리 4개와 카드 내용
  lib/lamp.ts         조명 상태 모델, 하드웨어 값(HW), DATA 줄 해석
  lib/useLamp.ts      데모 / 실시간 / USB 상태 관리, 패널 타이밍
  lib/device.ts       Supabase 실시간 연결
  lib/serial.ts       Web Serial(USB) 연결
  components/
    LampTurntable.tsx 실물 렌더 질감의 3D 조명, 스크롤 회전, 패널 열림 (누르면 카드, 길게 누르면 숨 불기)
    Cards.tsx         티켓 모양 카드
  App.tsx             화면 틀, 스크롤 → 카테고리
styles/globals.css    토큰과 스타일
public/media/         배경 꽃 사진(bloom.jpg), 조명 1~4면 렌더(lamp-1~4.webp)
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
