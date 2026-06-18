"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Bell, Calendar, Clock, MoreHorizontal, Repeat, User } from "lucide-react"
import {
  type ExecutiveTask,
  PRIORITY_LABELS,
  PRIORITY_STYLES,
  STATUS_LABELS,
  STATUS_STYLES,
  AREA_LABELS,
  AREA_STYLES,
  ASSIGNEE_LABELS,
} from "@/lib/types/executive-task"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"

interface TaskCardProps {
  task: ExecutiveTask
  onEdit: (task: ExecutiveTask) => void
  compact?: boolean
}

export function TaskCard({ task, onEdit, compact = false }: TaskCardProps) {
  const { setStatus, deleteTask, postponeTask } = useExecutiveTasks()
  const done = task.status === "completed"

  const overdue =
    task.due_date && !done && task.due_date < new Date().toISOString().slice(0, 10)

  return (
    <div
      className={`flex items-start gap-3 rounded-lg border bg-card p-3 ${
        overdue ? "border-red-200" : "border-border"
      } ${done ? "opacity-60" : ""}`}
    >
      <Checkbox
        checked={done}
        onCheckedChange={(c) => setStatus(task.id, c ? "completed" : "pending")}
        className="mt-1 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
        aria-label={`Marcar "${task.title}" como completada`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <button
            onClick={() => onEdit(task)}
            className={`text-left text-sm font-medium ${
              done ? "text-muted-foreground line-through" : "text-foreground"
            }`}
          >
            {task.title}
          </button>
          <div className="flex shrink-0 items-center gap-1">
            {task.reminder.enabled && <Bell className="h-3.5 w-3.5 text-accent" aria-label="Recordatorio activo" />}
            {task.recurrence !== "none" && (
              <Repeat className="h-3.5 w-3.5 text-muted-foreground" aria-label="Tarea recurrente" />
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7">
                  <MoreHorizontal className="h-4 w-4" />
                  <span className="sr-only">Acciones</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(task)}>Editar</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatus(task.id, "in_progress")}>
                  Marcar en progreso
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => postponeTask(task.id, null)}>Posponer</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive" onClick={() => deleteTask(task.id)}>
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {!compact && task.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {task.due_date && (
            <span className={`flex items-center gap-1 text-xs ${overdue ? "text-red-600" : "text-muted-foreground"}`}>
              <Calendar className="h-3 w-3" />
              {formatDate(task.due_date)}
              {task.due_time && (
                <>
                  <Clock className="ml-1 h-3 w-3" />
                  {task.due_time}
                </>
              )}
            </span>
          )}
          <Badge variant="outline" className={`text-xs ${PRIORITY_STYLES[task.priority]}`}>
            {PRIORITY_LABELS[task.priority]}
          </Badge>
          <Badge variant="secondary" className={`text-xs ${AREA_STYLES[task.area]}`}>
            {AREA_LABELS[task.area]}
          </Badge>
          {!compact && (
            <>
              <Badge variant="outline" className={`text-xs ${STATUS_STYLES[task.status]}`}>
                {STATUS_LABELS[task.status]}
              </Badge>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <User className="h-3 w-3" />
                {ASSIGNEE_LABELS[task.assigned_to]}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function formatDate(iso: string): string {
  const today = new Date().toISOString().slice(0, 10)
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)
  if (iso === today) return "Hoy"
  if (iso === tomorrow) return "Mañana"
  return new Date(iso + "T00:00:00").toLocaleDateString("es", { day: "numeric", month: "short" })
}
