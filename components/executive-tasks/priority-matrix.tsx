"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import { scoreTask } from "@/lib/alfred-task-intelligence"
import { type ExecutiveTask, AREA_STYLES, AREA_LABELS } from "@/lib/types/executive-task"

interface PriorityMatrixProps {
  onEdit: (task: ExecutiveTask) => void
}

interface Quadrant {
  key: string
  title: string
  subtitle: string
  tone: string
  items: ExecutiveTask[]
}

export function PriorityMatrix({ onEdit }: PriorityMatrixProps) {
  const { tasks } = useExecutiveTasks()
  const active = tasks.filter((t) => t.status !== "completed")

  // Urgency = deadline_pressure + urgency signals; Impact = business_impact + operational_risk.
  const classified = active.map((t) => {
    const s = scoreTask(t)
    const urgent = (s.deadline_pressure + s.urgency) / 2 >= 55
    const important = (s.business_impact + s.operational_risk) / 2 >= 55
    return { t, urgent, important }
  })

  const quadrants: Quadrant[] = [
    {
      key: "do",
      title: "Hacer ahora",
      subtitle: "Urgente e importante",
      tone: "border-red-200 bg-red-50/60 dark:bg-red-950/10",
      items: classified.filter((c) => c.urgent && c.important).map((c) => c.t),
    },
    {
      key: "schedule",
      title: "Planificar",
      subtitle: "Importante, no urgente",
      tone: "border-blue-200 bg-blue-50/60 dark:bg-blue-950/10",
      items: classified.filter((c) => !c.urgent && c.important).map((c) => c.t),
    },
    {
      key: "delegate",
      title: "Delegar",
      subtitle: "Urgente, menor impacto",
      tone: "border-amber-200 bg-amber-50/60 dark:bg-amber-950/10",
      items: classified.filter((c) => c.urgent && !c.important).map((c) => c.t),
    },
    {
      key: "later",
      title: "Más tarde",
      subtitle: "Ni urgente ni crítico",
      tone: "border-slate-200 bg-slate-50/60 dark:bg-slate-950/10",
      items: classified.filter((c) => !c.urgent && !c.important).map((c) => c.t),
    },
  ]

  return (
    <Card className="bg-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Matriz de prioridades</CardTitle>
        <p className="text-sm text-muted-foreground">
          Alfred clasifica las tareas activas por urgencia e impacto en el negocio.
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2">
          {quadrants.map((q) => (
            <div key={q.key} className={`rounded-lg border p-3 ${q.tone}`}>
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">{q.title}</p>
                  <p className="text-xs text-muted-foreground">{q.subtitle}</p>
                </div>
                <Badge variant="secondary">{q.items.length}</Badge>
              </div>
              <div className="space-y-1.5">
                {q.items.length === 0 ? (
                  <p className="py-1 text-xs text-muted-foreground">Sin tareas.</p>
                ) : (
                  q.items.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => onEdit(t)}
                      className="flex w-full items-center justify-between gap-2 rounded-md bg-background/80 px-2.5 py-1.5 text-left text-xs hover:bg-background"
                    >
                      <span className="truncate text-foreground">{t.title}</span>
                      <Badge variant="secondary" className={`shrink-0 text-[10px] ${AREA_STYLES[t.area]}`}>
                        {AREA_LABELS[t.area]}
                      </Badge>
                    </button>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
