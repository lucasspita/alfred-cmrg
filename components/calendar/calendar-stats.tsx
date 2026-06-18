"use client"

import { useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Calendar, Clock, Users, Bell } from "lucide-react"
import { useGoogleStatus, useGoogleEvents } from "@/lib/use-google-calendar"

export function CalendarStats() {
  const { status } = useGoogleStatus()
  const now = useMemo(() => new Date(), [])
  const weekAhead = useMemo(() => new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), [now])
  const { events } = useGoogleEvents(status.isConnected, { timeMin: now, timeMax: weekAhead })

  const stats = useMemo(() => {
    const startOfToday = new Date(now)
    startOfToday.setHours(0, 0, 0, 0)
    const endOfToday = new Date(now)
    endOfToday.setHours(23, 59, 59, 999)

    const active = events.filter((e) => e.status !== "cancelled")
    const todayEvents = active.filter(
      (e) => e.startDate >= startOfToday && e.startDate <= endOfToday,
    )
    const meetings = active.filter((e) => e.type === "meeting")
    const reminders = active.filter((e) => e.type === "reminder")

    return [
      { title: "Events Today", value: todayEvents.length, subtitle: "Scheduled", icon: Calendar },
      { title: "This Week", value: active.length, subtitle: "Total events", icon: Clock },
      { title: "Meetings", value: meetings.length, subtitle: "This week", icon: Users },
      { title: "Reminders", value: reminders.length, subtitle: "This week", icon: Bell },
    ]
  }, [events, now])

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
                <stat.icon className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground">
                  {status.isConnected ? stat.value : "—"}
                </h3>
                <p className="text-sm font-medium text-foreground">{stat.title}</p>
                <p className="text-xs text-muted-foreground">
                  {status.isConnected ? stat.subtitle : "Connect Google Calendar"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
