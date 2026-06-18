"use client"

import { useMemo } from "react"
import { useCommandCenter } from "@/lib/command-center-store"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import { buildDailyAgenda, type AgendaItem } from "@/lib/alfred-command-agenda"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckSquare, Bell, CalendarClock } from "lucide-react"

const KIND_ICON = {
  task: CheckSquare,
  reminder: Bell,
  event: CalendarClock,
} as const

function AgendaRow({ item }: { item: AgendaItem }) {
  const Icon = KIND_ICON[item.kind]
  return (
    <li className="flex items-start gap-3 py-3">
      <div className="flex w-12 shrink-0 justify-end pt-0.5">
        <span className="text-xs font-medium tabular-nums text-muted-foreground">
          {item.time ?? "—"}
        </span>
      </div>
      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground text-pretty">{item.title}</p>
        {item.meta && <p className="text-xs text-muted-foreground">{item.meta}</p>}
      </div>
      {item.priority === "critical" && (
        <span className="mt-1 rounded bg-destructive/10 px-1.5 py-0.5 text-[10px] font-medium text-destructive">
          Crítica
        </span>
      )}
    </li>
  )
}

export function DailyAgenda() {
  const { reminders, events } = useCommandCenter()
  const { tasks } = useExecutiveTasks()
  const today = new Date().toISOString().slice(0, 10)

  const items = useMemo(
    () => buildDailyAgenda(today, { tasks, reminders, events }),
    [today, tasks, reminders, events],
  )

  const prettyDate = new Date(today + "T00:00:00").toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Agenda de hoy</CardTitle>
        <p className="text-sm capitalize text-muted-foreground">{prettyDate}</p>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No hay tareas, recordatorios ni eventos para hoy.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((item) => (
              <AgendaRow key={`${item.kind}-${item.id}`} item={item} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
