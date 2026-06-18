import type { ExecutiveTask } from "./types/executive-task"
import type { DayOfWeek } from "./types/employee"
import {
  type BriefingInput,
  type BriefingItem,
  type BriefingPeriod,
  type BriefingSection,
  type BriefingStatus,
  type ExecutiveBriefing,
  type AlfredRecommendation,
  type BriefingMetric,
  type CommercialDate,
} from "./types/executive-briefing"
import {
  EXCEPTION_TYPE_LABELS,
  dateForDayInWeek,
  dateInRange,
} from "./types/weekly-exceptions"
import type { WeeklyException } from "./types/weekly-exceptions"
import { assessWeek, isPublicPaydayDate, isRetireePaydayDate, dayOfMonth } from "./alfred-demand-intelligence"

// ============================================
// ALFRED EXECUTIVE BRIEFING ENGINE
// Pure functions that aggregate every operational signal into a
// CEO-style daily / weekly / monthly briefing for Lucas.
// ============================================

const ACTIVE_STATUSES = new Set(["pending", "in_progress", "postponed"])
const BLOCKING_EXCEPTIONS = new Set(["vacation", "sick_leave", "unavailable", "limited_availability"])

// ---- Date helpers (locale-safe, parse ISO directly) ----

function parseISO(iso: string): Date {
  return new Date(iso + "T00:00:00")
}

