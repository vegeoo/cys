import { useCallback, useEffect, useRef, useState } from "react"
import {
  HW,
  INITIAL_STATE,
  DEMO_BASE_HUMIDITY,
  DEMO_TEMPERATURE,
  levelFromHumidity,
  stateFromLevel,
  type LampState,
  type LinkStatus,
  type Source,
} from "./lamp"
import { CLOUD_AVAILABLE, connectCloud, disconnectCloud, setCloudPower } from "./device"
import { USB_SUPPORTED, connectUsb, disconnectUsb, sendUsbPower } from "./serial"

export type LampController = {
  state: LampState
  source: Source
  status: LinkStatus
  autoClosed: boolean
  demoHumidity: number
  setDemoHumidity: (value: number) => void
  breathing: boolean
  setBreathing: (on: boolean) => void
  setSource: (source: Source) => void
  togglePower: () => void
}

export function useLamp(): LampController {
  const [source, setSourceState] = useState<Source>("demo")
  const [status, setStatus] = useState<LinkStatus>("connected")
  const [state, setState] = useState<LampState>(INITIAL_STATE)

  // 데모: 하드웨어와 같은 규칙 (기준 습도 +3% 열림, +20% 최대, 8초 후 자동 닫힘)
  const [demoHumidity, setDemoHumidityState] = useState(DEMO_BASE_HUMIDITY)
  const [demoPower, setDemoPower] = useState(true)
  const [autoClosed, setAutoClosed] = useState(false)
  const openSince = useRef<number | null>(null)
  const [breathing, setBreathing] = useState(false)
  const closedAtHumidity = useRef(0)

  // 실시간(클라우드) 값
  const cloud = useRef({ humidity: null as number | null, level: 0, power: true })

  const applyCloud = useCallback(() => {
    const c = cloud.current
    setState(stateFromLevel(c.humidity, c.level, c.power))
  }, [])

  // 데모 상태 계산
  useEffect(() => {
    if (source !== "demo") return
    const raw = levelFromHumidity(demoHumidity)
    if (raw === 0) {
      setAutoClosed(false)
      openSince.current = null
    }
    const level = autoClosed ? 0 : raw
    setState(stateFromLevel(demoHumidity, level, demoPower, DEMO_TEMPERATURE))
    if (level > 0 && demoPower && openSince.current === null) openSince.current = Date.now()
  }, [source, demoHumidity, demoPower, autoClosed])

  // 데모: 열린 뒤 8초가 지나면 닫힘
  useEffect(() => {
    if (source !== "demo" || autoClosed || !demoPower) return
    if (levelFromHumidity(demoHumidity) === 0) return
    const timer = window.setTimeout(() => {
      setAutoClosed(true)
      closedAtHumidity.current = demoHumidity
      openSince.current = null
    }, HW.holdMs)
    return () => window.clearTimeout(timer)
  }, [source, demoHumidity, demoPower, autoClosed])

  // 데모: 누르고 있으면 숨처럼 습도가 오르고, 떼면 천천히 돌아온다
  useEffect(() => {
    if (source !== "demo") return
    const timer = window.setInterval(
      () => {
        setDemoHumidityState((current) => {
          if (breathing) return Math.min(95, current + 1)
          if (current > DEMO_BASE_HUMIDITY) return current - 1
          return current
        })
      },
      breathing ? 70 : 260,
    )
    return () => window.clearInterval(timer)
  }, [source, breathing])

  // 닫힌 뒤 새로 숨을 불면 다시 열림
  useEffect(() => {
    if (breathing && autoClosed && demoHumidity - closedAtHumidity.current >= 3) setAutoClosed(false)
  }, [breathing, autoClosed, demoHumidity])

  const setDemoHumidity = (value: number) => {
    // 닫힌 뒤 습도가 3% 이상 더 오르면 (새 입김) 다시 열림
    if (autoClosed && value - closedAtHumidity.current >= 3) setAutoClosed(false)
    setDemoHumidityState(value)
  }

  const setSource = async (next: Source) => {
    if (next === source) return
    await disconnectCloud()
    await disconnectUsb()
    setSourceState(next)

    if (next === "demo") {
      setStatus("connected")
      return
    }

    setState(stateFromLevel(null, 0, true))

    if (next === "cloud") {
      if (!CLOUD_AVAILABLE) {
        setStatus("unsupported")
        return
      }
      cloud.current = { humidity: null, level: 0, power: true }
      await connectCloud({
        onHumidity: (value) => {
          cloud.current.humidity = value
          applyCloud()
        },
        onLevel: (value) => {
          cloud.current.level = value
          applyCloud()
        },
        onPower: (on) => {
          cloud.current.power = on
          applyCloud()
        },
        onStatus: setStatus,
      })
      return
    }

    if (!USB_SUPPORTED) {
      setStatus("unsupported")
      return
    }
    setStatus("connecting")
    try {
      await connectUsb(
        (next) => {
          setStatus("connected")
          setState(next)
        },
        () => setStatus("idle"),
      )
    } catch (error) {
      const name = error instanceof Error ? error.name : ""
      setStatus(name === "NotFoundError" ? "cancelled" : "busy")
    }
  }

  const togglePower = async () => {
    const next = !state.power
    if (source === "demo") {
      setDemoPower(next)
      return
    }
    if (source === "cloud") {
      cloud.current.power = next
      applyCloud()
      const ok = await setCloudPower(next)
      if (!ok) {
        cloud.current.power = !next
        applyCloud()
        setStatus("error")
      }
      return
    }
    await sendUsbPower(next)
  }

  useEffect(() => {
    return () => {
      void disconnectCloud()
      void disconnectUsb()
    }
  }, [])

  return {
    state,
    source,
    status,
    autoClosed: source === "demo" && autoClosed,
    demoHumidity,
    setDemoHumidity,
    breathing,
    setBreathing,
    setSource: (next) => void setSource(next),
    togglePower: () => void togglePower(),
  }
}

// 패널이 실제 조명처럼 '한 장씩 차례로, 일정한 속도로' 움직이도록 시간을 계산한다.
export function usePanelTiming(panels: readonly number[]) {
  const previous = useRef<number[]>([...panels])
  const timing = useRef<{ ms: number; delay: number }[]>(panels.map(() => ({ ms: 0, delay: 0 })))

  const changed = panels.some((value, i) => Math.abs(value - previous.current[i]) > 0.001)
  if (changed) {
    let delay = 0
    timing.current = panels.map((value, i) => {
      const ms = Math.round(Math.abs(value - previous.current[i]) * HW.panelFullMs)
      const entry = { ms, delay }
      delay += ms
      return entry
    })
    previous.current = [...panels]
  }
  return timing.current
}
