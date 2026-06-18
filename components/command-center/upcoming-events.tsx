"use client"

import { useMemo } from "react"
import { useCommandCenter } from "@/lib/command-center-store"
import { upcomingEvents } from "@/lib/alfred-command-agenda"
import { EVENT_CATEGORY_LABELS } from "@/lib/types/command-center"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CalendarClock, X, CloudOff } from "lucide-react"

export function UpcomingEvents() {
  const { events, deleteEvent } = useCommandCenter()
  const today = new Date().toISOString().slice(0, 10)
  const list = useMemo(() => upcomingEvents(events, today, 21), [events, today])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Próximos eventos</CardTitle>
          {/* Google Calendar sync is architecture-ready, not yet connected */}
          <Badge variant="outline" className="gap-1 text-[11px] text-muted-foreground">
            <CloudOff className="h-3 w-3" />
            Google Calendar (próximamente)
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {list.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No hay eventos próximos. Probá: &quot;Agendar reunión con Mauro el jueves a las 15:00&quot;.
          </p>
        ) : (
          <ul className="space-y-2">
            {list.map((e) => (
              <li
                key={e.id}
                className="flex items-center gap-3 rounded-lg border border-border p-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10">
                  <CalendarClock className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{e.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {e.date} · {e.time} · {e.duration_min} min · {EVENT_CATEGORY_LABELS[e.category]}
                  </p>
                </div>
                <Badge variant="secondary" className="shrink-0 text-[11px]">
                  {e.daysAway === 0 ? "Hoy" : e.daysAway === 1 ? "Mañana" : `en ${e.daysAway} días`}
                </Badge>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 shrink-0 text-muted-foreground"
                  aria-label="Eliminar evento"
                  onClick={() => deleteEvent(e.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
