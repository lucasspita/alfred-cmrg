"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { useGoogleStatus, useGoogleEvents } from "@/lib/use-google-calendar"

const eventTypeStyles = {
  meeting: "bg-blue-500",
  task: "bg-amber-500",
  reminder: "bg-green-500",
  external: "bg-blue-500",
}

export function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const { status } = useGoogleStatus()

  // When connected, pull the visible month's events from Google.
  const monthStart = useMemo(
    () => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
    [currentDate],
  )
  const monthEnd = useMemo(
    () => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59),
    [currentDate],
  )
  const { events: googleEvents } = useGoogleEvents(status.isConnected, {
    timeMin: monthStart,
    timeMax: monthEnd,
  })

  // Bucket events by day-of-month for the visible month.
  const events = useMemo(() => {
    if (!status.isConnected) return []
    return googleEvents
      .filter(
        (e) =>
          e.startDate.getMonth() === currentDate.getMonth() &&
          e.startDate.getFullYear() === currentDate.getFullYear(),
      )
      .map((e) => ({ date: e.startDate.getDate(), title: e.title, type: e.type as string }))
  }, [status.isConnected, googleEvents, currentDate])

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const daysInMonth = getDaysInMonth(currentDate)
  const firstDay = getFirstDayOfMonth(currentDate)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i)

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const getEventsForDay = (day: number) => {
    return events.filter((event) => event.date === day)
  }

  const isToday = (day: number) => {
    const today = new Date()
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    )
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-foreground">
              {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {status.isConnected ? "Your Google Calendar events" : "Connect Google Calendar to see events"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={goToPreviousMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={goToNextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button size="sm" className="ml-2">
              <Plus className="h-4 w-4 mr-1" />
              Add Event
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium text-muted-foreground py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {/* Empty days from previous month */}
          {emptyDays.map((_, index) => (
            <div key={`empty-${index}`} className="h-24 p-1" />
          ))}

          {/* Days of current month */}
          {days.map((day) => {
            const dayEvents = getEventsForDay(day)
            return (
              <div
                key={day}
                className={`h-24 p-1 rounded-lg border transition-colors cursor-pointer hover:bg-secondary/50 ${
                  isToday(day)
                    ? "border-primary bg-primary/5"
                    : "border-transparent"
                }`}
              >
                <div
                  className={`text-sm font-medium mb-1 ${
                    isToday(day) ? "text-primary" : "text-foreground"
                  }`}
                >
                  {day}
                </div>
                <div className="space-y-1">
                  {dayEvents.slice(0, 2).map((event, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-1"
                    >
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${
                          eventTypeStyles[event.type as keyof typeof eventTypeStyles] ??
                          "bg-muted-foreground"
                        }`}
                      />
                      <span className="text-xs text-muted-foreground truncate">
                        {event.title}
                      </span>
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <span className="text-xs text-muted-foreground">
                      +{dayEvents.length - 2} more
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
            <span className="text-muted-foreground">Meetings</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            <span className="text-muted-foreground">Tasks</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
            <span className="text-muted-foreground">Reminders</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
