#include <DHT.h>
#include <Wire.h>
#include <Adafruit_PWMServoDriver.h>
#include <Adafruit_NeoPixel.h>

// =====================================================
//  비례 제어 버전 (스위치 없음, 시간 기준 범위 제어)
//  습도가 오를수록 패널이 점점 더 열리고 LED가 밝아짐.
//  패널은 MIN_OPEN_MS ~ MAX_OPEN_MS 범위 안에서만 움직임.
//  ※ 켤 때 패널이 '닫힌 상태'라고 가정함 → 전원 켜기 전에 패널을 닫아 둘 것.
//  ※ 위치가 어긋나면: x → j/k로 닫힘 맞추기 → z → x
// =====================================================

// ---------- 핀 ----------
#define DHTPIN    2
#define DHTTYPE   DHT22
#define LED_PIN   6
#define NUM_LEDS  12            // LED 3개 스트립이 같은 신호를 동시에 받음

// ---------- LED ----------
const uint8_t BASE_BRIGHTNESS = 15;
const uint8_t MAX_BRIGHTNESS  = 255;  // LED는 충전기 1 전원 (케이블이 뜨거워지면 200 정도로 낮춤)
const bool USB_POWER = false;         // LED가 아두이노 5V를 쓸 때만 true (서보 움직일 때 LED 낮춤)

// ---------- 습도 → 열림 정도 ----------
// 자동 기준(시연용): 켤 때 방 습도(기준값)를 재서
//   기준값 + LOW_OFFSET  → 열리기 시작 (0%)
//   기준값 + HIGH_OFFSET → 최대로 열림 (100%)
// 고정값을 쓰려면 AUTO_THRESHOLD를 false로 바꾸고 LEVEL_LOW / LEVEL_HIGH를 수정
const bool  AUTO_THRESHOLD = true;
const float LOW_OFFSET  = 3.0;
const float HIGH_OFFSET = 20.0;       // 기준값 +20%에서 끝까지 열림 (입김에 크게 반응)
float LEVEL_LOW  = 75.0;              // 고정값 (AUTO_THRESHOLD = false일 때)
float LEVEL_HIGH = 95.0;
const float CLOSE_LEVEL = 0.05;       // 이 아래면 최하 위치로

// 자동 닫힘: 마지막으로 열린 뒤 OPEN_HOLD_MS가 지나면 습도와 상관없이 닫힘
// 닫힌 뒤 습도가 2초 사이 REOPEN_RISE % 이상 오르면(새 입김) 다시 열림
const bool  AUTO_CLOSE   = true;
const unsigned long OPEN_HOLD_MS = 8000;   // 열린 상태 유지 시간 (짧게: 5000, 길게: 15000)
const float REOPEN_RISE  = 3.0;

// ---------- 시간 (ms) ----------
const unsigned long SENSOR_INTERVAL = 2000;
const unsigned long SERIAL_INTERVAL = 1000;
const unsigned long FADE_TIME       = 2000;
const unsigned long FRAME_INTERVAL  = 20;

// ---------- 패널 / 서보 (360도 회전형) ----------
// 배열 순서: 패널1, 패널2, 패널3, 패널4
const uint8_t NUM_PANELS = 4;
const bool    PANEL_ENABLED[NUM_PANELS] = { true, true, true, true };    // 연결한 패널만 true
const uint8_t SERVO_CH[NUM_PANELS]      = { 5, 4, 15, 13 }; // PCA9685 자리 번호, 이 순서대로 움직임 (8번 줄은 센서 전원)

const int STOP_US[NUM_PANELS]  = { 1500, 1500, 1500, 1500 }; // 멈춤
const int CLOSE_US[NUM_PANELS] = { 1400, 1400, 1400, 1400 }; // 실 감는 방향 (닫힘)
const int OPEN_US[NUM_PANELS]  = { 1600, 1600, 1600, 1600 }; // 실 푸는 방향 (열림)

// 방향 뒤집기: j를 눌렀는데 실이 감기는 패널은 true (수동 모드에서 r 키로 시험 가능)
const bool REVERSE[NUM_PANELS] = { true, true, true, true };    // 4개 모두 반대 (실제 설치 기준)

// 움직이는 범위 = 닫힌 위치에서 서보를 푼 시간 (ms)
const long MIN_OPEN_MS[NUM_PANELS] = { 0, 0, 0, 0 };            // 최하 (가장 닫힌 위치)
const long MAX_OPEN_MS[NUM_PANELS] = { 3500, 3500, 3500, 3500 }; // 최대 (가장 열린 위치) ← 보면서 조정
const float CLOSE_SCALE[NUM_PANELS] = { 1.0, 1.0, 1.0, 1.0 };   // 닫을 때 시간 배율 (덜 닫히면 1.1, 1.2 …)

