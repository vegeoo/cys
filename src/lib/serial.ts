// USB 직접 연결 (Web Serial, 데스크톱 크롬과 엣지에서만 동작)
// 아두이노가 1초마다 보내는 DATA 줄을 읽고, 켜기/끄기 명령('n' / 'f')을 보낸다.
import { parseDataLine, type LampState } from "./lamp"

type SerialPortLike = {
  open: (options: { baudRate: number }) => Promise<void>
  close: () => Promise<void>
  readable: ReadableStream<Uint8Array> | null
  writable: WritableStream<Uint8Array> | null
}

type SerialLike = {
  requestPort: () => Promise<SerialPortLike>
}

function getSerial(): SerialLike | null {
  const nav = navigator as Navigator & { serial?: SerialLike }
  return nav.serial ?? null
}

export const USB_SUPPORTED = typeof navigator !== "undefined" && getSerial() !== null

let port: SerialPortLike | null = null
let reader: ReadableStreamDefaultReader<Uint8Array> | null = null
let keepReading = false

export async function connectUsb(
  onState: (state: LampState) => void,
  onClosed: () => void,
): Promise<boolean> {
  const serial = getSerial()
  if (!serial) return false

  port = await serial.requestPort()
  await port.open({ baudRate: 9600 })
  keepReading = true
  void readLoop(onState, onClosed)
  return true
}

async function readLoop(onState: (state: LampState) => void, onClosed: () => void) {
  const decoder = new TextDecoder()
  let buffer = ""
  try {
    while (keepReading && port?.readable) {
      reader = port.readable.getReader()
      while (keepReading) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() ?? ""
        for (const line of lines) {
          const state = parseDataLine(line.trim())
          if (state) onState(state)
        }
      }
      reader.releaseLock()
      reader = null
    }
  } catch {
    // 케이블이 빠지거나 포트가 닫히면 여기로 온다.
  } finally {
    onClosed()
  }
}

export async function sendUsbPower(on: boolean): Promise<boolean> {
  if (!port?.writable) return false
  const writer = port.writable.getWriter()
  try {
    await writer.write(new TextEncoder().encode(on ? "n" : "f"))
    return true
  } finally {
    writer.releaseLock()
  }
}

export async function disconnectUsb(): Promise<void> {
  keepReading = false
  try {
    await reader?.cancel()
  } catch {
    // 이미 닫힌 경우
  }
  try {
    await port?.close()
  } catch {
    // 이미 닫힌 경우
  }
  port = null
}
