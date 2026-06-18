"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { CalendarPlus, Repeat } from "lucide-react"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import { nextDueForTemplate } from "@/lib/alfred-task-intelligence"
import {
  AREA_LABELS,
  AREA_STYLES,
  PRIORITY_LABELS,
  PRIORITY_STYLES,
  ASSIGNEE_LABELS,
  RECURRENCE_LABELS,
} from "@/lib/types/executive-task"

const WEEKDAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]

export function RecurringTasksPanel() {
  const { templates, setTemplateEnabled, generateRecurringTasks } = useExecutiveTasks()
  const [lastGenerated, setLastGenerated] = useState<number | null>(null)

  const handleGenerate = () => {
    const created = generateRecurringTasks()
    setLastGenerated(created)
  }

  const cadence = (id: string) => {
    const tpl = templates.find((t) => t.id === id)
    if (!tpl) return ""
    if (tpl.recurrence === "weekly" && typeof tpl.weekday === "number") return `Cada ${WEEKDAYS[tpl.weekday]}`
    if (tpl.recurrence === "monthly") return tpl.month_day === "last" ? "Último día del mes" : `Día ${tpl.month_day} del mes`
    return RECURRENCE_LABELS[tpl.recurrence]
  }

  return (
    <Card className="bg-card">
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Repeat className="h-4 w-4 text-muted-foreground" />
              Tareas recurrentes
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Tareas operativas que Alfred regenera automáticamente.
            </p>
          </div>
          <Button onClick={handleGenerate} className="gap-2">
            <CalendarPlus className="h-4 w-4" />
            Generar para esta semana
          </Button>
        </div>
        {lastGenerated !== null && (
          <p className="text-xs text-muted-foreground">
            {lastGenerated === 0
              ? "Las tareas recurrentes ya están al día."
              : `Se generaron ${lastGenerated} tarea(s) recurrente(s).`}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="flex items-start justify-between gap-3 rounded-lg border border-border bg-secondary/30 p-3"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-foreground">{tpl.title}</p>
              </div>
              <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{tpl.description}</p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Badge variant="outline" className="text-xs">{cadence(tpl.id)}</Badge>
                <Badge variant="secondary" className={`text-xs ${AREA_STYLES[tpl.area]}`}>
                  {AREA_LABELS[tpl.area]}
                </Badge>
                <Badge variant="outline" className={`text-xs ${PRIORITY_STYLES[tpl.priority]}`}>
                  {PRIORITY_LABELS[tpl.priority]}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {ASSIGNEE_LABELS[tpl.assigned_to]} · próx. {formatNext(nextDueForTemplate(tpl))}
                </span>
              </div>
            </div>
            <Switch
              checked={tpl.enabled}
              onCheckedChange={(c) => setTemplateEnabled(tpl.id, c)}
              aria-label={`Activar ${tpl.title}`}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

function formatNext(iso: string | null): string {
  if (!iso) return "—"
  return new Date(iso + "T00:00:00").toLocaleDateString("es", { day: "numeric", month: "short" })
}
