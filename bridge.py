#!/usr/bin/env python3
"""볕 BYEOT 브리지: 아두이노(USB) <-> Supabase <-> 웹사이트

- 아두이노가 1초마다 보내는 'DATA,...' 줄을 읽어 2초마다 Supabase에 올린다.
    sensor_readings: device_id "lamp-01" = 습도, "lamp-01-level" = 볕 레벨(%)
- 웹사이트에서 켜기/끄기를 누르면 device_state.led_on이 바뀌고,
  이 스크립트가 그 값을 읽어 아두이노에 'n'(켜기) / 'f'(끄기)를 보낸다.

실행 전:
  1) pip install pyserial supabase python-dotenv
  2) 이 폴더의 .env 파일에 VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY를 적는다.
  3) 아래 SERIAL_PORT를 아두이노 IDE에 보이는 포트로 바꾼다.
  4) 아두이노 IDE의 시리얼 모니터는 닫는다. (포트는 한 프로그램만 쓸 수 있다)
실행: python3 bridge.py
"""

import logging
import os
import sys
import time
from pathlib import Path

import serial
from dotenv import load_dotenv
from supabase import Client, create_client

SERIAL_PORT = "/dev/cu.usbmodem101"  # 아두이노 IDE 아래쪽에 보이는 포트 이름
BAUD_RATE = 9600
DEVICE_ID = "lamp-01"
LEVEL_DEVICE_ID = "lamp-01-level"
UPLOAD_INTERVAL = 2.0  # 초
POWER_POLL_INTERVAL = 1.0  # 초
PROJECT_DIR = Path(__file__).resolve().parent

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(message)s")
log = logging.getLogger("byeot")


def make_client() -> Client:
    load_dotenv(PROJECT_DIR / ".env")
    url = os.getenv("VITE_SUPABASE_URL")
    key = os.getenv("VITE_SUPABASE_ANON_KEY")
    if not url or not key:
        raise RuntimeError(".env에 VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY가 필요해요.")
    return create_client(url, key)


def parse_data(line: str):
    if not line.startswith("DATA,"):
        return None
    try:
        parts = [float(x) for x in line.split(",")[1:]]
    except ValueError:
        return None
    if len(parts) < 9:
        return None
    return {"humidity": parts[0], "level": parts[2], "power": parts[4] == 1}


def read_power(client: Client):
    try:
        res = (
            client.table("device_state")
            .select("led_on")
            .eq("device_id", DEVICE_ID)
            .limit(1)
            .execute()
        )
    except Exception as error:  # noqa: BLE001
        log.warning("전원 상태를 읽지 못했어요: %s", error)
        return None
    if not res.data:
        return None
    return bool(res.data[0]["led_on"])


def main() -> int:
    try:
        client = make_client()
    except RuntimeError as error:
        log.error("%s", error)
        return 1

    try:
        arduino = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=0.2)
    except serial.SerialException as error:
        log.error("포트를 열 수 없어요 (%s). 포트 이름과 시리얼 모니터가 닫혀 있는지 확인해 주세요.", error)
        return 1

    log.info("연결됨: %s. 멈추려면 Ctrl+C", SERIAL_PORT)
    time.sleep(2)  # 포트를 열면 아두이노가 재시작한다

    latest = None
    last_upload = 0.0
    last_poll = 0.0
    sent_power = None

    try:
        while True:
            raw = arduino.readline()
            if raw:
                line = raw.decode("utf-8", errors="replace").strip()
                data = parse_data(line)
                if data:
                    latest = data

            now = time.time()

            if latest and now - last_upload >= UPLOAD_INTERVAL:
                last_upload = now
                rows = [
                    {"device_id": DEVICE_ID, "value": round(latest["humidity"])},
                    {"device_id": LEVEL_DEVICE_ID, "value": round(latest["level"])},
                ]
                try:
                    client.table("sensor_readings").insert(rows).execute()
                    log.info("올림: 습도 %s%%, 볕 %s%%", rows[0]["value"], rows[1]["value"])
                except Exception as error:  # noqa: BLE001
                    log.warning("올리지 못했어요: %s", error)

            if now - last_poll >= POWER_POLL_INTERVAL:
                last_poll = now
                power = read_power(client)
                if power is not None and power != sent_power:
                    arduino.write(b"n" if power else b"f")
                    sent_power = power
                    log.info("조명 %s", "켜기" if power else "끄기")
    except KeyboardInterrupt:
        log.info("종료")
    finally:
        arduino.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
