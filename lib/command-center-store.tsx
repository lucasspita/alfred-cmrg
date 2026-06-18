"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  type ReactNode,
} from "react"
import {
  type Reminder,
  type CalendarEvent,
  type QuickNote,
  type FollowUp,
  type CommandHistoryEntry,
  type ParsedCommand,
  type EventCategory,
  type ReminderStatus,
  type FollowUpStatus,
} from "@/lib/types/command-center"
import {
  parseCommand,
  exceptionTypeFromText,
  followUpKindFromIntent,
} from "@/lib/alfred-command-parser"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import { useMarketingPlanner } from "@/lib/marketing-planner-store"
import { useWeeklyExceptions } from "@/lib/weekly-exceptions-store"
import { realEmployees } from "@/lib/real-employees-data"
import type { TaskArea, TaskPriority } from "@/lib/types/executive-task"

// ============================================
// ALFRED COMMAND CENTER STORE
// Parses natural-language commands and routes them into the right module,
// keeping reminders/events/notes/follow-ups locally and a full command
// history for traceability.
// ============================================

const REMINDERS_KEY = "cafe-martinez-cc-reminders"
const EVENTS_KEY = "cafe-martinez-cc-events"
const NOTES_KEY = "cafe-martinez-cc-notes"
const FOLLOWUPS_KEY = "cafe-martinez-cc-followups"
const HISTORY_KEY = "cafe-martinez-cc-history"

export interface CommandResult {
  entry: CommandHistoryEntry
  parsed: ParsedCommand
}

interface CommandCenterContextValue {
  reminders: Reminder[]
  events: CalendarEvent[]
  notes: QuickNote[]
  followUps: FollowUp[]
  history: CommandHistoryEntry[]
  /** Parse without committing — used for live preview. */
  preview: (raw: string) => ParsedCommand
  /** Parse, dispatch to the right module, and record history. */
  runCommand: (raw: string) => CommandResult
  /** Run a parsed command after the user manually overrides the intent. */
  runParsed: (parsed: ParsedCommand) => CommandResult
  setReminderStatus: (id: string, status: ReminderStatus) => void
  deleteReminder: (id: string) => void
  deleteEvent: (id: string) => void
  deleteNote: (id: string) => void
  setFollowUpStatus: (id: string, status: FollowUpStatus) => void
  clearHistory: () => void
}

const Ctx = createContext<CommandCenterContextValue | null>(null)

function uid(prefix = "cc"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}

function nowISO(): string {
  return new Date().toISOString()
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

function load<T>(key: string, fallback: T[]): T[] {
  if (typeof window === "undefined") return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T[]
  } catch {
    return fallback
  }
}

function save<T>(key: string, value: T[]) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota errors */
  }
}

/** Resolve a first-name mention to an employee id. */
function resolveEmployeeId(text: string): { id?: string; name?: string } {
  const lower = text.toLowerCase()
  for (const emp of realEmployees) {
    const first = emp.personal.first_name.toLowerCase()
    if (new RegExp(`\\b${first}\\b`, "i").test(lower)) {
      return { id: emp.id, name: emp.personal.first_name }
    }
  }
  return {}
}

/** Map a command intent to a Task area. */
function areaForIntent(intent: ParsedCommand["intent"], raw: string): TaskArea {
  if (intent === "supplier_followup") return "suppliers"
  if (intent === "staff_issue") return "hr"
  if (intent === "marketing_idea") return "marketing"
  if (/\bstock|inventario|insumo/i.test(raw)) return "stock"
  return "operations"
}

function priorityForParsed(parsed: ParsedCommand): TaskPriority {
  if (/\burgent|urgente|cr[ií]tico|critical|ya\b|asap/i.test(parsed.raw)) return "critical"
  if (parsed.date && parsed.date <= todayISO()) return "high"
  return "medium"
}