const unsigned long STEP_MS = 400;    // 이보다 작은 변화는 무시 (한 번에 크게 움직이게)
const unsigned long JOG_MS  = 100;    // 수동 조정 1번에 움직이는 시간

// =====================================================
DHT dht(DHTPIN, DHTTYPE);
Adafruit_PWMServoDriver pwm = Adafruit_PWMServoDriver(0x40);
Adafruit_NeoPixel strip(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);

float temperature = NAN;
float humidity    = NAN;
float level       = 0;                     // 0.0 = 최하, 1.0 = 최대
long  posMs[NUM_PANELS] = { 0, 0, 0, 0 };  // 각 패널이 지금 열린 정도 (푼 시간, ms)

float currentBrightness = BASE_BRIGHTNESS;
float fadeFrom = BASE_BRIGHTNESS;
float fadeTo   = BASE_BRIGHTNESS;
unsigned long fadeStart = 0;
bool fading = false;
bool ledDimmed  = false;
bool ledTest    = false;               // 'm' 키: LED 최대 밝기 고정 테스트
bool powerOn    = true;                // 'n' 키: 켜기, 'f' 키: 끄기 (웹사이트에서도 보냄)
const bool START_IN_MANUAL = false;    // true면 켤 때 수동 모드로 시작 (값 맞출 때만)
bool manualMode = START_IN_MANUAL;     // 'x' 키: 수동 조정 모드
uint8_t selPanel = 0;                  // 수동 모드에서 고른 패널 (0 = 패널1)
bool revDir[NUM_PANELS];               // 실제 사용하는 방향 (REVERSE에서 시작, r 키로 바꿈)
bool holdClosed = false;               // 자동 닫힘 후 새 입김을 기다리는 중
unsigned long lastOpenMove = 0;        // 마지막으로 패널이 '열리는 쪽'으로 움직인 시각

int openUs(uint8_t i)  { return revDir[i] ? CLOSE_US[i] : OPEN_US[i]; }
int closeUs(uint8_t i) { return revDir[i] ? OPEN_US[i]  : CLOSE_US[i]; }

unsigned long lastSensor = 0;
unsigned long lastSerial = 0;
unsigned long lastFrame  = 0;

// ---------------- LED ----------------
void applyBrightness(uint8_t b) {
  strip.fill(strip.Color(b, b, b));   // 흰색, 세 스트립 동일
  strip.show();
}

void startFade(float target) {
  fadeFrom  = currentBrightness;
  fadeTo    = target;
  fadeStart = millis();
  fading    = true;
}

void updateFade() {
  if (!fading) return;
  if (millis() - lastFrame < FRAME_INTERVAL) return;
  lastFrame = millis();

  float t = (float)(millis() - fadeStart) / FADE_TIME;
  if (t >= 1.0) {
    t = 1.0;
    fading = false;
  }
  float s = t * t * (3.0 - 2.0 * t);  // 부드러운 S자 곡선
  currentBrightness = fadeFrom + (fadeTo - fadeFrom) * s;
  applyBrightness((uint8_t)(currentBrightness + 0.5));
}

float levelBrightness() {
  return BASE_BRIGHTNESS + level * (MAX_BRIGHTNESS - BASE_BRIGHTNESS);
}

// 서보가 움직이기 직전: USB 전원이면 LED를 기본 밝기로 낮춤
void dimForServo() {
  if (!USB_POWER || ledDimmed) return;
  if (currentBrightness > BASE_BRIGHTNESS) applyBrightness(BASE_BRIGHTNESS);
  ledDimmed = true;
}

void restoreAfterServo() {
  if (!ledDimmed) return;
  applyBrightness((uint8_t)(currentBrightness + 0.5));
  ledDimmed = false;
}

// ---------------- 서보 / 패널 ----------------
void runServo(uint8_t i, int us, unsigned long ms) {
  if (ms == 0) return;
  dimForServo();
  pwm.writeMicroseconds(SERVO_CH[i], us);
  delay(ms);
  pwm.writeMicroseconds(SERVO_CH[i], STOP_US[i]);
}

// 패널을 목표 열림 정도(0.0~1.0)로 이동 (MIN~MAX 범위 안에서만)
void movePanelTo(uint8_t i, float lv) {
  if (!PANEL_ENABLED[i]) return;

  long target;
  if (lv < CLOSE_LEVEL) target = MIN_OPEN_MS[i];
  else target = MIN_OPEN_MS[i] + (long)(lv * (MAX_OPEN_MS[i] - MIN_OPEN_MS[i]));

  long diff = target - posMs[i];
  if (diff == 0) return;
  bool atEnd = (target == MIN_OPEN_MS[i] || target == MAX_OPEN_MS[i]);
  if (!atEnd && abs(diff) < (long)STEP_MS) return;   // 중간의 작은 변화는 무시 (끝 위치는 항상 맞춤)

  if (diff > 0) {
    runServo(i, openUs(i), diff);                                     // 더 열기
    lastOpenMove = millis();
  } else {
    runServo(i, closeUs(i), (unsigned long)(-diff * CLOSE_SCALE[i])); // 닫기
  }
  posMs[i] = target;
}

