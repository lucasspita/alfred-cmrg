import type { DayOfWeek } from "./types/employee"
import {
  type DemandMatrix,
  type DemandMultiplier,
  type DemandDayType,
  type MultiplierKind,
  timeToMinutes,
} from "./types/demand-matrix"
import type {
  ActiveFactor,
  DemandAssessment,
  BlockImpact,
  HighRiskPeriod,
} from "./types/demand-intelligence"
import { dateForDayInWeek } from "./types/weekly-exceptions"

// ============================================
// ALFRED DEMAND INTELLIGENCE ENGINE
// Pure functions: given a date/week + the configured multipliers, evaluate
// which demand factors are active, compute the combined staffing adjustment,
// and produce human-readable explanations + impact analysis.
// ============================================

const DAYS: DayOfWeek[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: "Lunes",
  tuesday: "Martes",
  wednesday: "Miércoles",
  thursday: "Jueves",
  friday: "Viernes",
  saturday: "Sábado",
  sunday: "Domingo",
}

/** Day-of-month (1-31) from an ISO date string, locale-safe. */
export function dayOfMonth(isoDate: string): number {
  const [, , d] = isoDate.split("-").map(Number)
  return d
}

/**
 * Public employee payday window: day 30 of the month through day 4 of the next.
 * Wraps around month end.
 */
export function isPublicPaydayDate(isoDate: string): boolean {
  const d = dayOfMonth(isoDate)
  return d >= 30 || d <= 4
}

/** Retiree payday window: day 24 through day 27. */
export function isRetireePaydayDate(isoDate: string): boolean {
  const d = dayOfMonth(isoDate)
  return d >= 24 && d <= 27
}

/** Auto-detected factor kinds for a given date (paydays are date-driven). */
function autoDetectedKinds(isoDate: string): Partial<Record<MultiplierKind, string>> {
  const out: Partial<Record<MultiplierKind, string>> = {}
  if (isPublicPaydayDate(isoDate)) {
    out.public_payday = `Semana de cobro de empleados públicos (día ${dayOfMonth(isoDate)} del mes).`
  }
  if (isRetireePaydayDate(isoDate)) {
    out.retiree_payday = `Semana de cobro de jubilados (día ${dayOfMonth(isoDate)} del mes).`
  }
  return out
}

const PAYDAY_KINDS: MultiplierKind[] = ["public_payday", "retiree_payday"]

/**
 * Evaluate the active demand factors for a single date.
 * Payday factors are auto-detected from the date OR forced on via the manual
 * toggle; all other factors are situational manual toggles set by Lucas.
 * Each factor is counted at most once.
 */
export function assessFactorsForDate(isoDate: string, multipliers: DemandMultiplier[]): ActiveFactor[] {
  const auto = autoDetectedKinds(isoDate)
  const factors: ActiveFactor[] = []

  for (const m of multipliers) {
    if (PAYDAY_KINDS.includes(m.kind)) {
      const autoReason = auto[m.kind]
      if (autoReason) {
        factors.push({ kind: m.kind, label: m.label, percent: m.percent, source: "auto", reason: autoReason })
      } else if (m.enabled) {
        factors.push({
          kind: m.kind,
          label: m.label,
          percent: m.percent,
          source: "manual",
          reason: "Activado manualmente por Lucas.",
        })
      }
      continue
    }
    if (m.enabled) {
      factors.push({
        kind: m.kind,
        label: m.label,
        percent: m.percent,
        source: "manual",
        reason: m.description || "Factor de demanda activo.",
      })
    }
  }

  return factors
}

/** Combined additive percentage across active factors for a date. */
export function combinedPercentForDate(isoDate: string, multipliers: DemandMultiplier[]): number {
  return assessFactorsForDate(isoDate, multipliers).reduce((acc, f) => acc + f.percent, 0)
}

/** Combined multiplicative factor for a date (never below 0.1). */
export function combinedFactorForDate(isoDate: string, multipliers: DemandMultiplier[]): number {
  return Math.max(0.1, 1 + combinedPercentForDate(isoDate, multipliers) / 100)
}

/** Map a weekday to its demand-matrix day key (engine only schedules Mon-Sun). */
function matrixDayKey(day: DayOfWeek): DemandDayType {
  return day
}

function scaleUp(value: number, factor: number): number {
  return factor > 1 ? Math.max(value, Math.round(value * factor)) : value
}

/**
 * Produce a full demand assessment for a week, combining auto-detected and
 * manual factors and computing the staffing impact against the demand matrix.
 */
