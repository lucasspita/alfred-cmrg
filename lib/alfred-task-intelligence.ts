import {
  type ExecutiveTask,
  type RecurringTaskTemplate,
  type TaskPriorityScore,
  type TaskInsight,
  type TaskCenterAssessment,
  type TaskPriority,
  PRIORITY_WEIGHT,
} from "./types/executive-task"

// ============================================
// ALFRED TASK INTELLIGENCE
// Pure functions: priority scoring + insight detection for the Executive
// Task Center. Kept framework-free so it can run anywhere (UI, briefing, tests).
// ============================================

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

function daysBetween(fromISO: string, toISO: string): number {
  const a = new Date(fromISO + "T00:00:00")
  const b = new Date(toISO + "T00:00:00")
  return Math.round((b.getTime() - a.getTime()) / 86_400_000)
}

const ACTIVE_STATUSES = new Set(["pending", "in_progress", "postponed"])

/** Areas whose tasks carry direct operational risk if they slip. */
const HIGH_RISK_AREAS = new Set(["operations", "stock", "suppliers", "maintenance"])

/**
 * Alfred ranks a task on a 0-100 scale combining four signals:
 * urgency, business impact, deadline pressure and operational risk.
 * Lucas's available time is reflected by surfacing only the few highest scores.
 */
export function scoreTask(task: ExecutiveTask, refISO = todayISO()): TaskPriorityScore {
  // Deadline pressure (0-100): overdue is max, due today high, decays over a week.
  let deadline_pressure = 0
  if (task.due_date) {
    const d = daysBetween(refISO, task.due_date)
    if (d < 0) deadline_pressure = 100
    else if (d === 0) deadline_pressure = 90
    else if (d === 1) deadline_pressure = 70
    else if (d <= 3) deadline_pressure = 50
    else if (d <= 7) deadline_pressure = 30
    else deadline_pressure = 15
  }

  // Urgency (0-100) from priority + each postpone adds pressure (avoidance signal).
  const priorityBase = (PRIORITY_WEIGHT[task.priority] / 4) * 100
  const urgency = Math.min(100, priorityBase + task.postpone_count * 12)

  // Business impact (0-100): critical/high priority + customer-facing areas matter most.
  let business_impact = priorityBase
  if (task.area === "operations" || task.area === "marketing") business_impact += 15
  if (task.area === "suppliers" || task.area === "stock") business_impact += 10
  business_impact = Math.min(100, business_impact)

  // Operational risk (0-100): risk areas with looming deadlines.
  let operational_risk = HIGH_RISK_AREAS.has(task.area) ? 60 : 25
  if (deadline_pressure >= 90) operational_risk += 30
  if (task.priority === "critical") operational_risk += 15
  operational_risk = Math.min(100, operational_risk)

  const score = Math.round(
    deadline_pressure * 0.35 + urgency * 0.25 + business_impact * 0.2 + operational_risk * 0.2,
  )

  return {
    task_id: task.id,
    score,
    urgency: Math.round(urgency),
    business_impact: Math.round(business_impact),
    deadline_pressure: Math.round(deadline_pressure),
    operational_risk: Math.round(operational_risk),
    reason: explainPriority(task, { deadline_pressure, operational_risk, refISO }),
  }
}

function explainPriority(
  task: ExecutiveTask,
  ctx: { deadline_pressure: number; operational_risk: number; refISO: string },
): string {
  const parts: string[] = []
  if (task.due_date) {
    const d = daysBetween(ctx.refISO, task.due_date)
    if (d < 0) parts.push(`vencida hace ${Math.abs(d)} día(s)`)
    else if (d === 0) parts.push("vence hoy")
    else if (d === 1) parts.push("vence mañana")
    else if (d <= 3) parts.push(`vence en ${d} días`)
  }
  if (task.priority === "critical") parts.push("marcada como crítica")
  else if (task.priority === "high") parts.push("prioridad alta")
  if (task.postpone_count > 0) parts.push(`pospuesta ${task.postpone_count} vez/veces`)
  if (ctx.operational_risk >= 80) parts.push("alto riesgo operativo si se retrasa")

  if (parts.length === 0) return "Tarea de seguimiento estándar; sin presión inmediata."
  const lead = task.area === "operations" ? "Impacto directo en la operación: " : "Alfred recomienda priorizarla: "
  return lead + parts.join(", ") + "."
}

/** Detect tasks that are overdue, repeatedly postponed, critical or tied to upcoming dates. */
export function detectInsights(tasks: ExecutiveTask[], refISO = todayISO()): TaskInsight[] {
  const insights: TaskInsight[] = []
  for (const t of tasks) {
    if (!ACTIVE_STATUSES.has(t.status)) continue

    if (t.due_date && daysBetween(refISO, t.due_date) < 0) {
      const d = Math.abs(daysBetween(refISO, t.due_date))
      insights.push({
        type: "overdue",
        task_id: t.id,
        severity: "critical",
        message: `"${t.title}" está vencida hace ${d} día(s). Reprograma o complétala hoy.`,
      })
    }

    if (t.postpone_count >= 2) {
      insights.push({
        type: "repeatedly_postponed",
        task_id: t.id,
        severity: "warning",
        message: `"${t.title}" se ha pospuesto ${t.postpone_count} veces. Conviene delegar o fijar un horario concreto.`,
      })
    }

    if (t.priority === "critical" && t.status !== "completed") {
      insights.push({
        type: "critical",
        task_id: t.id,
        severity: "critical",
        message: `"${t.title}" es crítica y sigue abierta. Requiere atención inmediata de Lucas.`,
      })
    }

    // Upcoming date/event: due within 2 days and tied to suppliers/stock/marketing windows
    if (t.due_date) {
      const d = daysBetween(refISO, t.due_date)
      if (d >= 0 && d <= 2 && (t.area === "suppliers" || t.area === "stock" || t.area === "marketing")) {
        insights.push({
          type: "upcoming_event",
          task_id: t.id,
          severity: "info",
          message: `"${t.title}" (${t.area}) se aproxima (${d === 0 ? "hoy" : d === 1 ? "mañana" : "en 2 días"}). Prepárala con anticipación.`,
        })
      }
    }
  }
  return insights
}