void updatePanels(float lv) {
  for (uint8_t i = 0; i < NUM_PANELS; i++) movePanelTo(i, lv);   // 한 번에 1개씩
  restoreAfterServo();
}

// ---------------- 센서 ----------------
float humidityToLevel(float h) {
  float lv = (h - LEVEL_LOW) / (LEVEL_HIGH - LEVEL_LOW);
  if (lv < 0) lv = 0;
  if (lv > 1) lv = 1;
  return lv;
}

void readSensor() {
  float h = dht.readHumidity();
  float t = dht.readTemperature();
  if (isnan(h) || isnan(t)) {
    Serial.println("Sensor read failed");
    return;
  }
  float prev  = humidity;              // 2초 전 값
  humidity    = h;
  temperature = t;
  float lv    = humidityToLevel(humidity);

  if (AUTO_CLOSE) {
    if (lv < CLOSE_LEVEL) {
      holdClosed = false;              // 습도가 원래대로 → 초기화
    } else if (holdClosed) {
      if (!isnan(prev) && humidity - prev >= REOPEN_RISE) {
        holdClosed = false;            // 새 입김 → 다시 열기
      } else {
        lv = 0;                        // 닫힌 상태 유지
      }
    } else if (lastOpenMove != 0 && millis() - lastOpenMove >= OPEN_HOLD_MS) {
      holdClosed = true;               // 유지 시간 끝 → 자동 닫힘
      lv = 0;
      Serial.println("Auto close: hold time over");
    }
  }
  level = lv;

  if (!powerOn) return;                         // 꺼진 상태: 빛과 패널은 그대로 (꺼짐, 닫힘)
  if (!ledTest) startFade(levelBrightness());   // LED 비례
  if (!manualMode) updatePanels(level);         // 패널 비례
}

// 조명 켜기 / 끄기 (시리얼 'n' / 'f', 웹사이트에서도 같은 명령을 보냄)
void setPower(bool on) {
  if (powerOn == on) return;
  powerOn = on;
  if (on) {
    Serial.println("POWER: ON");
    startFade(levelBrightness());
    if (!manualMode) updatePanels(level);
  } else {
    Serial.println("POWER: OFF");
    ledTest = false;
    startFade(0);                               // 빛 끄기
    updatePanels(0);                            // 패널 닫기
  }
}

// 방 습도를 3번(약 6초) 재서 평균을 기준값으로 사용
void calibrateHumidity() {
  if (!AUTO_THRESHOLD) return;
  Serial.println("Measuring room humidity (6 s). Do not breathe on sensor...");
  float sum = 0;
  int count = 0;
  for (int k = 0; k < 3; k++) {
    delay(2000);
    float h = dht.readHumidity();
    if (!isnan(h)) {
      sum += h;
      count++;
    }
  }
  if (count == 0) {
    Serial.println("Sensor failed. Using fixed thresholds.");
    return;
  }
  float base = sum / count;
  LEVEL_LOW  = base + LOW_OFFSET;
  LEVEL_HIGH = min(base + HIGH_OFFSET, 99.0f);
  if (LEVEL_HIGH < LEVEL_LOW + 5.0f) LEVEL_HIGH = LEVEL_LOW + 5.0f;
  Serial.print("Room humidity: ");
  Serial.print(base, 1);
  Serial.print(" %  -> opens from ");
  Serial.print(LEVEL_LOW, 1);
  Serial.print(" %, max open at ");
  Serial.print(LEVEL_HIGH, 1);
  Serial.println(" %");
}

void printStatus() {
  Serial.print("Temp: ");
  Serial.print(temperature, 1);
  Serial.print(" C  Humi: ");
  Serial.print(humidity, 1);
  Serial.print(" %  Level: ");
  Serial.print((int)(level * 100));
  Serial.print(" %  LED: ");
  Serial.print((int)(currentBrightness + 0.5));
  Serial.print("  Pos(ms): ");
  for (uint8_t i = 0; i < NUM_PANELS; i++) {
    Serial.print(posMs[i]);
    Serial.print(i < NUM_PANELS - 1 ? " / " : "");
  }
  if (manualMode) Serial.print("  [MANUAL]");
  if (!powerOn) Serial.print("  [OFF]");
  Serial.println();

  // 웹사이트용 한 줄: DATA,습도,온도,레벨%,LED밝기,전원,패널1%,패널2%,패널3%,패널4%
  Serial.print("DATA,");
  Serial.print(humidity, 1);
  Serial.print(",");
  Serial.print(temperature, 1);
  Serial.print(",");
  Serial.print(powerOn ? (int)(level * 100) : 0);
  Serial.print(",");
  Serial.print((int)(currentBrightness + 0.5));
  Serial.print(",");
  Serial.print(powerOn ? 1 : 0);
  for (uint8_t i = 0; i < NUM_PANELS; i++) {
    Serial.print(",");
    Serial.print((int)(posMs[i] * 100 / MAX_OPEN_MS[i]));
  }
  Serial.println();
}

