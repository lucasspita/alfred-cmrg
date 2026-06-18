"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search } from "lucide-react"
import { TaskCard } from "./task-card"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import {
  type ExecutiveTask,
  type TaskArea,
  type TaskPriority,
  type TaskStatus,
  AREAS,
  AREA_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/lib/types/executive-task"

interface TaskInboxProps {
  onEdit: (task: ExecutiveTask) => void
}

const PRIORITIES: TaskPriority[] = ["critical", "high", "medium", "low"]
const STATUSES: TaskStatus[] = ["pending", "in_progress", "postponed", "completed"]

export function TaskInbox({ onEdit }: TaskInboxProps) {
  const { tasks } = useExecutiveTasks()
  const [query, setQuery] = useState("")
  const [area, setArea] = useState<TaskArea | "all">("all")
  const [priority, setPriority] = useState<TaskPriority | "all">("all")
  const [status, setStatus] = useState<TaskStatus | "all">("all")

  const filtered = useMemo(() => {
    return tasks
      .filter((t) => (area === "all" ? true : t.area === area))
      .filter((t) => (priority === "all" ? true : t.priority === priority))
      .filter((t) => (status === "all" ? true : t.status === status))
      .filter((t) =>
        query.trim()
          ? (t.title + " " + t.description + " " + t.category).toLowerCase().includes(query.toLowerCase())
          : true,
      )
      .sort((a, b) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999"))
  }, [tasks, area, priority, status, query])

  return (
    <Card className="bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Bandeja de tareas</CardTitle>
          <Badge variant="secondary">{filtered.length}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <div className="relative flex-1 sm:min-w-48">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar tareas..."
              className="pl-8"
            />
          </div>
          <Select value={area} onValueChange={(v) => setArea(v as TaskArea | "all")}>
            <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Área" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las áreas</SelectItem>
              {AREAS.map((a) => (
                <SelectItem key={a} value={a}>{AREA_LABELS[a]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priority} onValueChange={(v) => setPriority(v as TaskPriority | "all")}>
            <SelectTrigger className="w-full sm:w-36"><SelectValue placeholder="Prioridad" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toda prioridad</SelectItem>
              {PRIORITIES.map((p) => (
                <SelectItem key={p} value={p}>{PRIORITY_LABELS[p]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={(v) => setStatus(v as TaskStatus | "all")}>
            <SelectTrigger className="w-full sm:w-36"><SelectValue placeholder="Estado" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todo estado</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No hay tareas que coincidan con los filtros.
            </p>
          ) : (
            filtered.map((t) => <TaskCard key={t.id} task={t} onEdit={onEdit} />)
          )}
        </div>
      </CardContent>
    </Card>
  )
}
