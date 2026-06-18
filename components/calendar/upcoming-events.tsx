"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, MapPin, Users } from "lucide-react"
import Link from "next/link"
import { useGoogleStatus, useGoogleEvents } from "@/lib/use-google-calendar"

const typeStyles = {
  meeting: "bg-blue-100 text-blue-700",
  task: "bg-amber-100 text-amber-700",
  reminder: "bg-green-100 text-green-700",
  external: "bg-blue-100 text-blue-700",
}

function formatDateLabel(d: Date): string {
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)
  if (d.toDateString() === today.toDateString()) return "Today"
  if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow"
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function formatTime(start: Date, end: Date, isAllDay: boolean): string {
  if (isAllDay) return "All Day"
  const opts: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" }
  return `${start.toLocaleTimeString("en-US", opts)} - ${end.toLocaleTimeString("en-US", opts)}`
}

export function UpcomingEvents() {
  const { status } = useGoogleStatus()
  const now = useMemo(() => new Date(), [])
  const future = useMemo(() => new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), [now])
  const { events: googleEvents } = useGoogleEvents(status.isConnected, {
    timeMin: now,
    timeMax: future,
  })

  const events = useMemo(() => {
    if (!status.isConnected) return []
    return googleEvents
      .filter((e) => e.endDate >= now && e.status !== "cancelled")
      .slice(0, 8)
      .map((e) => ({
        id: e.id,
        title: e.title,
        time: formatTime(e.startDate, e.endDate, e.isAllDay),
        date: formatDateLabel(e.startDate),
        type: e.type,
        location: e.location ?? null,
        attendees: e.attendees?.length ?? 0,
      }))
  }, [status.isConnected, googleEvents, now])

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-foreground">Upcoming Events</CardTitle>
          <Link href="/calendar/agenda">
            <Button size="sm" variant="outline">
              View All
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {events.length === 0 && (
          <p className="text-sm text-muted-foreground py-6 text-center">
            {status.isConnected
              ? "No upcoming events in the next 30 days."
              : "Connect Google Calendar to see your upcoming events."}
          </p>
        )}
        {events.map((event) => (
          <div key={event.id} className="rounded-lg bg-secondary/50 p-4">
            <div className="flex items-start justify-between mb-2 gap-2">
              <h4 className="text-sm font-medium text-foreground">{event.title}</h4>
              <Badge
                variant="secondary"
                className={`text-xs ${typeStyles[event.type as keyof typeof typeStyles] ?? ""}`}
              >
                {event.type}
              </Badge>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  {event.date} - {event.time}
                </span>
              </div>

              {event.location && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{event.location}</span>
                </div>
              )}

              {event.attendees > 0 && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Users className="h-3.5 w-3.5" />
                  <span>
                    {event.attendees} attendee{event.attendees > 1 ? "s" : ""}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
