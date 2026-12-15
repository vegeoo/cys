# 볕 BYEOT

눅눅한 공간에 드는 볕. 습도가 오르면 빛을 밝히고 네 장의 패널을 여는 조명과, 그 조명을 소개하는 웹사이트예요.

- 웹사이트: https://vegeoo.github.io/cys/
- 아두이노 코드: `hardware/lamp_full/lamp_full.ino`
- 디자인 규칙과 토큰: `guidelines/`

## 웹사이트를 실제 조명과 연결하는 방법

### USB (가장 간단)
1. 조명을 켜고 아두이노를 노트북에 USB로 연결해요.
2. 아두이노 IDE의 시리얼 모니터를 닫아요.
3. 데스크톱 크롬에서 사이트를 열고 `USB`를 눌러 아두이노 포트를 골라요.

### 실시간 (Supabase)
1. `pip install pyserial supabase python-dotenv`
2. 이 폴더에 `.env` 파일을 만들고 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 적어요.
3. `bridge.py`의 `SERIAL_PORT`를 아두이노 포트로 바꾸고 `python3 bridge.py`를 실행해요.
4. 사이트에서 `실시간`을 눌러요.

## 개발

```bash
pnpm install
pnpm dev
pnpm build
```

`main` 브랜치에 올리면 GitHub Actions가 빌드해서 GitHub Pages에 배포해요.
