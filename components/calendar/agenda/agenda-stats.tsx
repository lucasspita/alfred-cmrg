"use client"

import { useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Calendar, Clock, CheckSquare, Users } from "lucide-react"
import { useGoogleStatus, useGoogleEvents } from "@/lib/use-google-calendar"

export function AgendaStats() {
  const { status } = useGoogleStatus()
  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])
  const weekEnd = useMemo(() => {
    const d = new Date(today)
    d.setDate(d.getDate() + 7)
    return d
  }, [today])
  const { events } = useGoogleEvents(status.isConnected, { timeMin: today, timeMax: weekEnd })

  const todayEvents = events.filter((e) => {
    const start = new Date(e.startDate)
    start.setHours(0, 0, 0, 0)
    return start.getTime() === today.getTime()
  })

  const weekEvents = events.filter((e) => {
    const start = new Date(e.startDate)
    return start >= today && start < weekEnd
  })

  const meetings = weekEvents.filter((e) => e.type === "meeting").length
  const tasks = weekEvents.filter((e) => e.type === "task").length

  const stats = [
    {
      label: "Today's Events",
      value: todayEvents.length,
      icon: Calendar,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "This Week",
      value: weekEvents.length,
      icon: Clock,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      label: "Meetings",
      value: meetings,
      icon: Users,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
    },
    {
      label: "Tasks Due",
      value: tasks,
      icon: CheckSquare,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.label} className="bg-card border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