/** Full Alfred assessment of the task center for a given reference day. */
export function assessTasks(tasks: ExecutiveTask[], refISO = todayISO()): TaskCenterAssessment {
  const active = tasks.filter((t) => ACTIVE_STATUSES.has(t.status))
  const prioritized = active
    .map((t) => scoreTask(t, refISO))
    .sort((a, b) => b.score - a.score)

  const insights = detectInsights(tasks, refISO).sort(
    (a, b) => severityRank(b.severity) - severityRank(a.severity),
  )

  const due_today = active.filter((t) => t.due_date === refISO).length
  const overdue = active.filter((t) => t.due_date && daysBetween(refISO, t.due_date) < 0).length
  const critical = active.filter((t) => t.priority === "critical").length
  const assigned_to_lucas = active.filter((t) => t.assigned_to === "Lucas").length

  const top = prioritized[0]
  const topTask = top ? tasks.find((t) => t.id === top.task_id) : undefined

  return {
    prioritized,
    insights,
    due_today,
    overdue,
    critical,
    assigned_to_lucas,
    top_recommendation: top && topTask ? { task_id: top.task_id, title: topTask.title, reason: top.reason } : undefined,
  }
}

function severityRank(s: "info" | "warning" | "critical"): number {
  return s === "critical" ? 3 : s === "warning" ? 2 : 1
}

// ---- Recurring task generation ----

/**
 * Default recurring operational tasks requested for Café Martínez.
 */
export function defaultRecurringTemplates(): RecurringTaskTemplate[] {
  const mk = (
    id: string,
    title: string,
    description: string,
    area: RecurringTaskTemplate["area"],
    category: string,
    priority: TaskPriority,
    assigned_to: RecurringTaskTemplate["assigned_to"],
    recurrence: RecurringTaskTemplate["recurrence"],
    extra: Partial<RecurringTaskTemplate>,
  ): RecurringTaskTemplate => ({
    id,
    title,
    description,
    area,
    category,
    priority,
    assigned_to,
    recurrence,
    enabled: true,
    default_time: "09:00",
    ...extra,
  })

  return [
    mk("rec_stock_weekly", "Conteo de stock semanal", "Conteo de inventario completo del local.", "stock", "Inventario", "high", "Mauro", "weekly", { weekday: 0, default_time: "20:00" }),
    mk("rec_stock_monthly", "Conteo de stock mensual", "Conteo de inventario de fin de mes y conciliación.", "stock", "Inventario", "high", "Mauro", "monthly", { month_day: "last", default_time: "20:00" }),
    mk("rec_review_schedule", "Revisar horario semanal", "Revisar y aprobar el horario del personal de la semana.", "hr", "Programación", "high", "Lucas", "weekly", { weekday: 1, default_time: "09:00" }),
    mk("rec_review_sales", "Revisar informe de ventas", "Analizar el informe de ventas de la semana anterior.", "admin", "Reportes", "medium", "Lucas", "weekly", { weekday: 1, default_time: "10:00" }),
    mk("rec_supplier_orders", "Revisar pedidos a proveedores", "Confirmar y realizar pedidos pendientes a proveedores.", "suppliers", "Compras", "high", "Lucas", "weekly", { weekday: 3, default_time: "11:00" }),
    mk("rec_weekend_staffing", "Planificar dotación de fin de semana", "Planificar refuerzos y cobertura para el fin de semana.", "operations", "Programación", "high", "Lucas", "weekly", { weekday: 4, default_time: "12:00" }),
    mk("rec_marketing_review", "Revisar acciones de marketing", "Revisar promociones y acciones de marketing de la semana.", "marketing", "Marketing", "medium", "Lucas", "weekly", { weekday: 5, default_time: "16:00" }),
  ]
}

/** Compute the next due date (ISO) for a recurring template, on/after the reference day. */
export function nextDueForTemplate(tpl: RecurringTaskTemplate, refISO = todayISO()): string | null {
  const ref = new Date(refISO + "T00:00:00")
  if (tpl.recurrence === "weekly" && typeof tpl.weekday === "number") {
    const diff = (tpl.weekday - ref.getDay() + 7) % 7
    const d = new Date(ref)
    d.setDate(ref.getDate() + diff)
    return d.toISOString().slice(0, 10)
  }
  if (tpl.recurrence === "monthly") {
    let d: Date
    if (tpl.month_day === "last") {
      d = new Date(ref.getFullYear(), ref.getMonth() + 1, 0)
      if (d < ref) d = new Date(ref.getFullYear(), ref.getMonth() + 2, 0)
    } else {
      const day = typeof tpl.month_day === "number" ? tpl.month_day : 1
      d = new Date(ref.getFullYear(), ref.getMonth(), day)
      if (d < ref) d = new Date(ref.getFullYear(), ref.getMonth() + 1, day)
    }
    return d.toISOString().slice(0, 10)
  }
  if (tpl.recurrence === "daily") return refISO
  return null
}
