"use client"

import { createContext, useContext, useEffect, useMemo, useState, useCallback, type ReactNode } from "react"
import {
  type ExecutiveTask,
  type RecurringTaskTemplate,
  type TaskStatus,
} from "@/lib/types/executive-task"
import {
  defaultRecurringTemplates,
  nextDueForTemplate,
  assessTasks,
} from "@/lib/alfred-task-intelligence"

// ============================================
// EXECUTIVE TASKS STORE
// React context + localStorage. Holds tasks, recurring templates, and
// exposes Alfred's live assessment so the Task Center and the dashboard
// briefing share one source of truth.
// ============================================

const TASKS_KEY = "cafe-martinez-exec-tasks"
const TEMPLATES_KEY = "cafe-martinez-exec-templates"

type NewTaskInput = Omit<ExecutiveTask, "id" | "created_at" | "updated_at" | "postpone_count" | "completed_at">

interface TasksContextValue {
  tasks: ExecutiveTask[]
  templates: RecurringTaskTemplate[]
  addTask: (input: NewTaskInput) => void
  updateTask: (id: string, patch: Partial<ExecutiveTask>) => void
  deleteTask: (id: string) => void
  setStatus: (id: string, status: TaskStatus) => void
  postponeTask: (id: string, newDate: string | null) => void
  setTemplateEnabled: (id: string, enabled: boolean) => void
  generateRecurringTasks: () => number
  assessment: ReturnType<typeof assessTasks>
}

const TasksContext = createContext<TasksContextValue | null>(null)

function uid(prefix = "task"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}

