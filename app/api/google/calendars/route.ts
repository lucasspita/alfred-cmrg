import { NextResponse } from "next/server"
import { getAuthedClient, getMeta, saveMeta } from "@/lib/google-token-store"

// Lists the user's Google calendars, flagging which are selected for sync.
export async function GET() {
  const client = await getAuthedClient()
  if (!client) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 })
  }

  try {
    const [calendars, meta] = await Promise.all([client.listCalendars(), getMeta()])
    const selected = meta.selectedCalendars ?? ["primary"]
    return NextResponse.json({
      calendars: calendars.map((c) => ({ ...c, selected: selected.includes(c.id) })),
      selectedCalendars: selected,
    })
  } catch (err) {
    console.error("[v0] Failed to list calendars:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "list_failed" },
      { status: 500 },
    )
  }
}

// Updates which calendars are selected for sync.
export async function PUT(request: Request) {
  const client = await getAuthedClient()
  if (!client) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 })
  }
  const body = await request.json().catch(() => ({}))
  const selectedCalendars: string[] = Array.isArray(body.selectedCalendars)
    ? body.selectedCalendars
    : ["primary"]
  await saveMeta({ selectedCalendars })
  return NextResponse.json({ selectedCalendars })
}