function eventCategoryForText(raw: string): EventCategory {
  if (/\bproveedor|supplier\b/i.test(raw)) return "supplier"
  if (/\bstaff|equipo|personal|emplead/i.test(raw)) return "staff"
  if (/\bmarketing|campa[ñn]a|promo/i.test(raw)) return "marketing"
  if (/\bmeeting|reuni[óo]n|call|llamada\b/i.test(raw)) return "meeting"
  return "other"
}

// Pushes a Command Center event to Google Calendar via the API route. Returns
// true on success. Silently no-ops (returns false) when not connected or on error.
async function pushEventToGoogle(ev: CalendarEvent): Promise<boolean> {
  try {
    const start = new Date(`${ev.date}T${ev.time}:00`)
    const end = new Date(start.getTime() + ev.duration_min * 60_000)
    const res = await fetch("/api/google/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: ev.title,
        description: ev.notes,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
      }),
    })
    return res.ok
  } catch {
    return false
  }
}

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

/** Find the open task whose title best matches the query via token overlap. */
function findBestTask<T extends { title: string; status: string }>(
  tasks: T[],
  query: string,
  opts: { openOnly?: boolean } = {},
): T | null {
  const q = normalizeText(query)
  if (!q) return null
  const qTokens = new Set(q.split(" ").filter((w) => w.length > 2))
  let best: T | null = null
  let bestScore = 0

  for (const task of tasks) {
    if (opts.openOnly && task.status === "completed") continue
    const t = normalizeText(task.title)
    let score = 0
    if (t === q) score = 100
    else if (t.includes(q) || q.includes(t)) score = 80
    else {
      const tTokens = t.split(" ").filter((w) => w.length > 2)
      const overlap = tTokens.filter((w) => qTokens.has(w)).length
      if (overlap > 0) score = (overlap / Math.max(qTokens.size, tTokens.length)) * 70
    }
    if (score > bestScore) {
      bestScore = score
      best = task
    }
  }
  // Require a minimal confidence to avoid acting on the wrong task.
  return bestScore >= 30 ? best : null
}

const ASSIGNEE_NAMES: Record<string, "Lucas" | "Alfred" | "Mauro" | "Staff"> = {
  lucas: "Lucas",
  alfred: "Alfred",
  mauro: "Mauro",
  staff: "Staff",
  equipo: "Staff",
  personal: "Staff",
}

function resolveAssignee(name?: string): "Lucas" | "Alfred" | "Mauro" | "Staff" | null {
  if (!name) return null
  return ASSIGNEE_NAMES[normalizeText(name)] ?? null
}