function nowISO(): string {
  return new Date().toISOString()
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

function addDaysISO(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function seedTasks(): ExecutiveTask[] {
  const base = (over: Partial<ExecutiveTask>): ExecutiveTask => ({
    id: uid(),
    title: "",
    description: "",
    category: "General",
    priority: "medium",
    status: "pending",
    assigned_to: "Lucas",
    area: "operations",
    due_date: todayISO(),
    due_time: "10:00",
    reminder: { enabled: false, date: null, time: null, channels: ["dashboard"] },
    recurrence: "none",
    notes: "",
    postpone_count: 0,
    created_at: nowISO(),
    updated_at: nowISO(),
    completed_at: null,
    ...over,
  })

  return [
    base({
      title: "Aprobar facturas de proveedores de mayo",
      description: "Revisar y aprobar facturas pendientes de proveedores de café.",
      area: "suppliers",
      category: "Compras",
      priority: "high",
      due_date: todayISO(),
      due_time: "14:00",
      reminder: { enabled: true, date: todayISO(), time: "13:00", channels: ["dashboard", "telegram"] },
    }),
    base({
      title: "Reunión semanal con el equipo",
      description: "Sincronizar el horario de la próxima semana y resolver inquietudes.",
      area: "hr",
      category: "Equipo",
      priority: "medium",
      due_date: todayISO(),
      due_time: "15:30",
    }),
    base({
      title: "Pedir granos de espresso",
      description: "Realizar pedido a Arabica Roasters - mínimo 50 kg.",
      area: "stock",
      category: "Inventario",
      priority: "critical",
      due_date: addDaysISO(-1),
      due_time: "12:00",
      reminder: { enabled: true, date: addDaysISO(-1), time: "10:00", channels: ["dashboard", "telegram"] },
    }),
    base({
      title: "Actualizar precios del menú",
      description: "Ajustar precios según nuevos costos de insumos.",
      area: "operations",
      category: "Operaciones",
      priority: "medium",
      due_date: addDaysISO(2),
      due_time: "17:00",
      status: "postponed",
      postpone_count: 2,
    }),
    base({
      title: "Coordinar mantenimiento de cafetera",
      description: "Agendar técnico para el servicio de la máquina de espresso.",
      area: "maintenance",
      category: "Mantenimiento",
      priority: "high",
      due_date: addDaysISO(3),
      due_time: "11:00",
    }),
    base({
      title: "Planificar campaña de invierno",
      description: "Definir promociones y piezas de comunicación para la campaña.",
      area: "marketing",
      category: "Marketing",
      priority: "medium",
      due_date: addDaysISO(1),
      due_time: "16:00",
    }),
  ]
}

export function ExecutiveTasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<ExecutiveTask[]>(() => seedTasks())
  const [templates, setTemplates] = useState<RecurringTaskTemplate[]>(() => defaultRecurringTemplates())
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const rawTasks = localStorage.getItem(TASKS_KEY)
      if (rawTasks) setTasks(JSON.parse(rawTasks))
      const rawTpl = localStorage.getItem(TEMPLATES_KEY)
      if (rawTpl) {
        const persisted: RecurringTaskTemplate[] = JSON.parse(rawTpl)
        setTemplates((defaults) =>
          defaults.map((d) => {
            const p = persisted.find((x) => x.id === d.id)
            return p ? { ...d, enabled: p.enabled } : d
          }),
        )
      }
    } catch {
      // ignore malformed storage
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
    } catch {
      // ignore quota errors
    }
  }, [tasks, hydrated])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates))
    } catch {
      // ignore quota errors
    }
  }, [templates, hydrated])

  const addTask = useCallback((input: NewTaskInput) => {
    setTasks((prev) => [
      { ...input, id: uid(), postpone_count: 0, created_at: nowISO(), updated_at: nowISO(), completed_at: null },
      ...prev,
    ])
  }, [])

  const updateTask = useCallback((id: string, patch: Partial<ExecutiveTask>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch, updated_at: nowISO() } : t)))
  }, [])

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const setStatus = useCallback((id: string, status: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status, updated_at: nowISO(), completed_at: status === "completed" ? nowISO() : null }
          : t,
      ),
    )
  }, [])

  const postponeTask = useCallback((id: string, newDate: string | null) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: "postponed",
              due_date: newDate ?? t.due_date,
              postpone_count: t.postpone_count + 1,
              updated_at: nowISO(),
            }
          : t,
      ),
    )
  }, [])

  const setTemplateEnabled = useCallback((id: string, enabled: boolean) => {
    setTemplates((prev) => prev.map((tpl) => (tpl.id === id ? { ...tpl, enabled } : tpl)))
  }, [])

  // Instantiate concrete tasks from enabled recurring templates for their next due date,
  // skipping any that already exist for that template+date.
  const generateRecurringTasks = useCallback((): number => {
    let created = 0
    setTasks((prev) => {
      const next = [...prev]
      for (const tpl of templates) {
        if (!tpl.enabled) continue
        const due = nextDueForTemplate(tpl)
        if (!due) continue
        const exists = next.some((t) => t.recurring_template_id === tpl.id && t.due_date === due)
        if (exists) continue
        next.unshift({
          id: uid(),
          title: tpl.title,
          description: tpl.description,
          category: tpl.category,
          priority: tpl.priority,
          status: "pending",
          assigned_to: tpl.assigned_to,
          area: tpl.area,
          due_date: due,
          due_time: tpl.default_time ?? "09:00",
          reminder: { enabled: true, date: due, time: tpl.default_time ?? "09:00", channels: ["dashboard"] },
          recurrence: tpl.recurrence,
          notes: "Generada automáticamente desde tarea recurrente.",
          postpone_count: 0,
          recurring_template_id: tpl.id,
          created_at: nowISO(),
          updated_at: nowISO(),
          completed_at: null,
        })
        created += 1
      }
      return next
    })
    return created
  }, [templates])

  const assessment = useMemo(() => assessTasks(tasks), [tasks])

  return (
    <TasksContext.Provider
      value={{
        tasks,
        templates,
        addTask,
        updateTask,
        deleteTask,
        setStatus,
        postponeTask,
        setTemplateEnabled,
        generateRecurringTasks,
        assessment,
      }}
    >
      {children}
    </TasksContext.Provider>
  )
}

export function useExecutiveTasks() {
  const ctx = useContext(TasksContext)
  if (!ctx) {
    throw new Error("useExecutiveTasks must be used within an ExecutiveTasksProvider")
  }
  return ctx
}
