"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { useGoogleStatus, useGoogleCalendars } from "@/lib/use-google-calendar"
import { useToast } from "@/hooks/use-toast"

export function CalendarSelectionPanel() {
  const { status } = useGoogleStatus()
  const { calendars, isLoading, refresh } = useGoogleCalendars(status.isConnected)
  const { toast } = useToast()
  const [selected, setSelected] = useState<string[]>([])

  // Seed local selection from the server once calendars load.
  useEffect(() => {
    if (calendars.length) {
      setSelected(calendars.filter((c) => c.selected).map((c) => c.id))
    }
  }, [calendars])

  const persist = async (next: string[]) => {
    setSelected(next)
    try {
      await fetch("/api/google/calendars", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selectedCalendars: next.length ? next : ["primary"] }),
      })
      await refresh()
    } catch {
      toast({ title: "Could not save selection", variant: "destructive" })
    }
  }

  const toggleCalendar = (calendarId: string) => {
    const next = selected.includes(calendarId)
      ? selected.filter((id) => id !== calendarId)
      : [...selected, calendarId]
    persist(next)
  }

  const selectedCount = selected.length

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-foreground">Calendars to Sync</CardTitle>
        <CardDescription>
          Select which Google Calendars to sync with Brew & Assist.
          {selectedCount > 0 && (
            <Badge variant="secondary" className="ml-2">
              {selectedCount} selected
            </Badge>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!status.isConnected ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No calendars found.</p>
            <p className="text-sm">Connect your Google account to see your calendars.</p>
          </div>
        ) : isLoading ? (
          <p className="text-sm text-muted-foreground py-6 text-center">Loading calendars...</p>
        ) : (
          <div className="space-y-3">
            {calendars.map((calendar) => (
              <div
                key={calendar.id}
                className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-secondary/50 transition-colors cursor-pointer"
                onClick={() => toggleCalendar(calendar.id)}
              >
                <Checkbox
                  checked={selected.includes(calendar.id)}
                  onCheckedChange={() => toggleCalendar(calendar.id)}
                />
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: calendar.backgroundColor }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm text-foreground truncate">
                      {calendar.summary}
                    </p>
                    {calendar.isPrimary && (
                      <Badge variant="outline" className="text-xs">
                        Primary
                      </Badge>
                    )}
                  </div>
                  {calendar.description && (
                    <p className="text-xs text-muted-foreground truncate">{calendar.description}</p>
                  )}
                </div>
                <Badge variant="secondary" className="text-xs capitalize">
                  {calendar.accessRole}
                </Badge>
              </div>
            ))}
            {calendars.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>No calendars found in your account.</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
