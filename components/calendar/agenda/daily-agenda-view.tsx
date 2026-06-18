"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  MapPin,
  Users,
  Calendar,
  Pencil,
  Trash2,
} from "lucide-react"
import { useGoogleStatus, useGoogleEvents } from "@/lib/use-google-calendar"
import type { CalendarEvent } from "@/lib/types/google-calendar"

const eventTypeColors: Record<CalendarEvent["type"], { bg: string; text: string; label: string }> = {
  meeting: { bg: "bg-blue-100", text: "text-blue-700", label: "Meeting" },
  task: { bg: "bg-amber-100", text: "text-amber-700", label: "Task" },
  reminder: { bg: "bg-green-100", text: "text-green-700", label: "Reminder" },
  shift: { bg: "bg-purple-100", text: "text-purple-700", label: "Shift" },
  personal: { bg: "bg-pink-100", text: "text-pink-700", label: "Personal" },
  external: { bg: "bg-gray-100", text: "text-gray-700", label: "External" },
}

export function DailyAgendaView() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate)
    newDate.setDate(newDate.getDate() - 1)
    setSelectedDate(newDate)
  }

  const goToNextDay = () => {
    const newDate = new Date(selectedDate)
    newDate.setDate(newDate.getDate() + 1)
    setSelectedDate(newDate)
  }

  const goToToday = () => {
    setSelectedDate(new Date())
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  // Filter events for selected date
  const dayStart = new Date(selectedDate)
  dayStart.setHours(0, 0, 0, 0)
  const dayEnd = new Date(selectedDate)
  dayEnd.setHours(23, 59, 59, 999)

  const { status } = useGoogleStatus()
  const { events } = useGoogleEvents(status.isConnected, { timeMin: dayStart, timeMax: dayEnd })

  const dayEvents = events
    .filter((e) => {
      const start = new Date(e.startDate)
      return start >= dayStart && start <= dayEnd && e.status !== "cancelled"
    })
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date)
  }

  const formatDateHeader = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    }).format(date)
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-foreground">
            Daily Agenda
          </CardTitle>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Event</DialogTitle>
                <DialogDescription>
                  Add a new event to your calendar. It will sync with Google Calendar automatically.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" placeholder="Event title" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      defaultValue={selectedDate.toISOString().split("T")[0]}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="time">Time</Label>
                    <Input id="time" type="time" defaultValue="09:00" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <Select defaultValue="meeting">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="meeting">Meeting</SelectItem>
                      <SelectItem value="task">Task</SelectItem>
                      <SelectItem value="reminder">Reminder</SelectItem>
                      <SelectItem value="personal">Personal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" placeholder="Add details..." />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setIsCreateDialogOpen(false)}>
                  Create Event
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Date Navigation */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={goToPreviousDay}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={goToNextDay}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="text-center">
            <p className="font-medium text-foreground">{formatDateHeader(selectedDate)}</p>
            {isToday(selectedDate) && (
              <Badge variant="secondary" className="mt-1">
                Today
              </Badge>
            )}
          </div>
          {!isToday(selectedDate) && (
            <Button variant="ghost" size="sm" onClick={goToToday}>
              Today
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {dayEvents.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">No events scheduled</p>
            <p className="text-sm">
              {status.isConnected ? "Enjoy your free day!" : "Connect Google Calendar to see events."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {dayEvents.map((event, index) => {
              const typeStyle = eventTypeColors[event.type]
              return (
                <div key={event.id}>
                  {index > 0 && <Separator className="my-3" />}
                  <Dialog>
                    <DialogTrigger asChild>
                      <div
                        className="flex gap-3 p-3 rounded-lg hover:bg-secondary/50 cursor-pointer transition-colors"
                        onClick={() => setSelectedEvent(event)}
                      >
                        {/* Time */}
                        <div className="w-16 flex-shrink-0 text-right">
                          <p className="text-sm font-medium text-foreground">
                            {formatTime(new Date(event.startDate))}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatTime(new Date(event.endDate))}
                          </p>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-medium text-foreground truncate">
                              {event.title}
                            </p>
                            <Badge className={`${typeStyle.bg} ${typeStyle.text} text-xs`}>
                              {typeStyle.label}
                            </Badge>
                          </div>
                          {event.description && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                              {event.description}
                            </p>
                          )}
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            {event.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {event.location}
                              </span>
                            )}
                            {event.attendees && event.attendees.length > 0 && (
                              <span className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {event.attendees.length} attendee(s)
                              </span>
                            )}
                            {event.googleEventId && (
                              <Badge variant="outline" className="text-xs">
                                <svg className="h-3 w-3 mr-1" viewBox="0 0 24 24">
                                  <path
                                    fill="currentColor"
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                  />
                                </svg>
                                Synced
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{event.title}</DialogTitle>
                        <DialogDescription>
                          <Badge className={`${typeStyle.bg} ${typeStyle.text}`}>
                            {typeStyle.label}
                          </Badge>
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="flex items-center gap-3 text-sm">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>
                            {formatTime(new Date(event.startDate))} - {formatTime(new Date(event.endDate))}
                          </span>
                        </div>
                        {event.location && (
                          <div className="flex items-center gap-3 text-sm">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>{event.location}</span>
                          </div>
                        )}
                        {event.attendees && event.attendees.length > 0 && (
                          <div className="flex items-start gap-3 text-sm">
                            <Users className="h-4 w-4 text-muted-foreground mt-0.5" />
                            <div>
                              {event.attendees.map((a) => (
                                <p key={a}>{a}</p>
                              ))}
                            </div>
                          </div>
                        )}
                        {event.description && (
                          <div className="text-sm text-muted-foreground">
                            {event.description}
                          </div>
                        )}
                      </div>
                      <DialogFooter>
                        <Button variant="outline" size="sm">
                          <Pencil className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button variant="destructive" size="sm">
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
