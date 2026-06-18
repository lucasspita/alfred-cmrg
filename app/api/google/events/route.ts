import { type NextRequest, NextResponse } from "next/server"
import { mapGoogleToLocalEvent, mapLocalToGoogleEvent } from "@/lib/google-calendar"
import { getAuthedClient, getMeta } from "@/lib/google-token-store"

// Lists events across the selected calendars within a time window.
export async function GET(request: NextRequest) {
  const client = await getAuthedClient()
  if (!client) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 })
  }

  const params = request.nextUrl.searchParams
  const meta = await getMeta()
  const calendars =
    params.get("calendarId")?.split(",").filter(Boolean) ??
    meta.selectedCalendars ??
    ["primary"]

  const now = new Date()
  const timeMin = params.get("timeMin")
    ? new Date(params.get("timeMin")!)
    : new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const timeMax = params.get("timeMax")
    ? new Date(params.get("timeMax")!)
    : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

  try {
    const results = await Promise.all(
      calendars.map(async (calendarId) => {
        const { events } = await client.listEvents(calendarId, {
          timeMin,
          timeMax,
          singleEvents: true,
          orderBy: "startTime",
          maxResults: 250,
        })
        return events.map((e) => mapGoogleToLocalEvent(e, calendarId))
      }),
    )
    const events = results.flat().sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
    return NextResponse.json({ events })
  } catch (err) {
    console.error("[v0] Failed to list events:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "list_failed" },
      { status: 500 },
    )
  }
}

// Creates a new event on a Google calendar.
export async function POST(request: NextRequest) {
  const client = await getAuthedClient()
  if (!client) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const meta = await getMeta()
    const calendarId: string = body.calendarId || meta.selectedCalendars?.[0] || "primary"

    const googlePayload = mapLocalToGoogleEvent({
      title: body.title,
      description: body.description,
      location: body.location,
      startDate: new Date(body.startDate),
      endDate: new Date(body.endDate ?? body.startDate),
      isAllDay: body.isAllDay,
      status: body.status,
      attendees: body.attendees,
      reminders: body.reminders,
    })

    const created = await client.createEvent(calendarId, googlePayload)
    return NextResponse.json({ event: mapGoogleToLocalEvent(created, calendarId) })
  } catch (err) {
    console.error("[v0] Failed to create event:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "create_failed" },
      { status: 500 },
    )
  }
}