function toISO(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

function addDays(iso: string, days: number): string {
  const d = parseISO(iso)
  d.setDate(d.getDate() + days)
  return toISO(d)
}

function daysBetween(fromISO: string, toISO_: string): number {
  return Math.round((parseISO(toISO_).getTime() - parseISO(fromISO).getTime()) / 86_400_000)
}

/** Monday of the week containing the given date. */
export function mondayOf(iso: string): string {
  const d = parseISO(iso)
  const dow = d.getDay() // 0 Sun .. 6 Sat
  const offset = dow === 0 ? -6 : 1 - dow
  d.setDate(d.getDate() + offset)
  return toISO(d)
}

const MONTHS_ES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
]
const WEEKDAYS_ES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]
const WEEK_ORDER: DayOfWeek[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function formatLongDate(iso: string): string {
  const d = parseISO(iso)
  return `${cap(WEEKDAYS_ES[d.getDay()])} ${d.getDate()} de ${MONTHS_ES[d.getMonth()]} de ${d.getFullYear()}`
}

function formatDayMonth(iso: string): string {
  const d = parseISO(iso)
  return `${d.getDate()} ${MONTHS_ES[d.getMonth()].slice(0, 3)}`
}

let _idc = 0
function bid(): string {
  _idc += 1
  return `bf_${_idc}`
}

// ============================================
// COMMERCIAL / HOLIDAY CALENDAR
// ============================================

/** Curated Argentine holidays + café-relevant commercial/seasonal dates (2026). */
const COMMERCIAL_CALENDAR: CommercialDate[] = [
  { date: "2026-01-01", name: "Año Nuevo", type: "holiday", note: "Feriado nacional. Evaluar apertura reducida o cierre." },
  { date: "2026-02-16", name: "Carnaval", type: "holiday", note: "Fin de semana largo. Mayor afluencia de turismo." },
  { date: "2026-02-17", name: "Carnaval", type: "holiday", note: "Fin de semana largo. Reforzar picos de tarde." },
  { date: "2026-03-24", name: "Día de la Memoria", type: "holiday", note: "Feriado nacional. Afluencia moderada." },
  { date: "2026-04-02", name: "Día del Veterano (Malvinas)", type: "holiday", note: "Feriado nacional con fuerte connotación local en Río Gallegos." },
  { date: "2026-04-03", name: "Viernes Santo", type: "holiday", note: "Fin de semana de Pascua. Promociones de chocolate y café." },
  { date: "2026-05-01", name: "Día del Trabajador", type: "holiday", note: "Feriado nacional. Demanda baja por la mañana." },
  { date: "2026-05-25", name: "Revolución de Mayo", type: "holiday", note: "Feriado patrio. Promoción de chocolate caliente y churros." },
  { date: "2026-06-20", name: "Día de la Bandera", type: "holiday", note: "Feriado nacional. Afluencia familiar de mediodía." },
  { date: "2026-06-21", name: "Día del Padre", type: "commercial", note: "Alta venta de desayunos/meriendas para regalo. Combo Día del Padre." },
  { date: "2026-07-09", name: "Día de la Independencia", type: "holiday", note: "Feriado patrio. Picos de mediodía y merienda." },
  { date: "2026-07-15", name: "Vacaciones de invierno", type: "seasonal", note: "Receso escolar: familias y niños. Promociones infantiles y meriendas." },
  { date: "2026-07-20", name: "Día del Amigo", type: "commercial", note: "Una de las fechas de mayor demanda del año. Reservas de grupos, reforzar dotación." },
  { date: "2026-08-16", name: "Día del Niño", type: "commercial", note: "Familias con niños. Promociones de meriendas y postres." },
  { date: "2026-08-17", name: "Paso a la Inmortalidad de San Martín", type: "holiday", note: "Feriado nacional." },
  { date: "2026-10-12", name: "Día del Respeto a la Diversidad Cultural", type: "holiday", note: "Fin de semana largo probable." },
  { date: "2026-12-08", name: "Inmaculada Concepción", type: "holiday", note: "Inicio de temporada navideña. Promociones de fin de año." },
  { date: "2026-12-25", name: "Navidad", type: "holiday", note: "Cierre o apertura especial. Coordinar con anticipación." },
]

/** Seasonal context note for a given month (Southern hemisphere / Patagonia). */
function seasonalContext(month: number): { season: string; note: string } {
  // month: 0-11
  if (month >= 5 && month <= 7) {
    return {
      season: "Invierno",
      note: "Temporada de invierno en Río Gallegos: alta demanda de café caliente, chocolate y meriendas. Frío extremo favorece el consumo en salón.",
    }
  }
  if (month >= 8 && month <= 10) {
    return { season: "Primavera", note: "Primavera: aumento gradual de tránsito, oportunidad para nuevas promociones de temporada." }
  }
  if (month === 11 || month <= 1) {
    return { season: "Verano", note: "Temporada estival: mayor turismo, demanda de bebidas frías y heladas. Evaluar carta fría." }
  }
  return { season: "Otoño", note: "Otoño: estabilización de demanda. Buen momento para fidelización y campañas de café de especialidad." }
}

function commercialDatesInRange(startISO: string, endISO: string): CommercialDate[] {
  return COMMERCIAL_CALENDAR.filter((c) => c.date >= startISO && c.date <= endISO).sort((a, b) =>
    a.date.localeCompare(b.date),
  )
}

// ============================================
// TASK FILTERS
// ============================================

function isActive(t: ExecutiveTask): boolean {
  return ACTIVE_STATUSES.has(t.status)
}

function isMeeting(t: ExecutiveTask): boolean {
  return /reuni|meeting|junta/i.test(`${t.title} ${t.category}`) || t.area === "hr"
}

function taskSeverity(t: ExecutiveTask, refISO: string): BriefingItem["severity"] {
  if (t.due_date && daysBetween(refISO, t.due_date) < 0) return "critical"
  if (t.priority === "critical") return "critical"
  if (t.priority === "high") return "warning"
  return "info"
}

function taskItem(t: ExecutiveTask, refISO: string): BriefingItem {
  return {
    id: t.id,
    title: t.title,
    detail: t.description || undefined,
    severity: taskSeverity(t, refISO),
    time: t.due_time || undefined,
    meta: t.assigned_to,
  }
}

// ============================================
// DAILY BRIEFING
// ============================================

export function buildDailyBriefing(input: BriefingInput, refISO = todayISO()): ExecutiveBriefing {
  const { tasks, exceptions } = input
  const active = tasks.filter(isActive)

  const dueToday = active.filter((t) => t.due_date === refISO)
  const overdue = active.filter((t) => t.due_date && daysBetween(refISO, t.due_date) < 0)
  const meetingsToday = dueToday.filter(isMeeting)
  const remindersToday = active.filter((t) => t.reminder?.enabled && t.reminder.date === refISO)
  const marketingToday = dueToday.filter((t) => t.area === "marketing")

  // Staffing alerts: exceptions that block scheduling and cover today.
  const staffingAlerts = exceptions.filter(
    (e) => BLOCKING_EXCEPTIONS.has(e.type) && dateInRange(refISO, e.start_date, e.end_date),
  )

  // Operational alerts: overdue/critical operational tasks + active payday surge.
  const opTasks = active.filter(
    (t) =>
      ["operations", "stock", "suppliers", "maintenance"].includes(t.area) &&
      (t.priority === "critical" || (t.due_date && daysBetween(refISO, t.due_date) <= 0)),
  )
  const opAlerts: BriefingItem[] = opTasks.map((t) => taskItem(t, refISO))
  if (isPublicPaydayDate(refISO)) {
    opAlerts.push({
      id: bid(),
      title: "Semana de cobro de empleados públicos",
      detail: `Día ${dayOfMonth(refISO)} del mes: mayor afluencia esperada. Reforzar caja y café.`,
      severity: "warning",
      meta: "Demanda",
    })
  }
  if (isRetireePaydayDate(refISO)) {
    opAlerts.push({
      id: bid(),
      title: "Semana de cobro de jubilados",
      detail: `Día ${dayOfMonth(refISO)} del mes: pico de clientes mayores, especialmente al mediodía.`,
      severity: "warning",
      meta: "Demanda",
    })
  }

  const sections: BriefingSection[] = [
    section("due_today", "Tareas que vencen hoy", "tasks", "Sin tareas con vencimiento hoy.", dueToday.map((t) => taskItem(t, refISO))),
    section("overdue", "Tareas vencidas", "overdue", "No hay tareas vencidas. Excelente.", overdue.map((t) => taskItem(t, refISO))),
    section(
      "meetings",
      "Próximas reuniones",
      "meeting",
      "Sin reuniones agendadas para hoy.",
      meetingsToday.map((t) => ({ ...taskItem(t, refISO), severity: "info" as const })),
    ),
    section(
      "reminders",
      "Recordatorios de hoy",
      "reminder",
      "Sin recordatorios programados.",
      remindersToday.map((t) => ({
        id: t.id,
        title: t.title,
        severity: "info" as const,
        time: t.reminder?.time || t.due_time,
        meta: (t.reminder?.channels || []).join(", "),
      })),
    ),
    section("staffing", "Alertas de personal", "staffing", "Personal completo, sin ausencias hoy.", staffingAlerts.map((e) => exceptionItem(e, input))),
    section("operational", "Alertas operativas", "alert", "Operación estable, sin alertas.", opAlerts),
    section("marketing", "Acciones de marketing de hoy", "marketing", "Sin acciones de marketing para hoy.", marketingToday.map((t) => taskItem(t, refISO))),
  ]

  const metrics: BriefingMetric[] = [
    { label: "Vencen hoy", value: String(dueToday.length), tone: dueToday.length > 0 ? "warn" : "good" },
    { label: "Vencidas", value: String(overdue.length), tone: overdue.length > 0 ? "bad" : "good" },
    { label: "Reuniones", value: String(meetingsToday.length), tone: "neutral" },
    { label: "Ausencias", value: String(staffingAlerts.length), tone: staffingAlerts.length > 0 ? "warn" : "good" },
  ]

  const { recs, priorities, risks, marketing } = buildRecommendations(input, refISO, "daily")
  const status = deriveStatus(overdue.length, opAlerts.length + staffingAlerts.length)

  return {
    period: "daily",
    generated_at: new Date().toISOString(),
    anchor_date: refISO,
    period_label: formatLongDate(refISO),
    headline: dailyHeadline(dueToday.length, overdue.length, staffingAlerts.length),
    status,
    metrics,
    sections,
    top_priorities: priorities,
    operational_risks: risks,
    marketing_opportunities: marketing,
    recommended_actions: recs,
  }
}

// ============================================
// WEEKLY BRIEFING
// ============================================

export function buildWeeklyBriefing(input: BriefingInput, anchorISO = todayISO()): ExecutiveBriefing {
  const weekStart = mondayOf(anchorISO)
  const weekEnd = addDays(weekStart, 6)
  const { tasks, exceptions, matrix, multipliers } = input
  const active = tasks.filter(isActive)
  const inWeek = (iso?: string) => !!iso && iso >= weekStart && iso <= weekEnd
  const weekTasks = active.filter((t) => inWeek(t.due_date))

  // Exceptions overlapping the week.
  const weekExceptions = exceptions.filter((e) => e.start_date <= weekEnd && e.end_date >= weekStart)
  const schedulingConcerns = weekExceptions.filter((e) => BLOCKING_EXCEPTIONS.has(e.type))

  // Holidays / commercial dates in the week.
  const commercial = commercialDatesInRange(weekStart, weekEnd)

  // Payday windows within the week.
  const publicPaydays: BriefingItem[] = []
  const retireePaydays: BriefingItem[] = []
  for (const day of WEEK_ORDER) {
    const iso = dateForDayInWeek(weekStart, day)
    if (isPublicPaydayDate(iso)) {
      publicPaydays.push({ id: bid(), title: formatLongDate(iso), detail: "Mayor afluencia general.", severity: "warning", meta: "Empleados públicos" })
    }
    if (isRetireePaydayDate(iso)) {
      retireePaydays.push({ id: bid(), title: formatLongDate(iso), detail: "Pico de clientes mayores al mediodía.", severity: "warning", meta: "Jubilados" })
    }
  }

  // Demand assessment for the week (drives marketing + staffing).
  const demand = assessWeek(weekStart, matrix, multipliers)

  // Marketing opportunities: commercial dates + demand factors + marketing tasks.
  const marketingItems: BriefingItem[] = [
    ...commercial.map((c) => ({
      id: bid(),
      title: `${c.name} (${formatDayMonth(c.date)})`,
      detail: c.note,
      severity: "info" as const,
      meta: c.type === "holiday" ? "Feriado" : c.type === "commercial" ? "Fecha comercial" : "Temporada",
    })),
    ...weekTasks.filter((t) => t.area === "marketing").map((t) => taskItem(t, weekStart)),
  ]

  const inventoryTasks = weekTasks.filter((t) => t.area === "stock")
  const supplierTasks = weekTasks.filter((t) => t.area === "suppliers")
  const deadlines = weekTasks
    .filter((t) => (t.priority === "critical" || t.priority === "high") && t.due_date)
    .sort((a, b) => (a.due_date! < b.due_date! ? -1 : 1))

  const sections: BriefingSection[] = [
    section("scheduling", "Inquietudes de programación", "staffing", "Sin conflictos de cobertura esta semana.", schedulingConcerns.map((e) => exceptionItem(e, input))),
    section("exceptions", "Excepciones activas del personal", "exception", "Sin excepciones registradas para la semana.", weekExceptions.map((e) => exceptionItem(e, input))),
    section("holidays", "Próximos feriados y fechas", "holiday", "Sin feriados ni fechas especiales esta semana.", commercial.map((c) => commercialItem(c))),
    section("public_payday", "Cobro de empleados públicos", "payday", "Sin días de cobro público esta semana.", publicPaydays),
    section("retiree_payday", "Cobro de jubilados", "retiree", "Sin días de cobro de jubilados esta semana.", retireePaydays),
    section("marketing", "Oportunidades de marketing", "marketing", "Sin oportunidades de marketing destacadas.", marketingItems),
    section("inventory", "Recordatorios de inventario", "inventory", "Sin conteos de inventario programados.", inventoryTasks.map((t) => taskItem(t, weekStart))),
    section("suppliers", "Seguimiento de proveedores", "supplier", "Sin seguimientos de proveedores pendientes.", supplierTasks.map((t) => taskItem(t, weekStart))),
    section("deadlines", "Plazos importantes del negocio", "deadline", "Sin plazos críticos esta semana.", deadlines.map((t) => ({ ...taskItem(t, weekStart), meta: t.due_date ? formatDayMonth(t.due_date) : t.assigned_to }))),
  ]

  const metrics: BriefingMetric[] = [
    { label: "Excepciones", value: String(weekExceptions.length), tone: weekExceptions.length > 0 ? "warn" : "good" },
    { label: "Demanda", value: `${demand.combined_percent >= 0 ? "+" : ""}${demand.combined_percent}%`, tone: demand.combined_percent > 0 ? "warn" : "neutral" },
    { label: "Plazos", value: String(deadlines.length), tone: deadlines.length > 0 ? "warn" : "good" },
    { label: "Horas extra", value: `${Math.round(demand.extra_person_hours)}h`, tone: demand.extra_person_hours > 0 ? "warn" : "good" },
  ]

  const { recs, priorities, risks, marketing } = buildRecommendations(input, weekStart, "weekly")
  const status = deriveStatus(
    schedulingConcerns.length,
    demand.combined_percent > 0 ? 1 : 0,
  )

  return {
    period: "weekly",
    generated_at: new Date().toISOString(),
    anchor_date: weekStart,
    period_label: `Semana del ${formatDayMonth(weekStart)} al ${formatDayMonth(weekEnd)} de ${parseISO(weekEnd).getFullYear()}`,
    headline: weeklyHeadline(weekExceptions.length, commercial.length, demand.combined_percent),
    status,
    metrics,
    sections,
    top_priorities: priorities,
    operational_risks: risks,
    marketing_opportunities: marketing,
    recommended_actions: recs,
  }
}

// ============================================
// MONTHLY BRIEFING
// ============================================

export function buildMonthlyBriefing(input: BriefingInput, anchorISO = todayISO()): ExecutiveBriefing {
  const d = parseISO(anchorISO)
  const monthStart = toISO(new Date(d.getFullYear(), d.getMonth(), 1))
  const monthEnd = toISO(new Date(d.getFullYear(), d.getMonth() + 1, 0))
  const { tasks, exceptions } = input
  const active = tasks.filter(isActive)
  const inMonth = (iso?: string) => !!iso && iso >= monthStart && iso <= monthEnd

  const commercial = commercialDatesInRange(monthStart, monthEnd)
  const season = seasonalContext(d.getMonth())

  // Sales opportunities: paydays + high-traffic commercial dates in the month.
  const salesItems: BriefingItem[] = []
  salesItems.push({
    id: bid(),
    title: "Semana de cobro público (días 30-4)",
    detail: "Picos de afluencia general al inicio/fin de mes. Reforzar dotación y caja.",
    severity: "info",
    meta: "Recurrente",
  })
  salesItems.push({
    id: bid(),
    title: "Cobro de jubilados (días 24-27)",
    detail: "Pico sostenido de clientes mayores, especialmente al mediodía.",
    severity: "info",
    meta: "Recurrente",
  })
  for (const c of commercial.filter((x) => x.type !== "holiday")) {
    salesItems.push({ id: bid(), title: c.name, detail: c.note, severity: "success", meta: formatDayMonth(c.date) })
  }

  const seasonalItems: BriefingItem[] = [
    { id: bid(), title: season.season, detail: season.note, severity: "info", meta: "Temporada" },
    ...commercial.filter((c) => c.type === "seasonal").map((c) => commercialItem(c)),
  ]

  // Marketing campaigns: commercial dates + monthly marketing tasks + suggestions.
  const monthMarketingTasks = active.filter((t) => t.area === "marketing" && inMonth(t.due_date))
  const campaignItems: BriefingItem[] = [
    ...commercial
      .filter((c) => c.type === "commercial")
      .map((c) => ({ id: bid(), title: `Campaña: ${c.name}`, detail: c.note, severity: "success" as const, meta: formatDayMonth(c.date) })),
    ...monthMarketingTasks.map((t) => taskItem(t, monthStart)),
  ]

  // Staffing trends: vacation/exception load this month.
  const monthExceptions = exceptions.filter((e) => e.start_date <= monthEnd && e.end_date >= monthStart)
  const vacations = monthExceptions.filter((e) => e.type === "vacation")
  const sick = monthExceptions.filter((e) => e.type === "sick_leave")
  const trendItems: BriefingItem[] = [
    {
      id: bid(),
      title: `${monthExceptions.length} excepción(es) de personal este mes`,
      detail: `${vacations.length} vacaciones, ${sick.length} licencias médicas. Planificar cobertura con anticipación.`,
      severity: monthExceptions.length > 3 ? "warning" : "info",
      meta: "Personal",
    },
    {
      id: bid(),
      title: "Dos ciclos de demanda por cobros",
      detail: "El mes tiene dos picos recurrentes (jubilados y público). Distribuir refuerzos en consecuencia.",
      severity: "info",
      meta: "Tendencia",
    },
  ]

  const sections: BriefingSection[] = [
    section("sales", "Oportunidades de ventas", "sales", "Sin oportunidades de ventas destacadas.", salesItems),
    section("seasonal", "Eventos estacionales", "seasonal", "Sin eventos estacionales este mes.", seasonalItems),
    section("campaigns", "Campañas de marketing", "campaign", "Sin campañas planificadas.", campaignItems),
    section("trends", "Tendencias de personal", "trend", "Sin tendencias relevantes.", trendItems),
    section("recommendations", "Recomendaciones operativas", "recommendation", "Sin recomendaciones adicionales.", buildMonthlyOpsItems(input, monthStart, monthEnd, season)),
  ]

  const metrics: BriefingMetric[] = [
    { label: "Feriados", value: String(commercial.filter((c) => c.type === "holiday").length), tone: "neutral" },
    { label: "Fechas comerciales", value: String(commercial.filter((c) => c.type === "commercial").length), tone: "good" },
    { label: "Excepciones", value: String(monthExceptions.length), tone: monthExceptions.length > 3 ? "warn" : "good" },
    { label: "Temporada", value: season.season, tone: "neutral" },
  ]

  const { recs, priorities, risks, marketing } = buildRecommendations(input, monthStart, "monthly")
  const status = deriveStatus(0, monthExceptions.length > 4 ? 1 : 0)

  return {
    period: "monthly",
    generated_at: new Date().toISOString(),
    anchor_date: monthStart,
    period_label: `${cap(MONTHS_ES[d.getMonth()])} ${d.getFullYear()}`,
    headline: `${cap(season.season)}: ${commercial.length} fecha(s) relevante(s) y dos ciclos de cobro este mes.`,
    status,
    metrics,
    sections,
    top_priorities: priorities,
    operational_risks: risks,
    marketing_opportunities: marketing,
    recommended_actions: recs,
  }
}

function buildMonthlyOpsItems(
  input: BriefingInput,
  monthStart: string,
  monthEnd: string,
  season: { season: string; note: string },
): BriefingItem[] {
  const items: BriefingItem[] = [
    {
      id: bid(),
      title: "Confirmar conteos de inventario del mes",
      detail: "Asegurar conteo semanal (domingos) y conteo mensual el último domingo.",
      severity: "info",
      meta: "Inventario",
    },
    {
      id: bid(),
      title: "Revisar dotación frente a la demanda estacional",
      detail: season.note,
      severity: "info",
      meta: "Personal",
    },
    {
      id: bid(),
      title: "Planificar promociones de las fechas comerciales",
      detail: "Definir piezas y combos con al menos dos semanas de anticipación.",
      severity: "info",
      meta: "Marketing",
    },
  ]
  return items
}

// ============================================
// DISPATCHER
// ============================================

export function buildBriefing(period: BriefingPeriod, input: BriefingInput, anchorISO = todayISO()): ExecutiveBriefing {
  if (period === "daily") return buildDailyBriefing(input, anchorISO)
  if (period === "weekly") return buildWeeklyBriefing(input, anchorISO)
  return buildMonthlyBriefing(input, anchorISO)
}

// ============================================
// ALFRED RECOMMENDATIONS (per period)
// ============================================

function buildRecommendations(
  input: BriefingInput,
  refISO: string,
  period: BriefingPeriod,
): { recs: AlfredRecommendation[]; priorities: BriefingItem[]; risks: BriefingItem[]; marketing: BriefingItem[] } {
  const { tasks, assessment, exceptions, matrix, multipliers } = input

  // ---- Top 5 priorities: from Alfred task assessment, mapped to tasks ----
  const priorities: BriefingItem[] = assessment.prioritized.slice(0, 5).map((p, i) => {
    const t = tasks.find((x) => x.id === p.task_id)
    return {
      id: p.task_id,
      title: t ? t.title : "Tarea",
      detail: p.reason,
      severity: p.score >= 80 ? "critical" : p.score >= 55 ? "warning" : "info",
      meta: `#${i + 1} · ${p.score}/100`,
    }
  })

  // ---- Operational risks ----
  const risks: BriefingItem[] = []
  for (const ins of assessment.insights.filter((x) => x.severity !== "info").slice(0, 4)) {
    risks.push({ id: ins.task_id, title: ins.message, severity: ins.severity === "critical" ? "critical" : "warning", meta: "Tareas" })
  }
  const weekStart = mondayOf(refISO)
  const weekEnd = addDays(weekStart, 6)
  const blocking = exceptions.filter((e) => BLOCKING_EXCEPTIONS.has(e.type) && e.start_date <= weekEnd && e.end_date >= weekStart)
  if (blocking.length >= 2) {
    risks.push({
      id: bid(),
      title: `${blocking.length} ausencias de personal en la semana`,
      detail: "Riesgo de brechas de cobertura. Revisar el horario y posibles refuerzos.",
      severity: "warning",
      meta: "Personal",
    })
  }
  const demand = assessWeek(weekStart, matrix, multipliers)
  if (demand.high_risk_periods.some((h) => h.severity === "high")) {
    const top = demand.high_risk_periods.find((h) => h.severity === "high")!
    risks.push({
      id: bid(),
      title: `Pico de demanda en riesgo: ${top.day_label} ${top.start}-${top.end}`,
      detail: `Requiere ${top.extra_staff} empleado(s) extra (objetivo ${top.adjusted_target}).`,
      severity: "warning",
      meta: "Demanda",
    })
  }

  // ---- Marketing opportunities ----
  const horizonEnd = period === "monthly" ? toISO(new Date(parseISO(refISO).getFullYear(), parseISO(refISO).getMonth() + 1, 0)) : weekEnd
  const commercial = commercialDatesInRange(refISO, horizonEnd)
  const marketing: BriefingItem[] = commercial.slice(0, 5).map((c) => ({
    id: bid(),
    title: c.name,
    detail: c.note,
    severity: c.type === "commercial" ? "success" : "info",
    meta: formatDayMonth(c.date),
  }))
  for (const f of demand.active_factors.filter((x) => x.kind === "promotion" || x.kind === "local_event")) {
    marketing.push({ id: bid(), title: f.label, detail: f.reason, severity: "success", meta: `+${f.percent}%` })
  }

  // ---- Recommended actions ----
  const recs: AlfredRecommendation[] = []
  if (assessment.overdue > 0) {
    recs.push({ text: `Resolver o reprogramar ${assessment.overdue} tarea(s) vencida(s) antes de iniciar el día.`, rationale: "Las tareas vencidas acumulan riesgo operativo." })
  }
  if (assessment.top_recommendation) {
    recs.push({ text: `Atender primero: "${assessment.top_recommendation.title}".`, rationale: assessment.top_recommendation.reason })
  }
  if (blocking.length >= 1) {
    recs.push({ text: "Validar la cobertura de turnos frente a las ausencias activas de la semana.", rationale: `${blocking.length} excepción(es) que bloquean la programación.` })
  }
  if (demand.combined_percent > 0) {
    recs.push({ text: `Reforzar los picos: la demanda sube ${demand.combined_percent}% esta semana (~${Math.round(demand.extra_person_hours)} h-persona).`, rationale: demand.active_factors.map((f) => f.label).join(", ") })
  }
  if (commercial.length > 0) {
    recs.push({ text: `Preparar acciones comerciales para ${commercial[0].name} (${formatDayMonth(commercial[0].date)}).`, rationale: commercial[0].note })
  }
  recs.push({ text: "Proteger el bloque administrativo de Lucas esta semana.", rationale: "Mantener tiempo de dirección fuera de la operación diaria." })

  return { recs, priorities, risks, marketing }
}

// ============================================
// SMALL BUILDERS
// ============================================

function section(key: string, title: string, icon: BriefingSection["icon"], empty: string, items: BriefingItem[]): BriefingSection {
  return { key, title, icon, empty, items }
}

function exceptionItem(e: WeeklyException, input: BriefingInput): BriefingItem {
  const who = e.employee_id ? input.employeeNames[e.employee_id] || "Empleado" : "Toda la tienda"
  const range = e.start_date === e.end_date ? formatDayMonth(e.start_date) : `${formatDayMonth(e.start_date)} - ${formatDayMonth(e.end_date)}`
  const sev: BriefingItem["severity"] =
    e.priority === "critical" ? "critical" : e.priority === "high" ? "warning" : "info"
  return {
    id: e.id,
    title: `${who}: ${EXCEPTION_TYPE_LABELS[e.type]}`,
    detail: e.notes || undefined,
    severity: sev,
    meta: range,
  }
}

function commercialItem(c: CommercialDate): BriefingItem {
  return {
    id: bid(),
    title: c.name,
    detail: c.note,
    severity: c.type === "commercial" ? "success" : "info",
    meta: formatDayMonth(c.date),
  }
}

function deriveStatus(criticalCount: number, warningCount: number): BriefingStatus {
  if (criticalCount > 0) return criticalCount >= 2 ? "critical" : "attention"
  if (warningCount > 0) return "attention"
  return "stable"
}

function dailyHeadline(dueToday: number, overdue: number, absences: number): string {
  if (overdue > 0) return `${overdue} tarea(s) vencida(s) requieren atención. ${dueToday} vencen hoy.`
  if (absences > 0) return `${absences} ausencia(s) de personal hoy. ${dueToday} tarea(s) en agenda.`
  if (dueToday > 0) return `Día estable: ${dueToday} tarea(s) en agenda, sin vencidas.`
  return "Día despejado: sin tareas vencidas ni ausencias. Operación estable."
}

function weeklyHeadline(exceptions: number, commercial: number, demandPct: number): string {
  const parts: string[] = []
  if (exceptions > 0) parts.push(`${exceptions} excepción(es) de personal`)
  if (commercial > 0) parts.push(`${commercial} fecha(s) comercial(es)`)
  if (demandPct > 0) parts.push(`demanda +${demandPct}%`)
  if (parts.length === 0) return "Semana estable sin eventos especiales ni ausencias."
  return `Esta semana: ${parts.join(", ")}.`
}
