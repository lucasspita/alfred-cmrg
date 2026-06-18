import { type NextRequest, NextResponse } from "next/server"
import { mapGoogleToLocalEvent, mapLocalToGoogleEvent } from "@/lib/google-calendar"
import { getAuthedClient, getMeta } from "@/lib/google-token-store"

// Strips our local "google_" prefix if present to get the raw Google event id.
function rawId(id: string): string {
  return id.startsWith("google_") ? id.slice("google_".length) : id
}

async function resolveCalendarId(request: NextRequest): Promise<string> {
  const fromQuery = request.nextUrl.searchParams.get("calendarId")
  if (fromQuery) return fromQuery
  const meta = await getMeta()
  return meta.selectedCalendars?.[0] || "primary"
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const client = await getAuthedClient()
  if (!client) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 })
  }

  const { id } = await params
  const calendarId = await resolveCalendarId(request)

  try {
    const body = await request.json()
    const payload = mapLocalToGoogleEvent({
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
    const updated = await client.updateEvent(calendarId, rawId(id), payload)
    return NextResponse.json({ event: mapGoogleToLocalEvent(updated, calendarId) })
  } catch (err) {
    console.error("[v0] Failed to update event:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "update_failed" },
      { status: 500 },
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const client = await getAuthedClient()
  if (!client) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 })
  }

  const { id } = await params
  const calendarId = await resolveCalendarId(request)

  try {
    await client.deleteEvent(calendarId, rawId(id))
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[v0] Failed to delete event:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "delete_failed" },
      { status: 500 },
    )
  }
}
