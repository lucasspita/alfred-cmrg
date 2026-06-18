import type { DayOfWeek } from "./employee"

// ============================================
// WEEKLY EXCEPTIONS - CAFÉ MARTÍNEZ
// Temporary, week-specific rules entered by Lucas before
// generating a weekly schedule. These act as HARD constraints.
// ============================================

export type WeeklyExceptionType =
  | "unavailable" // Employee unavailable (range/time window)
  | "vacation" // Vacation - fully blocks scheduling
  | "sick_leave" // Sick leave - fully blocks scheduling
  | "no_split_shifts" // Cannot do split shifts this week
  | "limited_availability" // Only available within a window
  | "extra_availability" // Can work outside usual preferences
  | "special_demand" // Event affecting staffing demand (not tied to one employee)

export type ExceptionPriority = "normal" | "high" | "critical"

export type SpecialDemandKind =
  | "holiday"
  | "long_weekend"
  | "payday"
  | "local_event"
  | "bad_weather"
  | "promotion"

export interface WeeklyException {
  id: string
  type: WeeklyExceptionType

  // Employee scope. Empty for special_demand events (store-wide).
  employee_id?: string

  // Date range (ISO yyyy-mm-dd)
  start_date: string
  end_date: string

  // Time window (HH:MM). Ignored when applies_all_day is true.
  start_time?: string
  end_time?: string
  applies_all_day: boolean

  // For special_demand events
  demand_kind?: SpecialDemandKind
  // Multiplier applied to peak staffing target (e.g. 1.2 = +20%)
  staffing_multiplier?: number

  priority: ExceptionPriority
  notes?: string

  created_at: string
}

// ============================================
// LABELS
// ============================================

export const EXCEPTION_TYPE_LABELS: Record<WeeklyExceptionType, string> = {
  unavailable: "No disponible",
  vacation: "Vacaciones",
  sick_leave: "Licencia médica",
  no_split_shifts: "Sin turnos partidos",
  limited_availability: "Disponibilidad limitada",
  extra_availability: "Disponibilidad extra",
  special_demand: "Evento de demanda especial",
}

export const EXCEPTION_TYPE_DESCRIPTIONS: Record<WeeklyExceptionType, string> = {
  unavailable: "El empleado no puede trabajar en el rango/horario indicado.",
  vacation: "Bloquea totalmente la programación durante las fechas.",
  sick_leave: "Bloquea totalmente la programación por enfermedad.",
  no_split_shifts: "Anula la elegibilidad de turnos partidos esta semana.",
  limited_availability: "Restringe la disponibilidad a una ventana horaria.",
  extra_availability: "Permite programar fuera de las preferencias habituales (respeta horas máximas diarias).",
  special_demand: "Evento que aumenta el objetivo de personal (feriado, evento local, etc.).",
}

export const PRIORITY_LABELS: Record<ExceptionPriority, string> = {
  normal: "Normal",
  high: "Alta",
  critical: "Crítica",
}

export const SPECIAL_DEMAND_LABELS: Record<SpecialDemandKind, string> = {
  holiday: "Feriado",
  long_weekend: "Fin de semana largo",
  payday: "Día de pago",
  local_event: "Evento local",
  bad_weather: "Mal clima",
  promotion: "Promoción / campaña",
}

// ============================================
// HELPERS
// ============================================

const DAY_INDEX_TO_KEY: DayOfWeek[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
]

/** Returns the ISO date (yyyy-mm-dd) for a given day-of-week within the week starting at weekStart (a Monday). */
export function dateForDayInWeek(weekStart: string, day: DayOfWeek): string {
  const monday = new Date(weekStart + "T00:00:00")
  const order: DayOfWeek[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
  const offset = order.indexOf(day)
  const d = new Date(monday)
  d.setDate(monday.getDate() + offset)
  return d.toISOString().split("T")[0]
}

export function dayKeyForDate(isoDate: string): DayOfWeek {
  const d = new Date(isoDate + "T00:00:00")
  return DAY_INDEX_TO_KEY[d.getDay()]
}

/** True if the given ISO date falls within [start_date, end_date] inclusive. */
export function dateInRange(isoDate: string, start: string, end: string): boolean {
  return isoDate >= start && isoDate <= end
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

/** True if two [start,end] time windows overlap. */
export function timeWindowsOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return timeToMinutes(aStart) < timeToMinutes(bEnd) && timeToMinutes(bStart) < timeToMinutes(aEnd)
}
