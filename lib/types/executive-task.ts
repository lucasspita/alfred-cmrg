// ============================================
// EXECUTIVE TASK CENTER - DATA MODEL
// Alfred's central command center for Lucas to manage tasks, reminders,
// priorities, follow-ups and operational responsibilities for Café Martínez.
// ============================================

export type TaskPriority = "low" | "medium" | "high" | "critical"

export type TaskStatus = "pending" | "in_progress" | "completed" | "postponed"

export type TaskAssignee = "Lucas" | "Alfred" | "Mauro" | "Staff"

export type TaskArea =
  | "operations"
  | "hr"
  | "suppliers"
  | "marketing"
  | "stock"
  | "maintenance"
  | "personal"
  | "admin"

export type TaskRecurrence = "none" | "daily" | "weekly" | "monthly" | "custom"

export interface TaskReminder {
  enabled: boolean
  date: string | null // ISO yyyy-mm-dd
  time: string | null // HH:mm
  // Channels the reminder is wired for (architecture-ready, not yet delivering)
  channels: TaskReminderChannel[]
}

export type TaskReminderChannel = "dashboard" | "telegram" | "google_calendar"

export interface ExecutiveTask {
  id: string
  title: string
  description: string
  category: string
  priority: TaskPriority
  status: TaskStatus
  assigned_to: TaskAssignee
  area: TaskArea
  due_date: string | null // ISO yyyy-mm-dd
  due_time: string | null // HH:mm
  reminder: TaskReminder
  recurrence: TaskRecurrence
  // For custom recurrence: interval in days
  recurrence_interval_days?: number
  notes: string
  // Number of times the task has been postponed (Alfred uses this to detect avoidance)
  postpone_count: number
  // Whether this task was spawned from a recurring template
  recurring_template_id?: string
  created_at: string
  updated_at: string
  completed_at?: string | null
}

// A reusable template that generates recurring operational tasks.
export interface RecurringTaskTemplate {
  id: string
  title: string
  description: string
  area: TaskArea
  category: string
  priority: TaskPriority
  assigned_to: TaskAssignee
  recurrence: TaskRecurrence
  // Day of week (0=Sun..6=Sat) for weekly recurrence
  weekday?: number
  // "last" for last day of month, or a day number 1-28 for monthly recurrence
  month_day?: number | "last"
  default_time?: string
  enabled: boolean
}

// ---- Alfred intelligence outputs ----

export interface TaskPriorityScore {
  task_id: string
  score: number // 0-100, higher = more urgent to act on now
  urgency: number
  business_impact: number
  deadline_pressure: number
  operational_risk: number
  // Plain-language explanation Alfred gives for why this should be prioritized
  reason: string
}

export type TaskInsightType = "overdue" | "repeatedly_postponed" | "critical" | "upcoming_event"

export interface TaskInsight {
  type: TaskInsightType
  task_id: string
  message: string
  severity: "info" | "warning" | "critical"
}

export interface TaskCenterAssessment {
  prioritized: TaskPriorityScore[]
  insights: TaskInsight[]
  // Quick counts for the dashboard briefing
  due_today: number
  overdue: number
  critical: number
  assigned_to_lucas: number
  top_recommendation?: { task_id: string; title: string; reason: string }
}

// ---- Display metadata ----

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
  critical: "Crítica",
}

export const PRIORITY_STYLES: Record<TaskPriority, string> = {
  low: "bg-green-100 text-green-700 border-green-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  high: "bg-orange-100 text-orange-700 border-orange-200",
  critical: "bg-red-100 text-red-700 border-red-200",
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: "Pendiente",
  in_progress: "En progreso",
  completed: "Completada",
  postponed: "Pospuesta",
}

export const STATUS_STYLES: Record<TaskStatus, string> = {
  pending: "bg-slate-100 text-slate-700 border-slate-200",
  in_progress: "bg-blue-100 text-blue-700 border-blue-200",
  completed: "bg-emerald-100 text-emerald-700 border-emerald-200",
  postponed: "bg-purple-100 text-purple-700 border-purple-200",
}

export const AREA_LABELS: Record<TaskArea, string> = {
  operations: "Operaciones",
  hr: "RR. HH.",
  suppliers: "Proveedores",
  marketing: "Marketing",
  stock: "Stock",
  maintenance: "Mantenimiento",
  personal: "Personal",
  admin: "Administración",
}

export const AREA_STYLES: Record<TaskArea, string> = {
  operations: "bg-gray-100 text-gray-700",
  hr: "bg-purple-100 text-purple-700",
  suppliers: "bg-blue-100 text-blue-700",
  marketing: "bg-pink-100 text-pink-700",
  stock: "bg-orange-100 text-orange-700",
  maintenance: "bg-yellow-100 text-yellow-700",
  personal: "bg-teal-100 text-teal-700",
  admin: "bg-cyan-100 text-cyan-700",
}

export const RECURRENCE_LABELS: Record<TaskRecurrence, string> = {
  none: "Ninguna",
  daily: "Diaria",
  weekly: "Semanal",
  monthly: "Mensual",
  custom: "Personalizada",
}

export const ASSIGNEE_LABELS: Record<TaskAssignee, string> = {
  Lucas: "Lucas",
  Alfred: "Alfred",
  Mauro: "Mauro",
  Staff: "Personal",
}

export const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
}

export const AREAS: TaskArea[] = [
  "operations",
  "hr",
  "suppliers",
  "marketing",
  "stock",
  "maintenance",
  "personal",
  "admin",
]
