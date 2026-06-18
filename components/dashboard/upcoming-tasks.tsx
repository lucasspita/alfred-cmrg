"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChevronRight } from "lucide-react"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import { PRIORITY_LABELS, PRIORITY_STYLES } from "@/lib/types/executive-task"

function formatWhen(iso: string | null, time: string | null): string {
  if (!iso) return "Sin fecha"
  const today = new Date().toISOString().slice(0, 10)
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)
  const label =
    iso === today
      ? "Hoy"
      : iso === tomorrow
        ? "Mañana"
        : new Date(iso + "T00:00:00").toLocaleDateString("es", { day: "numeric", month: "short" })
  return time ? `${label}, ${time}` : label
}

export function UpcomingTasks() {
  const { tasks, setStatus } = useExecutiveTasks()

  const upcoming = [...tasks]
    .filter((t) => t.status !== "completed")
    .sort((a, b) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999"))
    .slice(0, 6)

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-foreground">Próximas tareas</CardTitle>
          <Badge variant="secondary" className="text-xs">
            {upcoming.length} pendientes
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay tareas pendientes.</p>
        ) : (
          upcoming.map((task) => (
            <div key={task.id} className="flex items-center gap-3 rounded-lg bg-secondary/50 p-3">
              <Checkbox
                checked={false}
                onCheckedChange={() => setStatus(task.id, "completed")}
                className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                aria-label={`Completar ${task.title}`}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{task.title}</p>
                <p className="text-xs text-muted-foreground">{formatWhen(task.due_date, task.due_time)}</p>
              </div>
              <Badge variant="outline" className={`text-xs ${PRIORITY_STYLES[task.priority]}`}>
                {PRIORITY_LABELS[task.priority]}
              </Badge>
            </div>
          ))
        )}
        <Button asChild variant="ghost" size="sm" className="w-full gap-1">
          <Link href="/tasks">
            Ver Centro de Tareas
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}
