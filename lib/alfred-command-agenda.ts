// ============================================
// ALFRED COMMAND CENTER - AGENDA & RECOMMENDATIONS
// Aggregates reminders + events + tasks into a daily agenda and produces
// proactive Alfred recommendations. Pure functions for easy testing.
// ============================================

import type { Reminder, CalendarEvent, FollowUp } from "./types/command-center"
import type { ExecutiveTask } from "./types/executive-task"

export type AgendaItemKind = "task" | "reminder" | "event"

export interface AgendaItem {
  id: string
  kind: AgendaItemKind
  title: string
  time: string | null
  /** Sorting key — minutes since midnight, 1440 for all-day/no-time. */
  sortKey: number
  meta?: string
  priority?: "low" | "medium" | "high" | "critical"
}

function timeToMinutes(t: string | null): number {
  if (!t) return 1440
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

/** True when a recurring reminder fires on the given date. */
function reminderFiresOn(r: Reminder, dateISO: string): boolean {
  if (r.status !== "scheduled") return false
  if (r.recurrence === "once") return r.date === dateISO
  if (r.date > dateISO) return false
  const start = new Date(r.date + "T00:00:00")
  const target = new Date(dateISO + "T00:00:00")
  const diffDays = Math.round((target.getTime() - start.getTime()) / 86400000)
  if (diffDays < 0) return false
  switch (r.recurrence) {
    case "daily":
      return true
    case "weekly":
      return diffDays % 7 === 0
    case "monthly":
      return start.getDate() === target.getDate()
    case "custom":
      return r.interval_days ? diffDays % r.interval_days === 0 : false
    default:
      return false
  }
}

export function buildDailyAgenda(
  dateISO: string,
  data: { tasks: ExecutiveTask[]; reminders: Reminder[]; events: CalendarEvent[] },
): AgendaItem[] {
  const items: AgendaItem[] = []

  for (const t of data.tasks) {
    if (t.status === "completed") continue
    if (t.due_date === dateISO) {
      items.push({
        id: t.id,
        kind: "task",
        title: t.title,
        time: t.due_time ?? null,
        sortKey: timeToMinutes(t.due_time ?? null),
        meta: t.category,
        priority: t.priority,
      })
    }
  }

  for (const r of data.reminders) {
    if (reminderFiresOn(r, dateISO)) {
      items.push({
        id: r.id,
        kind: "reminder",
        title: r.title,
        time: r.time,
        sortKey: timeToMinutes(r.time),
        meta: r.recurrence !== "once" ? "Recurrente" : undefined,
      })
    }
  }

  for (const e of data.events) {
    if (e.date === dateISO) {
      items.push({
        id: e.id,
        kind: "event",
        title: e.title,
        time: e.time,
        sortKey: timeToMinutes(e.time),
        meta: `${e.duration_min} min`,
      })
    }
  }

  return items.sort((a, b) => a.sortKey - b.sortKey)
}

export interface UpcomingEvent extends CalendarEvent {
  daysAway: number
}

export function upcomingEvents(events: CalendarEvent[], fromISO: string, days = 14): UpcomingEvent[] {
  const from = new Date(fromISO + "T00:00:00")
  return events
    .filter((e) => e.date >= fromISO)
    .map((e) => {
      const d = new Date(e.date + "T00:00:00")
      return { ...e, daysAway: Math.round((d.getTime() - from.getTime()) / 86400000) }
    })
    .filter((e) => e.daysAway <= days)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
}

export interface CommandRecommendation {
  id: string
  text: string
  severity: "info" | "warning" | "critical"
}

/** Proactive suggestions based on the current state of the command center. */
export function commandRecommendations(data: {
  tasks: ExecutiveTask[]
  reminders: Reminder[]
  events: CalendarEvent[]
  followUps: FollowUp[]
  today: string
}): CommandRecommendation[] {
  const recs: CommandRecommendation[] = []
  const { tasks, reminders, events, followUps, today } = data

  const overdueTasks = tasks.filter(
    (t) => t.status !== "completed" && t.due_date && t.due_date < today,
  )
  if (overdueTasks.length > 0) {
    recs.push({
      id: "overdue-tasks",
      severity: overdueTasks.length >= 3 ? "critical" : "warning",
      text: `Tenés ${overdueTasks.length} tarea(s) vencida(s). Conviene reprogramarlas o resolverlas hoy.`,
    })
  }

  const todayReminders = reminders.filter((r) => reminderFiresOn(r, today))
  if (todayReminders.length > 0) {
    recs.push({
      id: "today-reminders",
      severity: "info",
      text: `Hoy tenés ${todayReminders.length} recordatorio(s) activo(s).`,
    })
  }

  const todayEvents = events.filter((e) => e.date === today)
  if (todayEvents.length > 0) {
    recs.push({
      id: "today-events",
      severity: "info",
      text: `Tenés ${todayEvents.length} evento(s) agendado(s) para hoy. Revisá la agenda.`,
    })
  }

  const openSupplier = followUps.filter((f) => f.kind === "supplier" && f.status !== "resolved")
  if (openSupplier.length > 0) {
    recs.push({
      id: "open-suppliers",
      severity: "warning",
      text: `Hay ${openSupplier.length} seguimiento(s) de proveedor sin cerrar.`,
    })
  }

  const openStaff = followUps.filter((f) => f.kind === "staff" && f.status !== "resolved")
  if (openStaff.length > 0) {
    recs.push({
      id: "open-staff",
      severity: "warning",
      text: `Hay ${openStaff.length} tema(s) de personal pendiente(s).`,
    })
  }

  if (recs.length === 0) {
    recs.push({
      id: "all-clear",
      severity: "info",
      text: "Todo en orden. No hay pendientes urgentes en el Command Center.",
    })
  }

  return recs
}

/** Example commands shown in the UI to teach the natural-language interface. */
export const COMMAND_EXAMPLES: string[] = [
  "Recordame llamar a Coca-Cola mañana a las 10",
  "Agendar reunión con Mauro el jueves a las 15:00",
  "Idea de marketing: combo desayuno de invierno",
  "Seguimiento con el proveedor de leche el próximo lunes",
  "Natalia está de vacaciones la semana que viene",
  "Comprar vasos térmicos todos los lunes",
  "Nota: el cliente preguntó por opciones sin TACC",
]
