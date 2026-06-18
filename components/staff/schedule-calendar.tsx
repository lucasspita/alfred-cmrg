"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"

const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

const shifts = [
  { day: 1, staff: "Maria S.", time: "6AM-2PM", type: "morning" },
  { day: 1, staff: "Carlos R.", time: "6AM-2PM", type: "morning" },
  { day: 1, staff: "Ana L.", time: "2PM-10PM", type: "afternoon" },
  { day: 2, staff: "Maria S.", time: "6AM-2PM", type: "morning" },
  { day: 2, staff: "Luis M.", time: "2PM-10PM", type: "afternoon" },
  { day: 3, staff: "Carlos R.", time: "6AM-2PM", type: "morning" },
  { day: 3, staff: "Ana L.", time: "6AM-2PM", type: "morning" },
  { day: 3, staff: "Sofia P.", time: "2PM-10PM", type: "afternoon" },
  { day: 4, staff: "Maria S.", time: "6AM-2PM", type: "morning" },
  { day: 4, staff: "Luis M.", time: "2PM-10PM", type: "afternoon" },
  { day: 5, staff: "Carlos R.", time: "6AM-2PM", type: "morning" },
  { day: 5, staff: "Ana L.", time: "6AM-2PM", type: "morning" },
  { day: 5, staff: "Sofia P.", time: "2PM-10PM", type: "afternoon" },
  { day: 5, staff: "Luis M.", time: "2PM-10PM", type: "afternoon" },
  { day: 6, staff: "Maria S.", time: "6AM-2PM", type: "morning" },
  { day: 6, staff: "Carlos R.", time: "6AM-2PM", type: "morning" },
  { day: 6, staff: "Ana L.", time: "2PM-10PM", type: "afternoon" },
  { day: 6, staff: "Sofia P.", time: "2PM-10PM", type: "afternoon" },
]

const shiftColors = {
  morning: "bg-amber-100 text-amber-800 border-amber-200",
  afternoon: "bg-blue-100 text-blue-800 border-blue-200",
  night: "bg-indigo-100 text-indigo-800 border-indigo-200",
}

export function StaffScheduleCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date())

  const getWeekDates = () => {
    const startOfWeek = new Date(currentDate)
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay())
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startOfWeek)
      date.setDate(startOfWeek.getDate() + i)
      return date
    })
  }

  const weekDates = getWeekDates()

  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() - 7)
    setCurrentDate(newDate)
  }

  const goToNextWeek = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() + 7)
    setCurrentDate(newDate)
  }

  const getShiftsForDay = (dayIndex: number) => {
    return shifts.filter((shift) => shift.day === dayIndex)
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-foreground">Weekly Schedule</CardTitle>
            <p className="text-sm text-muted-foreground">
              {weekDates[0].toLocaleDateString("en-US", { month: "long", day: "numeric" })} -{" "}
              {weekDates[6].toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={goToPreviousWeek}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={goToNextWeek}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button size="sm" className="ml-2">
              <Plus className="h-4 w-4 mr-1" />
              Add Shift
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {/* Header Row */}
          {weekDates.map((date, index) => (
            <div
              key={index}
              className={`text-center p-2 rounded-lg ${
                date.toDateString() === new Date().toDateString()
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary"
              }`}
            >
              <p className="text-xs font-medium">{daysOfWeek[index]}</p>
              <p className="text-lg font-bold">{date.getDate()}</p>
            </div>
          ))}

          {/* Shifts Grid */}
          {weekDates.map((_, dayIndex) => (
            <div key={`shifts-${dayIndex}`} className="min-h-[140px] space-y-1">
              {getShiftsForDay(dayIndex).map((shift, shiftIndex) => (
                <div
                  key={`${dayIndex}-${shiftIndex}`}
                  className={`p-2 rounded-md border text-xs ${shiftColors[shift.type as keyof typeof shiftColors]}`}
                >
                  <p className="font-medium truncate">{shift.staff}</p>
                  <p className="opacity-80">{shift.time}</p>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-4 flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-amber-200" />
            <span className="text-muted-foreground">Morning (6AM-2PM)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-blue-200" />
            <span className="text-muted-foreground">Afternoon (2PM-10PM)</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
