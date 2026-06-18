"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  type ExecutiveTask,
  type TaskArea,
  type TaskPriority,
  type TaskStatus,
  type TaskAssignee,
  type TaskRecurrence,
  type TaskReminderChannel,
  AREAS,
  AREA_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  RECURRENCE_LABELS,
  ASSIGNEE_LABELS,
} from "@/lib/types/executive-task"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"

interface TaskFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editing?: ExecutiveTask | null
}

const PRIORITIES: TaskPriority[] = ["low", "medium", "high", "critical"]
const STATUSES: TaskStatus[] = ["pending", "in_progress", "completed", "postponed"]
const ASSIGNEES: TaskAssignee[] = ["Lucas", "Alfred", "Mauro", "Staff"]
const RECURRENCES: TaskRecurrence[] = ["none", "daily", "weekly", "monthly", "custom"]
const CHANNELS: { id: TaskReminderChannel; label: string }[] = [
  { id: "dashboard", label: "Panel" },
  { id: "telegram", label: "Telegram" },
  { id: "google_calendar", label: "Google Calendar" },
]

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export function TaskFormDialog({ open, onOpenChange, editing }: TaskFormDialogProps) {
  const { addTask, updateTask } = useExecutiveTasks()

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("General")
  const [priority, setPriority] = useState<TaskPriority>("medium")
  const [status, setStatus] = useState<TaskStatus>("pending")
  const [assignedTo, setAssignedTo] = useState<TaskAssignee>("Lucas")
  const [area, setArea] = useState<TaskArea>("operations")
  const [dueDate, setDueDate] = useState(todayISO())
  const [dueTime, setDueTime] = useState("10:00")
  const [reminderEnabled, setReminderEnabled] = useState(false)
  const [reminderDate, setReminderDate] = useState(todayISO())
  const [reminderTime, setReminderTime] = useState("09:00")
  const [channels, setChannels] = useState<TaskReminderChannel[]>(["dashboard"])
  const [recurrence, setRecurrence] = useState<TaskRecurrence>("none")
  const [intervalDays, setIntervalDays] = useState(7)
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (!open) return
    if (editing) {
      setTitle(editing.title)
      setDescription(editing.description)
      setCategory(editing.category)
      setPriority(editing.priority)
      setStatus(editing.status)
      setAssignedTo(editing.assigned_to)
      setArea(editing.area)
      setDueDate(editing.due_date ?? todayISO())
      setDueTime(editing.due_time ?? "10:00")
      setReminderEnabled(editing.reminder.enabled)
      setReminderDate(editing.reminder.date ?? todayISO())
      setReminderTime(editing.reminder.time ?? "09:00")
      setChannels(editing.reminder.channels.length ? editing.reminder.channels : ["dashboard"])
      setRecurrence(editing.recurrence)
      setIntervalDays(editing.recurrence_interval_days ?? 7)
      setNotes(editing.notes)
    } else {
      setTitle("")
      setDescription("")
      setCategory("General")
      setPriority("medium")
      setStatus("pending")
      setAssignedTo("Lucas")
      setArea("operations")
      setDueDate(todayISO())
      setDueTime("10:00")
      setReminderEnabled(false)
      setReminderDate(todayISO())
      setReminderTime("09:00")
      setChannels(["dashboard"])
      setRecurrence("none")
      setIntervalDays(7)
      setNotes("")
    }
  }, [open, editing])

  const toggleChannel = (id: TaskReminderChannel) => {
    setChannels((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]))
  }

  const handleSave = () => {
    if (!title.trim()) return
    const payload = {
      title: title.trim(),
      description: description.trim(),
      category: category.trim() || "General",
      priority,
      status,
      assigned_to: assignedTo,
      area,
      due_date: dueDate || null,
      due_time: dueTime || null,
      reminder: {
        enabled: reminderEnabled,
        date: reminderEnabled ? reminderDate : null,
        time: reminderEnabled ? reminderTime : null,
        channels,
      },
      recurrence,
      recurrence_interval_days: recurrence === "custom" ? intervalDays : undefined,
      notes: notes.trim(),
    }
    if (editing) {
      updateTask(editing.id, payload)
    } else {
      addTask(payload)
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{editing ? "Editar tarea" : "Nueva tarea"}</DialogTitle>
          <DialogDescription>
            Define los detalles, la prioridad, el responsable y los recordatorios.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="task-title">Título</Label>
            <Input
              id="task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Pedir granos de espresso"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-desc">Descripción</Label>
            <Textarea
              id="task-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles de la tarea..."
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Prioridad</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as TaskPriority)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>{PRIORITY_LABELS[p]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Estado</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as TaskStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Área relacionada</Label>
              <Select value={area} onValueChange={(v) => setArea(v as TaskArea)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {AREAS.map((a) => (
                    <SelectItem key={a} value={a}>{AREA_LABELS[a]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Asignada a</Label>
              <Select value={assignedTo} onValueChange={(v) => setAssignedTo(v as TaskAssignee)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ASSIGNEES.map((a) => (
                    <SelectItem key={a} value={a}>{ASSIGNEE_LABELS[a]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-cat">Categoría</Label>
              <Input id="task-cat" value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Recurrencia</Label>
              <Select value={recurrence} onValueChange={(v) => setRecurrence(v as TaskRecurrence)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {RECURRENCES.map((r) => (
                    <SelectItem key={r} value={r}>{RECURRENCE_LABELS[r]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {recurrence === "custom" && (
            <div className="space-y-2">
              <Label htmlFor="task-interval">Intervalo personalizado (días)</Label>
              <Input
                id="task-interval"
                type="number"
                min={1}
                value={intervalDays}
                onChange={(e) => setIntervalDays(Number(e.target.value))}
                className="w-40"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="task-due-date">Fecha de vencimiento</Label>
              <Input id="task-due-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-due-time">Hora de vencimiento</Label>
              <Input id="task-due-time" type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} />
            </div>
          </div>

          <div className="rounded-lg border border-border bg-secondary/30 p-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="task-reminder" className="cursor-pointer">Recordatorio</Label>
              <Switch id="task-reminder" checked={reminderEnabled} onCheckedChange={setReminderEnabled} />
            </div>
            {reminderEnabled && (
              <div className="mt-3 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="rem-date">Fecha de recordatorio</Label>
                    <Input id="rem-date" type="date" value={reminderDate} onChange={(e) => setReminderDate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rem-time">Hora de recordatorio</Label>
                    <Input id="rem-time" type="time" value={reminderTime} onChange={(e) => setReminderTime(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Canales (arquitectura lista)</Label>
                  <div className="flex flex-wrap gap-4">
                    {CHANNELS.map((c) => (
                      <label key={c.id} className="flex items-center gap-2 text-sm">
                        <Checkbox checked={channels.includes(c.id)} onCheckedChange={() => toggleChannel(c.id)} />
                        {c.label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-notes">Notas</Label>
            <Textarea
              id="task-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notas adicionales..."
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={!title.trim()}>
            {editing ? "Guardar cambios" : "Crear tarea"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
