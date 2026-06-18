"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TaskCard } from "./task-card"
import { CalendarDays, AlertTriangle, Flame, UserCheck } from "lucide-react"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import type { ExecutiveTask } from "@/lib/types/executive-task"

interface TodayViewProps {
  onEdit: (task: ExecutiveTask) => void
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export function TodayView({ onEdit }: TodayViewProps) {
  const { tasks, assessment } = useExecutiveTasks()
  const today = todayISO()
  const active = tasks.filter((t) => t.status !== "completed")

  const dueToday = active.filter((t) => t.due_date === today)
  const overdue = active.filter((t) => t.due_date && t.due_date < today)
  const critical = active.filter((t) => t.priority === "critical")
  const lucas = active.filter((t) => t.assigned_to === "Lucas")

  // Alfred's recommended tasks to prioritize today (top scored, due soon)
  const recommendedIds = assessment.prioritized.slice(0, 3).map((p) => p.task_id)
  const recommended = recommendedIds
    .map((id) => tasks.find((t) => t.id === id))
    .filter((t): t is ExecutiveTask => Boolean(t))

  const sections: { key: string; title: string; icon: typeof CalendarDays; tone: string; items: ExecutiveTask[] }[] = [
    { key: "overdue", title: "Vencidas", icon: AlertTriangle, tone: "text-red-600", items: overdue },
    { key: "today", title: "Vencen hoy", icon: CalendarDays, tone: "text-blue-600", items: dueToday },
    { key: "critical", title: "Críticas", icon: Flame, tone: "text-orange-600", items: critical },
    { key: "lucas", title: "Asignadas a Lucas", icon: UserCheck, tone: "text-teal-600", items: lucas },
  ]

  return (
    <div className="space-y-6">
      {recommended.length > 0 && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Alfred recomienda priorizar hoy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recommended.map((t) => (
              <TaskCard key={t.id} task={t} onEdit={onEdit} compact />
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {sections.map((s) => (
          <Card key={s.key} className="bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <s.icon className={`h-4 w-4 ${s.tone}`} />
                  {s.title}
                </CardTitle>
                <Badge variant="secondary">{s.items.length}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {s.items.length === 0 ? (
                <p className="py-2 text-sm text-muted-foreground">Sin tareas.</p>
              ) : (
                s.items.map((t) => <TaskCard key={t.id} task={t} onEdit={onEdit} compact />)
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
