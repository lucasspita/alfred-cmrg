import type { DayOfWeek } from "./employee"

// ============================================
// DEMAND MATRIX
// Lucas-defined staffing demand targets by day type, hourly block and
// special events. The scheduling engine optimizes against these demand
// targets BEFORE optimizing employee weekly hours.
// ============================================

export type DemandDayType = DayOfWeek | "holiday"

export const DEMAND_DAY_TYPES: DemandDayType[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
  "holiday",
]

export const DEMAND_DAY_LABELS: Record<DemandDayType, string> = {
  monday: "Lunes",
  tuesday: "Martes",
  wednesday: "Miércoles",
  thursday: "Jueves",
  friday: "Viernes",
  saturday: "Sábado",
  sunday: "Domingo",
  holiday: "Feriado",
}

export interface DemandBlock {
  id: string
  start: string // "HH:MM"
  end: string // "HH:MM"
  target: number // desired headcount
  minimum: number // hard minimum headcount
  is_peak: boolean
  notes?: string
}

export type DemandMatrix = Record<DemandDayType, DemandBlock[]>

// ============================================
// DEMAND MULTIPLIERS (special modifiers)
// ============================================

export type MultiplierKind =
  | "public_payday"
  | "retiree_payday"
  | "holiday"
  | "long_weekend"
  | "promotion"
  | "local_event"
  | "bad_weather"

export interface DemandMultiplier {
  id: string
  kind: MultiplierKind
  label: string
  description: string
  // Percentage uplift applied to demand targets when enabled (e.g. 25 => +25%)
  percent: number
  // Whether the value can be tuned by Lucas (local event range, bad weather)
  adjustable: boolean
  min_percent?: number
  max_percent?: number
  enabled: boolean
}

export const MULTIPLIER_LABELS: Record<MultiplierKind, string> = {
  public_payday: "Día de pago empleados públicos",
  retiree_payday: "Día de pago jubilados",
  holiday: "Feriado",
  long_weekend: "Fin de semana largo",
  promotion: "Promoción activa",
  local_event: "Evento local",
  bad_weather: "Mal clima",
}

// ============================================
// DEFAULTS (from business rules)
// ============================================

function block(
  start: string,
  end: string,
  target: number,
  minimum: number,
  is_peak = false,
  notes?: string,
): DemandBlock {
  return { id: `${start}-${end}`, start, end, target, minimum, is_peak, notes }
}

const WEEKDAY_BLOCKS: DemandBlock[] = [
  block("08:00", "09:00", 3, 3),
  block("09:00", "13:00", 5, 4, true),
  block("13:00", "17:00", 3, 3),
  block("17:00", "19:30", 5, 4, true),
  block("19:30", "21:00", 4, 3),
  block("21:00", "22:00", 3, 3, false, "Cierre"),
]

const SATURDAY_BLOCKS: DemandBlock[] = [
  block("09:00", "10:00", 3, 3),
  block("10:00", "14:00", 5, 4, true),
  block("14:00", "17:00", 3, 3),
  block("17:00", "20:00", 5, 4, true),
  block("20:00", "22:00", 3, 3),
]

const SUNDAY_BLOCKS: DemandBlock[] = [
  block("09:00", "11:00", 3, 3),
  block("11:00", "14:00", 5, 4, true),
  block("14:00", "17:00", 3, 3),
  block("17:00", "19:30", 5, 4, true),
  block("19:30", "22:00", 3, 3),
]

const HOLIDAY_BLOCKS: DemandBlock[] = [
  block("10:00", "11:00", 3, 3),
  block("11:00", "14:00", 5, 4, true),
  block("14:00", "17:00", 3, 3),
  block("17:00", "20:00", 5, 4, true),
  block("20:00", "22:00", 3, 3),
]

export function createDefaultDemandMatrix(): DemandMatrix {
  // Deep clone so each day gets its own block instances with stable ids
  const clone = (blocks: DemandBlock[], dayKey: string): DemandBlock[] =>
    blocks.map((b) => ({ ...b, id: `${dayKey}_${b.start}-${b.end}` }))

  return {
    monday: clone(WEEKDAY_BLOCKS, "monday"),
    tuesday: clone(WEEKDAY_BLOCKS, "tuesday"),
    wednesday: clone(WEEKDAY_BLOCKS, "wednesday"),
    thursday: clone(WEEKDAY_BLOCKS, "thursday"),
    friday: clone(WEEKDAY_BLOCKS, "friday"),
    saturday: clone(SATURDAY_BLOCKS, "saturday"),
    sunday: clone(SUNDAY_BLOCKS, "sunday"),
    holiday: clone(HOLIDAY_BLOCKS, "holiday"),
  }
}

export function createDefaultMultipliers(): DemandMultiplier[] {
  return [
    {
      id: "public_payday",
      kind: "public_payday",
      label: MULTIPLIER_LABELS.public_payday,
      description: "Mayor afluencia en días de cobro de empleados públicos.",
      percent: 25,
      adjustable: false,
      enabled: false,
    },
    {
      id: "retiree_payday",
      kind: "retiree_payday",
      label: MULTIPLIER_LABELS.retiree_payday,
      description: "Mayor afluencia en días de cobro de jubilados.",
      percent: 15,
      adjustable: false,
      enabled: false,
    },
    {
      id: "holiday",
      kind: "holiday",
      label: MULTIPLIER_LABELS.holiday,
      description: "Días feriados con mayor demanda.",
      percent: 30,
      adjustable: false,
      enabled: false,
    },
    {
      id: "long_weekend",
      kind: "long_weekend",
      label: MULTIPLIER_LABELS.long_weekend,
      description: "Fines de semana largos / turísticos.",
      percent: 30,
      adjustable: false,
      enabled: false,
    },
    {
      id: "promotion",
      kind: "promotion",
      label: MULTIPLIER_LABELS.promotion,
      description: "Promoción comercial activa.",
      percent: 15,
      adjustable: false,
      enabled: false,
    },
    {
      id: "local_event",
      kind: "local_event",
      label: MULTIPLIER_LABELS.local_event,
      description: "Evento local cercano (ajustable según magnitud).",
      percent: 20,
      adjustable: true,
      min_percent: 10,
      max_percent: 40,
      enabled: false,
    },
    {
      id: "bad_weather",
      kind: "bad_weather",
      label: MULTIPLIER_LABELS.bad_weather,
      description: "Ajuste por mal clima (puede subir o bajar la demanda).",
      percent: 15,
      adjustable: true,
      min_percent: -30,
      max_percent: 30,
      enabled: false,
    },
  ]
}

// ============================================
// HELPERS
// ============================================

/** Combined demand factor from all enabled multipliers (additive percentages). */
export function combinedMultiplierFactor(multipliers: DemandMultiplier[]): number {
  const sum = multipliers.filter((m) => m.enabled).reduce((acc, m) => acc + m.percent, 0)
  return Math.max(0.1, 1 + sum / 100)
}

export function enabledMultipliers(multipliers: DemandMultiplier[]): DemandMultiplier[] {
  return multipliers.filter((m) => m.enabled)
}

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

/** Total person-hours of demand for a day's blocks (target * block duration). */
export function dayDemandHours(blocks: DemandBlock[]): number {
  return blocks.reduce((acc, b) => acc + (b.target * (timeToMinutes(b.end) - timeToMinutes(b.start))) / 60, 0)
}
