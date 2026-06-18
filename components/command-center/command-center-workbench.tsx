"use client"

import { useCommandCenter } from "@/lib/command-center-store"
import { AlfredAvatar } from "@/components/alfred/alfred-avatar"
import { CommandInput } from "./command-input"
import { DailyAgenda } from "./daily-agenda"
import { ReminderCenter } from "./reminder-center"
import { UpcomingEvents } from "./upcoming-events"
import { CommandHistory } from "./command-history"
import { CommandRecommendations } from "./command-recommendations"
import { NotesFollowUps } from "./notes-followups"

function StatPill({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3">
      <p className="text-2xl font-semibold tabular-nums text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

export function CommandCenterWorkbench() {
  const { reminders, events, followUps, history } = useCommandCenter()
  const activeReminders = reminders.filter((r) => r.status === "scheduled").length
  const openFollowUps = followUps.filter((f) => f.status !== "resolved").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <AlfredAvatar size="lg" showStatus status="online" />
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-foreground text-balance">
            Centro de Comando de Alfred
          </h1>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            Hablale a Alfred en lenguaje natural. Él interpreta y organiza todo: tareas, recordatorios,
            eventos, ideas y novedades del equipo.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatPill label="Recordatorios activos" value={activeReminders} />
        <StatPill label="Próximos eventos" value={events.length} />
        <StatPill label="Seguimientos abiertos" value={openFollowUps} />
        <StatPill label="Comandos procesados" value={history.length} />
      </div>

      {/* Command input */}
      <CommandInput />

      {/* Main grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <DailyAgenda />
          <ReminderCenter />
          <UpcomingEvents />
          <NotesFollowUps />
        </div>
        <div className="space-y-6">
          <CommandRecommendations />
          <CommandHistory />
        </div>
      </div>
    </div>
  )
}
