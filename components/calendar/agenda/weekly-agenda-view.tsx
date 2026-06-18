"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useGoogleStatus, useGoogleEvents } from "@/lib/use-google-calendar"
import type { CalendarEvent } from "@/lib/types/google-calendar"

const eventTypeColors: Record<CalendarEvent["type"], string> = {
  meeting: "bg-blue-500",
  task: "bg-amber-500",
  reminder: "bg-green-500",
  shift: "bg-purple-500",
  personal: "bg-pink-500",
  external: "bg-gray-500",
}

export function WeeklyAgendaView() {
  const [weekStart, setWeekStart] = useState(() => {
    const today = new Date()
    const dayOfWeek = today.getDay()
    const start = new Date(today)
    start.setDate(start.getDate() - dayOfWeek)
    start.setHours(0, 0, 0, 0)
    return start
  })

  const goToPreviousWeek = () => {
    const newStart = new Date(weekStart)
    newStart.setDate(newStart.getDate() - 7)
    setWeekStart(newStart)
  }

  const goToNextWeek = () => {
    const newStart = new Date(weekStart)
    newStart.setDate(newStart.getDate() + 7)
    setWeekStart(newStart)
  }

  const goToThisWeek = () => {
    const today = new Date()
    const dayOfWeek = today.getDay()
    const start = new Date(today)
    start.setDate(start.getDate() - dayOfWeek)
    start.setHours(0, 0, 0, 0)
    setWeekStart(start)
  }

  const isCurrentWeek = () => {
    const today = new Date()
    const dayOfWeek = today.getDay()
    const currentWeekStart = new Date(today)
    currentWeekStart.setDate(currentWeekStart.getDate() - dayOfWeek)
    currentWeekStart.setHours(0, 0, 0, 0)
    return weekStart.getTime() === currentWeekStart.getTime()
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  // Generate week days
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(weekStart)
    day.setDate(day.getDate() + i)
    return day
  })

  // Pull the visible week's events from Google Calendar.
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 7)
  const { status } = useGoogleStatus()
  const { events } = useGoogleEvents(status.isConnected, { timeMin: weekStart, timeMax: weekEnd })

  // Get events for a specific day
  const getEventsForDay = (date: Date) => {
    const dayStart = new Date(date)
    dayStart.setHours(0, 0, 0, 0)
    const dayEnd = new Date(date)
    dayEnd.setHours(23, 59, 59, 999)

    return events
      .filter((e) => {
        const start = new Date(e.startDate)
        return start >= dayStart && start <= dayEnd && e.status !== "cancelled"
      })
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
  }

  const formatWeekRange = () => {
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 6)

    const startMonth = weekStart.toLocaleDateString("en-US", { month: "short" })
    const endMonth = weekEnd.toLocaleDateString("en-US", { month: "short" })
    const year = weekEnd.getFullYear()

    if (startMonth === endMonth) {
      return `${startMonth} ${weekStart.getDate()} - ${weekEnd.getDate()}, ${year}`
    }
    return `${startMonth} ${weekStart.getDate()} - ${endMonth} ${weekEnd.getDate()}, ${year}`
  }

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date)
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-foreground">
            Weekly Agenda
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={goToPreviousWeek}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={goToNextWeek}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            {!isCurrentWeek() && (
              <Button variant="ghost" size="sm" onClick={goToThisWeek}>
                This Week
              </Button>
            )}
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{formatWeekRange()}</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {/* Day Headers */}
          {weekDays.map((day, index) => (
            <div
              key={index}
              className={`text-center pb-2 border-b ${
                isToday(day) ? "border-primary" : "border-border"
              }`}
            >
              <p className="text-xs font-medium text-muted-foreground">
                {day.toLocaleDateString("en-US", { weekday: "short" })}
              </p>
              <p
                className={`text-lg font-semibold ${
                  isToday(day) ? "text-primary" : "text-foreground"
                }`}
              >
                {day.getDate()}
              </p>
              {isToday(day) && (
                <Badge variant="default" className="text-xs mt-1">
                  Today
                </Badge>
              )}
            </div>
          ))}

          {/* Day Events */}
          {weekDays.map((day, dayIndex) => {
            const events = getEventsForDay(day)
            return (
              <div
                key={dayIndex}
                className={`min-h-[200px] p-1 rounded-lg ${
                  isToday(day) ? "bg-primary/5" : ""
                }`}
              >
                <div className="space-y-1">
                  {events.slice(0, 5).map((event) => (
                    <div
                      key={event.id}
                      className="p-1.5 rounded text-xs hover:opacity-80 cursor-pointer transition-opacity"
                      style={{
                        backgroundColor: `${eventTypeColors[event.type]}20`,
                        borderLeft: `2px solid`,
                        borderColor: eventTypeColors[event.type].replace("bg-", ""),
                      }}
                    >
                      <p className="font-medium text-foreground truncate">
                        {event.title}
                      </p>
                      <p className="text-muted-foreground">
                        {formatTime(new Date(event.startDate))}
                      </p>
                    </div>
                  ))}
                  {events.length > 5 && (
                    <p className="text-xs text-muted-foreground text-center py-1">
                      +{events.length - 5} more
                    </p>
                  )}
                  {events.length === 0 && (
                    <p className="text-xs text-muted-foreground/50 text-center py-4">
                      No events
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-muted-foreground">Meetings</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-muted-foreground">Tasks</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-muted-foreground">Reminders</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-500" />
              <span className="text-muted-foreground">Shifts</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-pink-500" />
              <span className="text-muted-foreground">Personal</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
