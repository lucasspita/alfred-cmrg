import { type NextRequest, NextResponse } from "next/server"
import { mapGoogleToLocalEvent, mapLocalToGoogleEvent } from "@/lib/google-calendar"
import { getAuthedClient, getMeta, saveMeta } from "@/lib/google-token-store"
import type { CalendarEvent, SyncOperation } from "@/lib/types/google-calendar"

interface PushPayload {
  id: string
  title: string
  description?: string
  location?: string
  startDate: string
  endDate?: string
  isAllDay?: boolean
  status?: "scheduled" | "completed" | "cancelled"
  attendees?: string[]
  source?: string
  googleEventId?: string
}

// Two-way sync: pulls Google events for the client to merge, and pushes the
// client's locally-created events up to Google, returning id mappings so the
// client can record googleEventId on its stored events.
export async function POST(request: NextRequest) {
  const client = await getAuthedClient()
  if (!client) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 })
  }

  const operation: SyncOperation = {
    id: `sync_${Date.now()}`,
    type: "manual",
    status: "in_progress",
    startedAt: new Date(),
    eventsCreated: 0,
    eventsUpdated: 0,
    eventsDeleted: 0,
    conflictsFound: 0,
    errors: [],
  }

  try {
    const body = await request.json().catch(() => ({}))
    const direction: "both" | "pull" | "push" = body.direction ?? "both"
    const meta = await getMeta()
    const calendars = meta.selectedCalendars ?? ["primary"]
    const primary = calendars[0] || "primary"

    const now = new Date()
    const timeMin = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const timeMax = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    // PULL: gather Google events across selected calendars.
    let pulled: CalendarEvent[] = []
    if (direction === "both" || direction === "pull") {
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
      pulled = results.flat()
    }

    // PUSH: create local-only events on Google, return id mappings.
    const pushed: { localId: string; googleEventId: string; googleCalendarId: string }[] = []
    if (direction === "both" || direction === "push") {
      const toPush: PushPayload[] = Array.isArray(body.localEvents) ? body.localEvents : []
      for (const local of toPush) {
        // Skip events that originated from Google or were already synced.
        if (local.source === "google_calendar" || local.googleEventId) continue
        try {
          const payload = mapLocalToGoogleEvent({
            title: local.title,
            description: local.description,
            location: local.location,
            startDate: new Date(local.startDate),
            endDate: new Date(local.endDate ?? local.startDate),
            isAllDay: local.isAllDay,
            status: local.status,
            attendees: local.attendees,
          })
          const created = await client.createEvent(primary, payload)
          pushed.push({ localId: local.id, googleEventId: created.id, googleCalendarId: primary })
          operation.eventsCreated++
        } catch (err) {
          operation.errors.push({
            timestamp: new Date(),
            message: `Failed to push "${local.title}": ${err instanceof Error ? err.message : "error"}`,
            code: "PUSH_ERROR",
            eventId: local.id,
          })
        }
      }
    }

    operation.status = "completed"
    operation.completedAt = new Date()
    const lastSyncAt = new Date().toISOString()
    await saveMeta({ lastSyncAt })

    return NextResponse.json({ operation, pulled, pushed, lastSyncAt })
  } catch (err) {
    console.error("[v0] Sync failed:", err)
    operation.status = "failed"
    operation.errors.push({
      timestamp: new Date(),
      message: err instanceof Error ? err.message : "Unknown sync error",
      code: "SYNC_FAILED",
    })
    return NextResponse.json({ operation }, { status: 500 })
  }
}
