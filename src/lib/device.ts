// Supabase 실시간 연결
// sensor_readings: device_id "lamp-01" = 습도, "lamp-01-level" = 볕 레벨(%)
// device_state: led_on = 조명 전원 (웹에서 바꾸면 노트북 브리지가 아두이노로 전달)
import type { RealtimeChannel } from "@supabase/supabase-js"
import { DEVICE_ID, LEVEL_DEVICE_ID } from "../product"
import { db, IS_DEMO_MODE } from "./supabase"
import type { LinkStatus } from "./lamp"

type CloudHandlers = {
  onHumidity: (value: number) => void
  onLevel: (value: number) => void
  onPower: (on: boolean) => void
  onStatus: (status: LinkStatus) => void
}

let channel: RealtimeChannel | null = null

export const CLOUD_AVAILABLE = !IS_DEMO_MODE

type Row = { device_id?: string; value?: number; led_on?: boolean }

export async function connectCloud(handlers: CloudHandlers): Promise<void> {
  await disconnectCloud()
  if (!CLOUD_AVAILABLE) {
    handlers.onStatus("unsupported")
    return
  }
  handlers.onStatus("connecting")

  const latest = async (deviceId: string) => {
    const { data } = await db
      .from("sensor_readings")
      .select("value")
      .eq("device_id", deviceId)
      .order("created_at", { ascending: false })
      .limit(1)
    const value = Number(data?.[0]?.value)
    return Number.isFinite(value) ? value : null
  }

  const [humidity, level, power] = await Promise.all([
    latest(DEVICE_ID),
    latest(LEVEL_DEVICE_ID),
    loadCloudPower(),
  ])
  if (humidity !== null) handlers.onHumidity(humidity)
  if (level !== null) handlers.onLevel(level / 100)
  if (power !== null) handlers.onPower(power)

  channel = db
    .channel(`byeot-${DEVICE_ID}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "sensor_readings",
        filter: `device_id=in.(${DEVICE_ID},${LEVEL_DEVICE_ID})`,
      },
      (payload) => {
        const row = payload.new as Row
        const value = Number(row.value)
        if (!Number.isFinite(value)) return
        if (row.device_id === DEVICE_ID) handlers.onHumidity(value)
        if (row.device_id === LEVEL_DEVICE_ID) handlers.onLevel(value / 100)
      },
    )
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "device_state",
        filter: `device_id=eq.${DEVICE_ID}`,
      },
      (payload) => {
        const row = payload.new as Row
        if (typeof row.led_on === "boolean") handlers.onPower(row.led_on)
      },
    )
    .subscribe((status) => {
      if (status === "SUBSCRIBED") handlers.onStatus("connected")
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        handlers.onStatus("error")
      }
    })
}

export async function disconnectCloud(): Promise<void> {
  if (channel) {
    await db.removeChannel(channel)
    channel = null
  }
}

export async function setCloudPower(on: boolean): Promise<boolean> {
  if (!CLOUD_AVAILABLE) return false
  const { error } = await db
    .from("device_state")
    .update({ led_on: on, updated_at: new Date().toISOString() })
    .eq("device_id", DEVICE_ID)
  return !error
}

async function loadCloudPower(): Promise<boolean | null> {
  const { data, error } = await db
    .from("device_state")
    .select("led_on")
    .eq("device_id", DEVICE_ID)
    .maybeSingle()
  if (error || !data) return null
  return Boolean(data.led_on)
}
