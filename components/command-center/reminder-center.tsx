"use client"

import { useCommandCenter } from "@/lib/command-center-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, Check, X, Repeat, Send } from "lucide-react"
import type { Reminder, ReminderRecurrence } from "@/lib/types/command-center"

const RECURRENCE_LABEL: Record<ReminderRecurrence, string> = {
  once: "Una vez",
  daily: "Diario",
  weekly: "Semanal",
  monthly: "Mensual",
  custom: "Personalizado",
}

function ReminderRow({ reminder }: { reminder: Reminder }) {
  const { setReminderStatus, deleteReminder } = useCommandCenter()
  const done = reminder.status !== "scheduled"

  return (
    <li className="flex items-start gap-3 py-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent/15">
        <Bell className="h-4 w-4 text-accent-foreground" />
      </div>
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-medium text-pretty ${done ? "text-muted-foreground line-through" : "text-foreground"}`}>
          {reminder.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="text-[11px] tabular-nums">
            {reminder.date} · {reminder.time}
          </Badge>
          {reminder.recurrence !== "once" && (
            <Badge variant="outline" className="gap-1 text-[11px]">
              <Repeat className="h-3 w-3" />
              {RECURRENCE_LABEL[reminder.recurrence]}
            </Badge>
          )}
          {/* Telegram channel is architecture-ready but not yet delivering */}
          <Badge variant="outline" className="gap-1 text-[11px] text-muted-foreground">
            <Send className="h-3 w-3" />
            Telegram (próximamente)
          </Badge>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {!done && (
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            aria-label="Marcar como hecho"
            onClick={() => setReminderStatus(reminder.id, "done")}
          >
            <Check className="h-4 w-4" />
          </Button>
        )}
        <Button
          size="icon"
          variant="ghost"
          className="h-7 w-7 text-muted-foreground"
          aria-label="Eliminar recordatorio"
          onClick={() => deleteReminder(reminder.id)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </li>
  )
}

export function ReminderCenter() {
  const { reminders } = useCommandCenter()
  const scheduled = reminders.filter((r) => r.status === "scheduled")
  const sorted = [...reminders].sort((a, b) => {
    if (a.status !== b.status) return a.status === "scheduled" ? -1 : 1
    return (a.date + a.time).localeCompare(b.date + b.time)
  })

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Centro de recordatorios</CardTitle>
          <Badge variant="secondary">{scheduled.length} activo(s)</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {sorted.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No hay recordatorios. Probá: &quot;Recordame pagar a los proveedores cada lunes&quot;.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {sorted.map((r) => (
              <ReminderRow key={r.id} reminder={r} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