export function assessWeek(
  weekStart: string,
  matrix: DemandMatrix,
  multipliers: DemandMultiplier[],
): DemandAssessment {
  // Aggregate active factors across the week (union by kind, keep strongest reason/source).
  const byKind = new Map<MultiplierKind, ActiveFactor>()
  for (const day of DAYS) {
    const iso = dateForDayInWeek(weekStart, day)
    for (const f of assessFactorsForDate(iso, multipliers)) {
      const existing = byKind.get(f.kind)
      // Prefer an auto reason over manual if both occur during the week.
      if (!existing || (existing.source === "manual" && f.source === "auto")) {
        byKind.set(f.kind, f)
      }
    }
  }
  const active_factors = Array.from(byKind.values()).sort((a, b) => b.percent - a.percent)
  const combined_percent = active_factors.reduce((acc, f) => acc + f.percent, 0)
  const combined_factor = Math.max(0.1, 1 + combined_percent / 100)

  // Per-block impact across the week using each day's own factor.
  const block_impacts: BlockImpact[] = []
  let extra_person_hours = 0
  for (const day of DAYS) {
    const iso = dateForDayInWeek(weekStart, day)
    const factor = combinedFactorForDate(iso, multipliers)
    if (factor <= 1) continue
    const blocks = matrix[matrixDayKey(day)] ?? []
    for (const b of blocks) {
      const adjusted_target = scaleUp(b.target, factor)
      const adjusted_minimum = scaleUp(b.minimum, factor)
      const extra = adjusted_target - b.target
      if (extra <= 0) continue
      const hours = (timeToMinutes(b.end) - timeToMinutes(b.start)) / 60
      extra_person_hours += extra * hours
      block_impacts.push({
        day,
        start: b.start,
        end: b.end,
        label: b.notes?.trim() || (b.is_peak ? "Pico" : `${b.start}-${b.end}`),
        is_peak: b.is_peak,
        baseline_target: b.target,
        adjusted_target,
        baseline_minimum: b.minimum,
        adjusted_minimum,
        extra_staff: extra,
      })
    }
  }

  // High-risk periods: largest staffing increases, peaks weighted first.
  const high_risk_periods: HighRiskPeriod[] = [...block_impacts]
    .sort((a, b) => Number(b.is_peak) - Number(a.is_peak) || b.extra_staff - a.extra_staff)
    .slice(0, 6)
    .map((b) => ({
      day: b.day,
      day_label: DAY_LABELS[b.day],
      start: b.start,
      end: b.end,
      label: b.label,
      adjusted_target: b.adjusted_target,
      extra_staff: b.extra_staff,
      severity: b.is_peak && b.extra_staff >= 1 ? "high" : "moderate",
    }))

  const explanations = buildExplanations(active_factors, combined_percent, high_risk_periods, extra_person_hours)
  const recommended_actions = buildRecommendedActions(active_factors, high_risk_periods)

  return {
    date: weekStart,
    active_factors,
    combined_percent,
    combined_factor,
    explanations,
    recommended_actions,
    block_impacts,
    high_risk_periods,
    extra_person_hours: Math.round(extra_person_hours * 10) / 10,
  }
}

function buildExplanations(
  factors: ActiveFactor[],
  combinedPercent: number,
  highRisk: HighRiskPeriod[],
  extraHours: number,
): string[] {
  const out: string[] = []
  if (factors.length === 0) {
    out.push("No se detectaron factores de demanda especiales para esta semana. Objetivos de personal sin cambios.")
    return out
  }

  for (const f of factors) {
    if (f.kind === "public_payday") {
      out.push(`Semana de cobro de empleados públicos detectada. Objetivos de personal aumentados ${f.percent}%.`)
    } else if (f.kind === "retiree_payday") {
      out.push(`Semana de cobro de jubilados detectada. Objetivos de personal aumentados ${f.percent}%.`)
    } else if (f.kind === "holiday") {
      out.push(
        `Feriado detectado. Se recomienda personal adicional (+${f.percent}%) durante los picos de mediodía y tarde.`,
      )
    } else if (f.kind === "long_weekend") {
      out.push(`Fin de semana largo detectado. Mayor afluencia esperada (+${f.percent}%).`)
    } else if (f.kind === "promotion") {
      out.push(`Promoción activa. Demanda incrementada ${f.percent}% — refuerza los picos.`)
    } else if (f.kind === "local_event") {
      out.push(`Evento local activo. Ajuste de demanda de +${f.percent}% aplicado.`)
    } else if (f.kind === "bad_weather") {
      const dir = f.percent >= 0 ? "incremento" : "reducción"
      out.push(`Clima severo configurado. ${dir} de demanda de ${f.percent}% aplicado.`)
    }
  }

  out.push(
    `Impacto combinado: ${combinedPercent >= 0 ? "+" : ""}${combinedPercent}% sobre los objetivos de demanda` +
      (extraHours > 0 ? `, equivalente a ~${Math.round(extraHours)} horas-persona adicionales esta semana.` : "."),
  )

  if (highRisk.length > 0) {
    const top = highRisk[0]
    out.push(
      `Período de mayor riesgo: ${top.day_label} ${top.start}-${top.end} requiere ${top.extra_staff} empleado(s) extra (objetivo ${top.adjusted_target}).`,
    )
  }
  return out
}

function buildRecommendedActions(factors: ActiveFactor[], highRisk: HighRiskPeriod[]): string[] {
  const actions: string[] = []
  if (factors.length === 0) {
    actions.push("Mantener la dotación estándar según la Matriz de Demanda.")
    return actions
  }
  const peaks = highRisk.filter((h) => h.severity === "high")
  if (peaks.length > 0) {
    actions.push(
      "Programar empleados de refuerzo (turnos partidos) en los picos de mañana y tarde para absorber la demanda adicional.",
    )
  }
  if (factors.some((f) => f.kind === "public_payday" || f.kind === "retiree_payday")) {
    actions.push("Asegurar caja reforzada durante la semana de pago: priorizar empleados con manejo de efectivo.")
  }
  if (factors.some((f) => f.kind === "holiday" || f.kind === "long_weekend")) {
    actions.push("Confirmar disponibilidad de líderes de apertura y cierre; considerar rotación de fin de semana.")
  }
  if (factors.some((f) => f.kind === "promotion" || f.kind === "local_event")) {
    actions.push("Reforzar estación de café y servicio de piso durante las horas pico del evento/promoción.")
  }
  if (factors.some((f) => f.kind === "bad_weather" && f.percent < 0)) {
    actions.push("Demanda reducida por clima: evaluar recortar dotación no esencial para controlar costo laboral.")
  }
  actions.push("Revisar las recomendaciones de Alfred tras generar el horario para validar la cobertura de picos.")
  return actions
}