export function CommandCenterProvider({ children }: { children: ReactNode }) {
  const tasks = useExecutiveTasks()
  const marketing = useMarketingPlanner()
  const exceptions = useWeeklyExceptions()

  const [reminders, setReminders] = useState<Reminder[]>(() => load(REMINDERS_KEY, []))
  const [events, setEvents] = useState<CalendarEvent[]>(() => load(EVENTS_KEY, []))
  const [notes, setNotes] = useState<QuickNote[]>(() => load(NOTES_KEY, []))
  const [followUps, setFollowUps] = useState<FollowUp[]>(() => load(FOLLOWUPS_KEY, []))
  const [history, setHistory] = useState<CommandHistoryEntry[]>(() => load(HISTORY_KEY, []))

  useEffect(() => save(REMINDERS_KEY, reminders), [reminders])
  useEffect(() => save(EVENTS_KEY, events), [events])
  useEffect(() => save(NOTES_KEY, notes), [notes])
  useEffect(() => save(FOLLOWUPS_KEY, followUps), [followUps])
  useEffect(() => save(HISTORY_KEY, history), [history])

  const preview = useCallback((raw: string) => parseCommand(raw), [])

  const runParsed = useCallback(
    (parsed: ParsedCommand): CommandResult => {
      const commandId = uid("cmd")
      let action: CommandHistoryEntry["action"] = "created_note"
      let summary = ""
      let resultId: string | undefined

      switch (parsed.intent) {
        case "reminder": {
          const r: Reminder = {
            id: uid("rem"),
            title: parsed.title,
            date: parsed.date ?? todayISO(),
            time: parsed.time ?? "09:00",
            recurrence: parsed.recurrence,
            interval_days: parsed.interval_days,
            channels: ["dashboard"],
            status: "scheduled",
            source_command_id: commandId,
            created_at: nowISO(),
          }
          setReminders((prev) => [r, ...prev])
          action = "created_reminder"
          resultId = r.id
          summary = `Recordatorio: ${r.title} (${r.date} ${r.time})`
          break
        }
        case "event": {
          const ev: CalendarEvent = {
            id: uid("evt"),
            title: parsed.title,
            date: parsed.date ?? todayISO(),
            time: parsed.time ?? "10:00",
            duration_min: parsed.duration_min ?? 60,
            category: eventCategoryForText(parsed.raw),
            priority: "medium",
            sync: "pending_sync",
            source_command_id: commandId,
            created_at: nowISO(),
          }
          setEvents((prev) => [ev, ...prev])
          action = "created_event"
          resultId = ev.id
          summary = `Evento: ${ev.title} (${ev.date} ${ev.time})`
          // Push to Google Calendar in the background if connected. The local
          // event is the source of truth; sync status reflects the push result.
          void pushEventToGoogle(ev).then((synced) => {
            setEvents((prev) =>
              prev.map((e) => (e.id === ev.id ? { ...e, sync: synced ? "synced" : "local" } : e)),
            )
          })
          break
        }
        case "marketing_idea": {
          const created = marketing.addContent({
            title: parsed.title,
            content_type: "post",
            objective: "awareness",
            target_audience: "Clientes de Café Martínez Río Gallegos",
            suggested_date: parsed.date,
            caption_draft: "",
            visual_notes: parsed.raw,
            recommended_asset_ids: [],
            status: "idea",
            priority: "medium",
            related_product: "",
            category: "seasonal_drinks",
          })
          action = "created_marketing_idea"
          resultId = created.id
          summary = `Idea de marketing: ${created.title}`
          break
        }
        case "weekly_exception": {
          const { id: empId, name } = resolveEmployeeId(parsed.raw)
          const start = parsed.date ?? todayISO()
          // Vacation/sick default to a full week block when only a single date is known.
          const end = parsed.recurrence === "weekly" ? start : start
          exceptions.addException({
            type: exceptionTypeFromText(parsed.raw),
            employee_id: empId,
            start_date: start,
            end_date: end,
            applies_all_day: true,
            priority: "high",
            notes: `Creado por Alfred desde: "${parsed.raw}"`,
          })
          action = "created_weekly_exception"
          summary = `Excepción semanal${name ? ` para ${name}` : ""} (${start})`
          break
        }
        case "supplier_followup":
        case "staff_issue": {
          const kind = followUpKindFromIntent(parsed.intent)
          // Create a linked task in the Executive Task Center so it shows up in agenda.
          tasks.addTask({
            title: parsed.title,
            description: `Seguimiento generado por Alfred desde el Command Center.`,
            category: kind === "supplier" ? "Proveedores" : "Personal",
            priority: priorityForParsed(parsed),
            status: "pending",
            assigned_to: "Lucas",
            area: areaForIntent(parsed.intent, parsed.raw),
            due_date: parsed.date,
            due_time: parsed.time,
            reminder: { enabled: false, date: null, time: null, channels: ["dashboard"] },
            recurrence: "none",
            notes: parsed.raw,
          })
          const f: FollowUp = {
            id: uid("fu"),
            title: parsed.title,
            kind,
            subject: parsed.subject ?? "",
            due_date: parsed.date,
            status: "open",
            notes: parsed.raw,
            source_command_id: commandId,
            created_at: nowISO(),
          }
          setFollowUps((prev) => [f, ...prev])
          action = "created_followup"
          resultId = f.id
          summary = `Seguimiento (${kind === "supplier" ? "proveedor" : "personal"}): ${f.title}`
          break
        }
        case "complete_task": {
          const match = findBestTask(tasks.tasks, parsed.title, { openOnly: true })
          if (match) {
            tasks.setStatus(match.id, "completed")
            action = "completed_task"
            resultId = match.id
            summary = `Tarea completada: ${match.title}`
          } else {
            action = "no_match"
            summary = `No encontré una tarea pendiente que coincida con "${parsed.title}"`
          }
          break
        }
        case "assign_task": {
          const match = findBestTask(tasks.tasks, parsed.title)
          const assignee = resolveAssignee(parsed.assignee)
          if (match && assignee) {
            tasks.updateTask(match.id, { assigned_to: assignee })
            action = "assigned_task"
            resultId = match.id
            summary = `"${match.title}" asignada a ${assignee}`
          } else if (match && !assignee) {
            action = "no_match"
            summary = parsed.assignee
              ? `No reconozco a "${parsed.assignee}" en el equipo (Lucas, Alfred, Mauro, Staff)`
              : `Indicá a quién asignar la tarea "${match.title}"`
          } else {
            action = "no_match"
            summary = `No encontré una tarea que coincida con "${parsed.title}"`
          }
          break
        }
        case "note": {
          const n: QuickNote = {
            id: uid("note"),
            text: parsed.title,
            tags: [],
            source_command_id: commandId,
            created_at: nowISO(),
          }
          setNotes((prev) => [n, ...prev])
          action = "created_note"
          resultId = n.id
          summary = `Nota: ${n.text}`
          break
        }
        case "task":
        default: {
          tasks.addTask({
            title: parsed.title,
            description: "",
            category: "General",
            priority: priorityForParsed(parsed),
            status: "pending",
            assigned_to: "Lucas",
            area: areaForIntent(parsed.intent, parsed.raw),
            due_date: parsed.date,
            due_time: parsed.time,
            reminder: parsed.recurrence !== "once"
              ? { enabled: true, date: parsed.date, time: parsed.time, channels: ["dashboard"] }
              : { enabled: false, date: null, time: null, channels: ["dashboard"] },
            recurrence: parsed.recurrence === "once" ? "none" : (parsed.recurrence as never),
            notes: parsed.raw,
          })
          action = "created_task"
          summary = `Tarea: ${parsed.title}`
          break
        }
      }

      const entry: CommandHistoryEntry = {
        id: commandId,
        raw: parsed.raw,
        intent: parsed.intent,
        confidence: parsed.confidence,
        action,
        result_summary: summary,
        result_id: resultId,
        created_at: nowISO(),
      }
      setHistory((prev) => [entry, ...prev])
      return { entry, parsed }
    },
    [tasks, marketing, exceptions],
  )

  const runCommand = useCallback(
    (raw: string): CommandResult => runParsed(parseCommand(raw)),
    [runParsed],
  )

  const setReminderStatus = useCallback((id: string, status: ReminderStatus) => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
  }, [])

  const deleteReminder = useCallback((id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id))
  }, [])

  const deleteEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const setFollowUpStatus = useCallback((id: string, status: FollowUpStatus) => {
    setFollowUps((prev) => prev.map((f) => (f.id === id ? { ...f, status } : f)))
  }, [])

  const clearHistory = useCallback(() => setHistory([]), [])

  const value = useMemo<CommandCenterContextValue>(
    () => ({
      reminders,
      events,
      notes,
      followUps,
      history,
      preview,
      runCommand,
      runParsed,
      setReminderStatus,
      deleteReminder,
      deleteEvent,
      deleteNote,
      setFollowUpStatus,
      clearHistory,
    }),
    [
      reminders,
      events,
      notes,
      followUps,
      history,
      preview,
      runCommand,
      runParsed,
      setReminderStatus,
      deleteReminder,
      deleteEvent,
      deleteNote,
      setFollowUpStatus,
      clearHistory,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCommandCenter(): CommandCenterContextValue {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error("useCommandCenter must be used within CommandCenterProvider")
  return ctx
}