// ---------------- 키 입력 ----------------
void printManualHelp() {
  Serial.println("MANUAL ON: 1~4 = select panel, j = open 0.1s, k = close 0.1s,");
  Serial.println("           r = reverse direction, z = set here as CLOSED, x = exit to auto");
  Serial.print("Selected panel ");
  Serial.println(selPanel + 1);
}

void handleKey(char cmd) {
  if (cmd == 'x') {
    manualMode = !manualMode;
    if (manualMode) printManualHelp();
    else Serial.println("MANUAL OFF: back to auto");
  } else if (manualMode && cmd >= '1' && cmd <= '4') {
    selPanel = cmd - '1';
    Serial.print("Selected panel ");
    Serial.println(selPanel + 1);
  } else if (manualMode && (cmd == 'j' || cmd == 'k')) {
    uint8_t i = selPanel;
    if (cmd == 'j') {
      runServo(i, openUs(i), JOG_MS);
      posMs[i] += JOG_MS;
    } else {
      runServo(i, closeUs(i), JOG_MS);    // 0 아래로도 감을 수 있음 (닫힘 맞추기용)
      posMs[i] -= JOG_MS;
      if (posMs[i] < 0) posMs[i] = 0;
    }
    restoreAfterServo();
    Serial.print("Panel ");
    Serial.print(i + 1);
    Serial.print(" position: ");
    Serial.print(posMs[i]);
    Serial.println(" ms");
  } else if (manualMode && cmd == 'r') {
    revDir[selPanel] = !revDir[selPanel];
    Serial.print("Panel ");
    Serial.print(selPanel + 1);
    Serial.println(revDir[selPanel] ? ": direction REVERSED" : ": direction NORMAL");
  } else if (manualMode && cmd == 'z') {
    posMs[selPanel] = 0;
    Serial.print("Panel ");
    Serial.print(selPanel + 1);
    Serial.println(": current position saved as CLOSED (0 ms)");
  } else if (cmd == 'c') {
    updatePanels(0);                   // 최하 위치로
    Serial.println("Moved to MIN position");
  } else if (cmd == 'b' && level < CLOSE_LEVEL) {
    calibrateHumidity();               // 시연 장소에서 기준 다시 잡기
  } else if (cmd == 'n') {
    setPower(true);
  } else if (cmd == 'f') {
    setPower(false);
  } else if (cmd == 'm' && powerOn) {
    ledTest = !ledTest;                // LED 최대 밝기 테스트 켜기/끄기
    Serial.println(ledTest ? "LED TEST: MAX ON" : "LED TEST: OFF");
    startFade(ledTest ? MAX_BRIGHTNESS : levelBrightness());
  }
}

// ---------------- setup / loop ----------------
void setup() {
  Serial.begin(9600);
  dht.begin();
  for (uint8_t i = 0; i < NUM_PANELS; i++) revDir[i] = REVERSE[i];

  strip.begin();
  applyBrightness(BASE_BRIGHTNESS);

  pwm.begin();
  pwm.setOscillatorFrequency(27000000);
  pwm.setPWMFreq(50);
  delay(10);
  for (uint8_t i = 0; i < NUM_PANELS; i++) pwm.writeMicroseconds(SERVO_CH[i], STOP_US[i]);

  Serial.println("Lamp start. Panels are assumed CLOSED now.");
  updatePanels(0);                     // 최하 위치로 (MIN_OPEN_MS가 0이면 움직이지 않음)

  calibrateHumidity();
  Serial.println("Ready. Keys: x = manual adjust, c = to MIN, b = re-measure humidity, m = LED max test");
  if (manualMode) printManualHelp();

  lastSensor = millis();
}

void loop() {
  unsigned long now = millis();

  if (now - lastSensor >= SENSOR_INTERVAL) {
    lastSensor = now;
    readSensor();
  }

  updateFade();

  if (Serial.available()) handleKey(Serial.read());

  if (millis() - lastSerial >= SERIAL_INTERVAL) {
    lastSerial = millis();
    printStatus();
  }
}
