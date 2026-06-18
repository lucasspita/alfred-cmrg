// ============================================
// ALFRED COMMAND CENTER - DATA MODEL
// Natural-language command interface for Lucas. Anything he writes is
// interpreted by Alfred and routed to the right module (tasks, reminders,
// calendar events, notes, marketing ideas, weekly exceptions, follow-ups).
//
// External channels (Telegram, Google Calendar) are ARCHITECTURE-READY but
// intentionally NOT wired yet — see `channels` / `sync` fields below.
// ============================================

// ---- Intent classification ----

export type CommandIntent =
  | "task"
  | "complete_task"
  | "assign_task"
  | "reminder"
  | "event"
  | "note"
  | "marketing_idea"
  | "supplier_followup"
  | "staff_issue"
  | "weekly_exception"

export const INTENT_LABELS: Record<CommandIntent, string> = {
  task: "Tarea",
  complete_task: "Completar tarea",
  assign_task: "Asignar tarea",
  reminder: "Recordatorio",
  event: "Evento de calendario",
  note: "Nota",
  marketing_idea: "Idea de marketing",
  supplier_followup: "Seguimiento de proveedor",
  staff_issue: "Tema de personal",
  weekly_exception: "Excepción semanal",
}

export const INTENT_DESCRIPTIONS: Record<CommandIntent, string> = {
  task: "Una acción operativa a realizar.",
  complete_task: "Marca una tarea existente como completada.",
  assign_task: "Reasigna una tarea existente a una persona del equipo.",
  reminder: "Un aviso en una fecha/hora puntual o recurrente.",
  event: "Una reunión o evento con fecha y hora.",
  note: "Una nota o apunte sin acción asociada.",
  marketing_idea: "Una idea de contenido o campaña.",
  supplier_followup: "Un seguimiento con un proveedor.",
  staff_issue: "Un tema relacionado con el equipo.",
  weekly_exception: "Una novedad de disponibilidad del personal para la semana.",
}

// ---- Reminders ----

export type ReminderRecurrence = "once" | "daily" | "weekly" | "monthly" | "custom"

export type ReminderChannel = "dashboard" | "calendar" | "telegram"

export type ReminderStatus = "scheduled" | "done" | "dismissed"

export interface Reminder {
  id: string
  title: string
  /** ISO yyyy-mm-dd the reminder should fire (next occurrence for recurring). */
  date: string
  /** HH:mm */
  time: string
  recurrence: ReminderRecurrence
  /** For custom recurrence: interval in days. */
  interval_days?: number
  /** Delivery channels. Only "dashboard" is active; others are architecture-ready. */
  channels: ReminderChannel[]
  status: ReminderStatus
  notes?: string
  /** Id of the originating command, for traceability. */
  source_command_id?: string
  created_at: string
}

// ---- Calendar events ----

export type EventCategory =
  | "meeting"
  | "supplier"
  | "staff"
  | "personal"
  | "operations"
  | "marketing"
  | "other"

export type EventPriority = "low" | "medium" | "high"

export const EVENT_CATEGORY_LABELS: Record<EventCategory, string> = {
  meeting: "Reunión",
  supplier: "Proveedor",
  staff: "Personal",
  personal: "Personal",
  operations: "Operaciones",
  marketing: "Marketing",
  other: "Otro",
}

/** Google Calendar sync state — architecture-ready, not yet syncing. */
export type CalendarSyncStatus = "local" | "pending_sync" | "synced"

export interface CalendarEvent {
  id: string
  title: string
  /** ISO yyyy-mm-dd */
  date: string
  /** HH:mm */
  time: string
  /** Duration in minutes. */
  duration_min: number
  category: EventCategory
  priority: EventPriority
  notes?: string
  /** Whether a reminder was attached for this event. */
  reminder_id?: string
  /** Architecture-ready Google Calendar sync state. */
  sync: CalendarSyncStatus
  source_command_id?: string
  created_at: string
}

// ---- Notes ----

export interface QuickNote {
  id: string
  text: string
  tags: string[]
  source_command_id?: string
  created_at: string
}

// ---- Operational / supplier / staff follow-ups ----

export type FollowUpKind = "supplier" | "staff" | "operational"

export type FollowUpStatus = "open" | "in_progress" | "resolved"

export const FOLLOWUP_KIND_LABELS: Record<FollowUpKind, string> = {
  supplier: "Proveedor",
  staff: "Personal",
  operational: "Operativo",
}

export interface FollowUp {
  id: string
  title: string
  kind: FollowUpKind
  /** Subject of the follow-up (e.g. supplier or person name). */
  subject: string
  /** ISO yyyy-mm-dd target date. */
  due_date: string | null
  status: FollowUpStatus
  notes?: string
  /** Linked task id in the Executive Task Center, if one was created. */
  task_id?: string
  source_command_id?: string
  created_at: string
}

// ---- Command history ----

/** What the parser extracted from a raw command. */
export interface ParsedCommand {
  intent: CommandIntent
  /** 0-1 confidence Alfred has in the classification. */
  confidence: number
  title: string
  /** ISO yyyy-mm-dd extracted, if any. */
  date: string | null
  /** HH:mm extracted, if any. */
  time: string | null
  recurrence: ReminderRecurrence
  interval_days?: number
  /** Detected subject (supplier/person/etc.). */
  subject?: string
  /** For assign_task: the person the task should be assigned to. */
  assignee?: string
  /** Duration for events, minutes. */
  duration_min?: number
  /** Human-readable explanation of how Alfred interpreted the command. */
  rationale: string
  /** The original raw text. */
  raw: string
}

export type CommandActionType =
  | "created_task"
  | "completed_task"
  | "assigned_task"
  | "created_reminder"
  | "created_event"
  | "created_note"
  | "created_marketing_idea"
  | "created_weekly_exception"
  | "created_followup"
  | "no_match"

export interface CommandHistoryEntry {
  id: string
  raw: string
  intent: CommandIntent
  confidence: number
  action: CommandActionType
  /** Short description of what was created. */
  result_summary: string
  /** Id of the record created in the target module. */
  result_id?: string
  created_at: string
}

export const ACTION_LABELS: Record<CommandActionType, string> = {
  created_task: "Tarea creada",
  completed_task: "Tarea completada",
  assigned_task: "Tarea reasignada",
  no_match: "Sin coincidencias",
  created_reminder: "Recordatorio creado",
  created_event: "Evento creado",
  created_note: "Nota creada",
  created_marketing_idea: "Idea de marketing creada",
  created_weekly_exception: "Excepción semanal creada",
  created_followup: "Seguimiento creado",
}
