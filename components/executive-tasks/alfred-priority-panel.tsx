"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { AlfredAvatar } from "@/components/alfred/alfred-avatar"
import { AlertTriangle, RotateCcw, CalendarClock, Flame } from "lucide-react"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import type { TaskInsight } from "@/lib/types/executive-task"

const INSIGHT_META: Record<
  TaskInsight["type"],
  { icon: typeof AlertTriangle; label: string }
> = {
  overdue: { icon: AlertTriangle, label: "Vencida" },
  repeatedly_postponed: { icon: RotateCcw, label: "Pospuesta" },
  critical: { icon: Flame, label: "Crítica" },
  upcoming_event: { icon: CalendarClock, label: "Próxima" },
}

export function AlfredPriorityPanel() {
  const { tasks, assessment } = useExecutiveTasks()
  const top = assessment.prioritized.slice(0, 5)
  const taskById = (id: string) => tasks.find((t) => t.id === id)

  return (
    <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 dark:border-amber-800 dark:from-amber-950/20 dark:to-orange-950/20">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <AlfredAvatar size="sm" showStatus status="online" />
          <div>
            <CardTitle className="text-base font-semibold text-foreground">Asistente de Prioridades</CardTitle>
            <p className="text-xs text-muted-foreground">Alfred ordena tus tareas por urgencia e impacto</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {top.length === 0 && (
          <p className="text-sm text-muted-foreground">No hay tareas activas. Todo al día.</p>
        )}

        {top.map((score, i) => {
          const task = taskById(score.task_id)
          if (!task) return null
          return (
            <div key={score.task_id} className="rounded-lg border border-border bg-background/80 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">{task.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{score.reason}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="shrink-0 tabular-nums">
                  {score.score}
                </Badge>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 pl-8">
                <ScoreBar label="Plazo" value={score.deadline_pressure} />
                <ScoreBar label="Urgencia" value={score.urgency} />
                <ScoreBar label="Impacto" value={score.business_impact} />
                <ScoreBar label="Riesgo op." value={score.operational_risk} />
              </div>
            </div>
          )
        })}

        {assessment.insights.length > 0 && (
          <div className="space-y-2 border-t border-border pt-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Detección de Alfred
            </p>
            {assessment.insights.slice(0, 5).map((ins, idx) => {
              const Meta = INSIGHT_META[ins.type]
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-2 rounded-md p-2 text-xs ${
                    ins.severity === "critical"
                      ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300"
                      : ins.severity === "warning"
                        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"
                        : "bg-secondary/60 text-muted-foreground"
                  }`}
                >
                  <Meta.icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{ins.message}</span>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-16 shrink-0 text-[10px] text-muted-foreground">{label}</span>
      <Progress value={value} className="h-1.5" />
    </div>
  )
}
