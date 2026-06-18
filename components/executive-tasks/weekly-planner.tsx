"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Repeat } from "lucide-react"
import { TaskCard } from "./task-card"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import { type ExecutiveTask, AREA_LABELS } from "@/lib/types/executive-task"

interface WeeklyPlannerProps {
  onEdit: (task: ExecutiveTask) => void
}

const DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]

function startOfWeekMonday(): Date {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  const day = d.getDay()
  const diff = (day === 0 ? -6 : 1) - day
  d.setDate(d.getDate() + diff)
  return d
}

export function WeeklyPlanner({ onEdit }: WeeklyPlannerProps) {
  const { tasks } = useExecutiveTasks()
  const start = startOfWeekMonday()
  const todayISO = new Date().toISOString().slice(0, 10)

  const days = Array.from({ length: 7 }).map((_, i) => {
    const date = new Date(start)
    date.setDate(start.getDate() + i)
    const iso = date.toISOString().slice(0, 10)
    const dayTasks = tasks
      .filter((t) => t.due_date === iso)
      .sort((a, b) => (a.due_time ?? "").localeCompare(b.due_time ?? ""))
    return { iso, label: DAY_NAMES[date.getDay()], date, dayTasks }
  })

  // Upcoming deadlines beyond this week (next 14 days)
  const weekEnd = days[6].iso
  const upcoming = tasks
    .filter((t) => t.status !== "completed" && t.due_date && t.due_date > weekEnd)
    .sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? ""))
    .slice(0, 5)

  const recurring = tasks.filter((t) => t.recurrence !== "none" && t.status !== "completed")

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {days.map((d) => (
          <Card key={d.iso} className={`bg-card ${d.iso === todayISO ? "border-primary" : ""}`}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">
                  {d.label}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    {d.date.toLocaleDateString("es", { day: "numeric", month: "short" })}
                  </span>
                </CardTitle>
                {d.iso === todayISO && <Badge className="text-[10px]">Hoy</Badge>}
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {d.dayTasks.length === 0 ? (
                <p className="py-1 text-xs text-muted-foreground">Sin tareas.</p>
              ) : (
                d.dayTasks.map((t) => <TaskCard key={t.id} task={t} onEdit={onEdit} compact />)
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Próximos vencimientos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nada pendiente más allá de esta semana.</p>
            ) : (
              upcoming.map((t) => <TaskCard key={t.id} task={t} onEdit={onEdit} compact />)
            )}
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Repeat className="h-4 w-4 text-muted-foreground" />
              Tareas recurrentes activas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recurring.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No hay tareas recurrentes generadas. Genera las plantillas en la pestaña Recurrentes.
              </p>
            ) : (
              recurring.slice(0, 6).map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-md bg-secondary/40 px-3 py-2 text-sm">
                  <span className="truncate">{t.title}</span>
                  <Badge variant="outline" className="ml-2 shrink-0 text-xs">{AREA_LABELS[t.area]}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
