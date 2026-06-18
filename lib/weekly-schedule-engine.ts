import { Employee, DayOfWeek } from "./types/employee"
import { realEmployees, globalSchedulingRules } from "./real-employees-data"
import type { WeeklyException } from "./types/weekly-exceptions"
import { dateForDayInWeek, dateInRange, timeWindowsOverlap, EXCEPTION_TYPE_LABELS } from "./types/weekly-exceptions"
import type { DemandMatrix, DemandMultiplier } from "./types/demand-matrix"
import { createDefaultDemandMatrix } from "./types/demand-matrix"
import { combinedFactorForDate, assessWeek } from "./alfred-demand-intelligence"
import type { DemandAssessment } from "./types/demand-intelligence"

// ============================================
// WEEKLY SCHEDULE ENGINE - CAFÉ MARTÍNEZ
// Rule-based weekly schedule generation
// ============================================

export type DemandLevel = "peak" | "normal" | "low"

export interface TimeBlock {
  start: string // "HH:MM"
  end: string
}

// Peak periods per day (from business rules)
export const PEAK_PERIODS: Record<DayOfWeek, TimeBlock[]> = {
  monday: [{ start: "09:00", end: "13:00" }, { start: "17:00", end: "19:30" }],
  tuesday: [{ start: "09:00", end: "13:00" }, { start: "17:00", end: "19:30" }],
  wednesday: [{ start: "09:00", end: "13:00" }, { start: "17:00", end: "19:30" }],
  thursday: [{ start: "09:00", end: "13:00" }, { start: "17:00", end: "19:30" }],
  friday: [{ start: "09:00", end: "13:00" }, { start: "17:00", end: "19:30" }],
  saturday: [{ start: "10:00", end: "14:00" }, { start: "17:00", end: "20:00" }],
  sunday: [{ start: "11:00", end: "14:00" }, { start: "17:00", end: "19:30" }],
}

// ============================================
// TIME-BLOCK STAFFING MODEL (coverage-first)
// The PRIMARY objective of the engine. Each block has a target headcount that
// MUST be met. Peak blocks (target >= 5) have absolute priority: a schedule with
// an under-covered peak block is INVALID, even if weekly hour targets are respected.
// ============================================

export interface CoverageBlock {
  start: string
  end: string
  target: number
  minimum: number
  is_peak: boolean
  label: string
}

// Store operating hours
const STORE_HOURS = { open: "07:00", close: "22:00" }

// Preferred reinforcement windows per day (Peak Reinforcement Staff system).
// Reinforcement employees are scheduled into these windows to strengthen demand peaks.
export const REINFORCEMENT_WINDOWS: Record<DayOfWeek, TimeBlock[]> = {
  monday: [{ start: "09:00", end: "13:00" }, { start: "17:00", end: "20:00" }],
  tuesday: [{ start: "09:00", end: "13:00" }, { start: "17:00", end: "20:00" }],
  wednesday: [{ start: "09:00", end: "13:00" }, { start: "17:00", end: "20:00" }],
  thursday: [{ start: "09:00", end: "13:00" }, { start: "17:00", end: "20:00" }],
  friday: [{ start: "09:00", end: "13:00" }, { start: "17:00", end: "20:00" }],
  saturday: [{ start: "10:00", end: "14:00" }, { start: "17:00", end: "20:00" }],
  sunday: [{ start: "11:00", end: "14:00" }, { start: "17:00", end: "19:30" }],
}

// Opening / closing leader rankings (by employee id, in priority order)
const OPENING_LEADER_RANK = ["emp_eliana", "emp_natalia", "emp_laura", "emp_mauro", "emp_lucas"]
const CLOSING_LEADER_RANK = ["emp_natalia", "emp_mauro", "emp_eliana", "emp_laura", "emp_lucas"]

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

// ============================================
// OUTPUT TYPES
// ============================================

export interface ShiftAssignment {
  employee_id: string
  employee_name: string
  initials: string
  role: string
  start_time: string
  end_time: string
  hours: number
  is_opening_leader: boolean
  is_closing_leader: boolean
  station: "cash_register" | "coffee_station" | "floor_service" | "supervision"
  reasons: string[]
}

export interface BlockCoverage {
  start: string
  end: string
  label: string
  target: number
  minimum: number
  actual: number
  is_peak: boolean
  met: boolean // actual >= target
  below_minimum: boolean // actual < minimum (hard violation)
}

export interface DaySchedule {
  day: DayOfWeek
  day_label: string
  assignments: ShiftAssignment[]
  coverage: {
    peak_target: number
    peak_actual: number
    has_cashier: boolean
    has_coffee_station: boolean
    has_floor_service: boolean
    has_opening_leader: boolean
    has_closing_leader: boolean
    blocks: BlockCoverage[]
    blocks_met: number
    blocks_total: number
  }
  is_stock_count_day: boolean
}

export interface ConstraintViolation {
  severity: "critical" | "warning"
  day: DayOfWeek | "week"
  message: string
}

export interface Recommendation {
  type: "coverage" | "fatigue" | "fairness" | "skill" | "general"
  message: string
}

export interface WeeklySchedule {
  week_start: string
  days: DaySchedule[]
  scores: {
    coverage: number
    fatigue: number
    fairness: number
    overall: number
  }
  violations: ConstraintViolation[]
  recommendations: Recommendation[]
  employee_hours: { employee_id: string; name: string; hours: number; ideal: number; min: number; max: number }[]
  /** Alfred's demand intelligence assessment for the week (active factors + explanations). */
  demand_intelligence: DemandAssessment
}

// ============================================
// HELPERS
// ============================================

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

function minutesToTime(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`
}

function getHours(start: string, end: string): number {
  return (timeToMinutes(end) - timeToMinutes(start)) / 60
}

function fullName(emp: Employee): string {
  return `${emp.personal.first_name} ${emp.personal.last_name}`
}

function roleLabel(emp: Employee): string {
  const map: Record<string, string> = {
    head_barista: "Barista Principal",
    barista: emp.employment.secondary_role === "moza" || emp.employment.secondary_role === "mozo" ? "Mozo/a" : "Barista",
    cashier: "Cajero/a",
    shift_supervisor: "Supervisor/a",
    store_manager: "Encargado/a",
    director: "Director",
    trainee: "Aprendiz",
  }
  return map[emp.employment.role] || emp.employment.role
}

function isAvailable(emp: Employee, day: DayOfWeek): boolean {
  return emp.preferences.weekly[day]?.available ?? false
}

function canOpen(emp: Employee): boolean {
  return emp.operational.can_open
}

function canClose(emp: Employee): boolean {
  return emp.operational.can_close
}

function canCash(emp: Employee): boolean {
  return emp.operational.can_manage_cash
}

function coffeeCapable(emp: Employee): boolean {
  return emp.operational.coffee_station_level === "primary" || emp.operational.coffee_station_level === "support"
}

function floorCapable(emp: Employee): boolean {
  return emp.operational.floor_service_level !== "none"
}

// ============================================
// ENGINE
// ============================================

export interface EngineOptions {
  lucasWorksWeekend?: boolean
  exceptions?: WeeklyException[]
  demandMatrix?: DemandMatrix
  demandMultipliers?: DemandMultiplier[]
}

export class WeeklyScheduleEngine {
  private employees: Employee[]
  private weeklyHours: Map<string, number> = new Map()
  private consecutiveDays: Map<string, number> = new Map()
  private splitShiftsUsed: Map<string, number> = new Map()
  private lucasWorksWeekend: boolean
  private exceptions: WeeklyException[]
  private demandMatrix: DemandMatrix
  private demandMultipliers: DemandMultiplier[]
  private weekStart = ""

  constructor(
    employees: Employee[],
    options?: EngineOptions,
  ) {
    this.employees = employees.filter((e) => e.employment.status === "active")
    this.lucasWorksWeekend = options?.lucasWorksWeekend ?? false
    this.exceptions = options?.exceptions ?? []
    this.demandMatrix = options?.demandMatrix ?? createDefaultDemandMatrix()
    this.demandMultipliers = options?.demandMultipliers ?? []
    this.employees.forEach((e) => {
      this.weeklyHours.set(e.id, 0)
      this.consecutiveDays.set(e.id, 0)
      this.splitShiftsUsed.set(e.id, 0)
    })
  }

  // ============================================
  // TIME-BLOCK COVERAGE HELPERS
  // ============================================

  /**
   * The staffing/coverage blocks for a day, sourced from the DEMAND MATRIX.
   * Targets & minimums are scaled by the combined demand factor (global multipliers
   * such as paydays/promotions + per-day special-demand events). This is the engine's
   * PRIMARY objective and takes precedence over weekly hour balancing.
   */
  private blocksForDay(day: DayOfWeek): CoverageBlock[] {
    const source = this.demandMatrix[day] ?? []
    const factor = this.demandFactorForDay(day)
    return source.map((b) => ({
      start: b.start,
      end: b.end,
      label: b.notes?.trim() || (b.is_peak ? "Pico" : `${b.start}-${b.end}`),
      is_peak: b.is_peak,
      // Scale up only; never below the configured base figures
      target: factor > 1 ? Math.max(b.target, Math.round(b.target * factor)) : b.target,
      minimum: factor > 1 ? Math.max(b.minimum, Math.round(b.minimum * factor)) : b.minimum,
    }))
  }

  /** Counts how many assignments are present at the midpoint of a block. */
  private coverageAt(assignments: ShiftAssignment[], block: CoverageBlock): number {
    const mid = (timeToMinutes(block.start) + timeToMinutes(block.end)) / 2
    return assignments.filter(
      (a) => timeToMinutes(a.start_time) <= mid && timeToMinutes(a.end_time) >= mid,
    ).length
  }

  /** Returns the block (with shortfall) that is most under target, or null if all met. */
  private mostUnderCoveredBlock(
    assignments: ShiftAssignment[],
    blocks: CoverageBlock[],
  ): { block: CoverageBlock; shortfall: number } | null {
    let worst: { block: CoverageBlock; shortfall: number } | null = null
    for (const block of blocks) {
      const shortfall = block.target - this.coverageAt(assignments, block)
      if (shortfall <= 0) continue
      // Prioritize peak blocks, then larger shortfalls
      if (
        !worst ||
        (block.is_peak && !worst.block.is_peak) ||
        (block.is_peak === worst.block.is_peak && shortfall > worst.shortfall)
      ) {
        worst = { block, shortfall }
      }
    }
    return worst
  }

  // ============================================
  // WEEKLY EXCEPTION HELPERS (hard constraints)
  // ============================================

  /** All employee-scoped exceptions of a given type that apply to a given day. */
  private exceptionsForDay(empId: string, day: DayOfWeek, types?: WeeklyException["type"][]): WeeklyException[] {
    const isoDate = dateForDayInWeek(this.weekStart, day)
    return this.exceptions.filter((ex) => {
      if (ex.employee_id !== empId) return false
      if (types && !types.includes(ex.type)) return false
      return dateInRange(isoDate, ex.start_date, ex.end_date)
    })
  }

  /** Special-demand (store-wide) events active on a given day. */
  private demandEventsForDay(day: DayOfWeek): WeeklyException[] {
    const isoDate = dateForDayInWeek(this.weekStart, day)
    return this.exceptions.filter(
      (ex) => ex.type === "special_demand" && dateInRange(isoDate, ex.start_date, ex.end_date),
    )
  }

  /** Combined peak-target multiplier from any special-demand events that day. */
  private demandMultiplierForDay(day: DayOfWeek): number {
    const events = this.demandEventsForDay(day)
    return events.reduce((m, ev) => Math.max(m, ev.staffing_multiplier ?? 1.2), 1)
  }

  /**
   * Combined demand factor for a day. Alfred's Demand Intelligence auto-detects
   * date-driven factors (public/retiree paydays) and combines them additively with
   * the manual situational factors (holiday, long weekend, promotion, local event,
   * weather). The result is taken as the larger of that intelligence factor and any
   * per-day special-demand event multiplier.
   */
  private demandFactorForDay(day: DayOfWeek): number {
    const isoDate = dateForDayInWeek(this.weekStart, day)
    const intelligence = combinedFactorForDate(isoDate, this.demandMultipliers)
    const event = this.demandMultiplierForDay(day)
    return Math.max(intelligence, event)
  }

  /** True if an employee is fully blocked (vacation / sick / all-day unavailable) that day. */
  private isBlockedByException(empId: string, day: DayOfWeek): boolean {
    const blocking = this.exceptionsForDay(empId, day, ["vacation", "sick_leave", "unavailable"])
    return blocking.some((ex) => {
      if (ex.type === "vacation" || ex.type === "sick_leave") return true
      // unavailable: only blocks the whole day if applies_all_day
      return ex.applies_all_day
    })
  }

  /** True if employee cannot do split shifts this week. */
  private hasNoSplitShifts(empId: string, day: DayOfWeek): boolean {
    return this.exceptionsForDay(empId, day, ["no_split_shifts"]).length > 0
  }

  /**
   * The allowed availability window for an employee on a day, taking limited/extra
   * availability and partial unavailability into account. Returns null if fully blocked.
   */
  private allowedWindow(empId: string, day: DayOfWeek): { start: string; end: string } | null {
    if (this.isBlockedByException(empId, day)) return null
    let start = STORE_HOURS.open
    let end = STORE_HOURS.close

    // Limited availability narrows the window
    const limited = this.exceptionsForDay(empId, day, ["limited_availability"])
    for (const ex of limited) {
      if (ex.applies_all_day) continue
      if (ex.start_time && timeToMinutes(ex.start_time) > timeToMinutes(start)) start = ex.start_time
      if (ex.end_time && timeToMinutes(ex.end_time) < timeToMinutes(end)) end = ex.end_time
    }

    // Partial unavailability (not all-day) carves out the unavailable window from the edges
    const partial = this.exceptionsForDay(empId, day, ["unavailable"]).filter((ex) => !ex.applies_all_day)
    for (const ex of partial) {
      if (!ex.start_time || !ex.end_time) continue
      // If unavailable from a time onward, cap the end. If unavailable until a time, push the start.
      if (timeToMinutes(ex.end_time) >= timeToMinutes(end)) {
        end = ex.start_time < end ? ex.start_time : end
      } else if (timeToMinutes(ex.start_time) <= timeToMinutes(start)) {
        start = ex.end_time > start ? ex.end_time : start
      } else {
        // Mid-day gap: keep the larger surrounding block (favor the morning side here)
        end = ex.start_time
      }
    }

    if (timeToMinutes(start) >= timeToMinutes(end)) return null
    return { start, end }
  }

  /** True if any vacation/sick/unavailable exception affects the given day (used for richer violation messages). */
  private hasBlockingExceptionsAffecting(day: DayOfWeek): boolean {
    const isoDate = dateForDayInWeek(this.weekStart, day)
    return this.exceptions.some(
      (ex) =>
        (ex.type === "vacation" || ex.type === "sick_leave" || ex.type === "unavailable") &&
        dateInRange(isoDate, ex.start_date, ex.end_date),
    )
  }

  /** Build a human-readable reason string if the employee was scheduled under an exception. */
  private exceptionReasonFor(empId: string, day: DayOfWeek): string | null {
    const relevant = this.exceptionsForDay(empId, day, [
      "limited_availability",
      "extra_availability",
      "no_split_shifts",
    ])
    if (relevant.length === 0) return null
    const ex = relevant[0]
    if (ex.type === "extra_availability") return "Programado/a por disponibilidad extra esta semana"
    if (ex.type === "limited_availability") return "Horario ajustado por disponibilidad limitada esta semana"
    if (ex.type === "no_split_shifts") return "Turno continuo (sin turnos partidos esta semana)"
    return `Ajustado por excepción: ${EXCEPTION_TYPE_LABELS[ex.type]}`
  }

  generate(weekStart: string): WeeklySchedule {
    this.weekStart = weekStart
    const days: DaySchedule[] = []
    const violations: ConstraintViolation[] = []

    DAYS.forEach((day, idx) => {
      const daySchedule = this.scheduleDay(day, weekStart, idx, violations)
      days.push(daySchedule)
    })

    const employee_hours = this.employees.map((e) => ({
      employee_id: e.id,
      name: fullName(e),
      hours: Math.round(this.weeklyHours.get(e.id) || 0),
      ideal: e.preferences.preferred_weekly_hours.ideal,
      min: e.preferences.preferred_weekly_hours.min,
      max: e.preferences.preferred_weekly_hours.max,
    }))

    // Validate weekly hour minimums
    employee_hours.forEach((eh) => {
      if (eh.hours < eh.min) {
        violations.push({
          severity: "warning",
          day: "week",
          message: `${eh.name} tiene ${eh.hours}h, por debajo del mínimo de ${eh.min}h`,
        })
      } else if (eh.hours > eh.max) {
        violations.push({
          severity: "critical",
          day: "week",
          message: `${eh.name} tiene ${eh.hours}h, supera el máximo de ${eh.max}h`,
        })
      }
    })

    const scores = this.calculateScores(days, employee_hours)
    const recommendations = this.buildRecommendations(days, employee_hours, scores)
    this.addExceptionRecommendations(days, recommendations)

    const demand_intelligence = assessWeek(weekStart, this.demandMatrix, this.demandMultipliers)

    return {
      week_start: weekStart,
      days,
      scores,
      violations,
      recommendations,
      employee_hours,
      demand_intelligence,
    }
  }

  private scheduleDay(
    day: DayOfWeek,
    weekStart: string,
    dayIndex: number,
    violations: ConstraintViolation[]
  ): DaySchedule {
    const assignments: ShiftAssignment[] = []
    const assignedToday = new Set<string>()

    const isWeekend = day === "saturday" || day === "sunday"
    const isSunday = day === "sunday"
    const blocks = this.blocksForDay(day)

    // Schedulable = passes HARD constraints only. Weekly hour targets are NOT a hard
    // limit here: coverage is the primary objective and outranks hour balancing.
    const isSchedulable = (emp: Employee): boolean => {
      if (this.isBlockedByException(emp.id, day)) return false
      const hasExtra = this.exceptionsForDay(emp.id, day, ["extra_availability"]).length > 0
      if (!isAvailable(emp, day) && !hasExtra) return false
      if (this.allowedWindow(emp.id, day) === null) return false
      if (emp.id === "emp_lucas" && isWeekend && !this.lucasWorksWeekend && !hasExtra) return false
      if (emp.id === "emp_mauro" && isWeekend && this.lucasWorksWeekend && !hasExtra) return false
      // Fatigue control (priority 4): mandatory rest after max consecutive working days
      const maxConsec = emp.preferences.max_consecutive_days || 6
      if ((this.consecutiveDays.get(emp.id) || 0) >= maxConsec) return false
      return true
    }
    const available = this.employees.filter(isSchedulable)

    const canOpenAtStore = (emp: Employee) => {
      const w = this.allowedWindow(emp.id, day)
      return !!w && timeToMinutes(w.start) <= timeToMinutes(STORE_HOURS.open)
    }
    const canCloseAtStore = (emp: Employee) => {
      const w = this.allowedWindow(emp.id, day)
      return !!w && timeToMinutes(w.end) >= timeToMinutes(STORE_HOURS.close)
    }

    // 1. OPENING LEADER (opening/closing compliance, priority 3) - 07:00 start
    const openingLeader = this.pickLeader(available.filter(canOpenAtStore), assignedToday, OPENING_LEADER_RANK, canOpen)
    if (openingLeader) {
      const openEnd = this.shiftEndFor(openingLeader, STORE_HOURS.open, day)
      assignments.push(
        this.createAssignment(openingLeader, STORE_HOURS.open, openEnd, {
          isOpeningLeader: true,
          station: canCash(openingLeader) ? "cash_register" : coffeeCapable(openingLeader) ? "coffee_station" : "floor_service",
          reasons: [
            `Líder de apertura (ranking #${OPENING_LEADER_RANK.indexOf(openingLeader.id) + 1})`,
            "Habilitado/a para procedimientos de apertura",
          ],
        }),
      )
      assignedToday.add(openingLeader.id)
      this.addHours(openingLeader, STORE_HOURS.open, openEnd)
    } else {
      violations.push({
        severity: "critical",
        day,
        message: `${DAY_LABELS[day]}: No hay líder de apertura disponible${
          this.hasBlockingExceptionsAffecting(day) ? " (afectado por excepciones de la semana)" : ""
        }`,
      })
    }

    // 2. CLOSING LEADER (opening/closing compliance, priority 3) - covers until 22:00
    this.assignClosingLeader(day, available, assignedToday, assignments, violations, canCloseAtStore)

    // 3. PEAK REINFORCEMENTS - Mariana/Gonzalo/Josué (then Dante) strengthen peaks via split shifts
    this.assignReinforcements(day, available, assignedToday, assignments, blocks)

    // 4. COVERAGE-FIRST FILL - satisfy every time-block target (primary objective)
    this.fillBlocks(day, available, assignedToday, assignments, blocks)

    // 5. Closing coffee-station capability until 22:00 (operational role coverage, priority 2)
    const closingStaff = assignments.filter((a) => timeToMinutes(a.end_time) >= timeToMinutes("21:00"))
    const closingHasCoffee = closingStaff.some((a) => {
      const emp = this.employees.find((e) => e.id === a.employee_id)
      return emp && coffeeCapable(emp)
    })
    if (!closingHasCoffee) {
      const coffeeCloser = available.find((e) => !assignedToday.has(e.id) && coffeeCapable(e) && canCloseAtStore(e))
      if (coffeeCloser) {
        assignments.push(
          this.createAssignment(coffeeCloser, "15:00", "22:00", {
            station: "coffee_station",
            reasons: ["Requerido/a en cierre por capacidad de estación de café"],
          }),
        )
        assignedToday.add(coffeeCloser.id)
        this.addHours(coffeeCloser, "15:00", "22:00")
      } else {
        violations.push({
          severity: "warning",
          day,
          message: `${DAY_LABELS[day]}: Cierre sin empleado capaz en estación de café`,
        })
      }
    }

    // Update consecutive days tracking
    assignments.forEach((a) => {
      this.consecutiveDays.set(a.employee_id, (this.consecutiveDays.get(a.employee_id) || 0) + 1)
    })
    this.employees.forEach((e) => {
      if (!assignedToday.has(e.id)) this.consecutiveDays.set(e.id, 0)
    })

    // ---- Coverage analysis (demand-matrix model) ----
    const blockCoverage: BlockCoverage[] = blocks.map((b) => {
      const actual = this.coverageAt(assignments, b)
      return {
        start: b.start,
        end: b.end,
        label: b.label,
        target: b.target,
        minimum: b.minimum,
        actual,
        is_peak: b.is_peak,
        met: actual >= b.target,
        below_minimum: actual < b.minimum,
      }
    })
    const peakBlocks = blockCoverage.filter((b) => b.is_peak)
    const coverage = {
      // Representative peak figures for headline display: bottleneck peak vs its target
      peak_target: peakBlocks.length ? Math.max(...peakBlocks.map((b) => b.target)) : 5,
      peak_actual: peakBlocks.length ? Math.min(...peakBlocks.map((b) => b.actual)) : 0,
      has_cashier: assignments.some((a) => {
        const emp = this.employees.find((e) => e.id === a.employee_id)
        return emp && canCash(emp)
      }),
      has_coffee_station: assignments.some((a) => {
        const emp = this.employees.find((e) => e.id === a.employee_id)
        return emp && coffeeCapable(emp)
      }),
      has_floor_service: assignments.some((a) => {
        const emp = this.employees.find((e) => e.id === a.employee_id)
        return emp && floorCapable(emp)
      }),
      has_opening_leader: assignments.some((a) => a.is_opening_leader),
      has_closing_leader: assignments.some((a) => a.is_closing_leader),
      blocks: blockCoverage,
      blocks_met: blockCoverage.filter((b) => b.met).length,
      blocks_total: blockCoverage.length,
    }

    // Mandatory operational-role coverage validations (priority 2)
    if (!coverage.has_cashier) {
      violations.push({ severity: "critical", day, message: `${DAY_LABELS[day]}: Sin cajero/a asignado/a` })
    }
    if (!coverage.has_coffee_station) {
      violations.push({ severity: "critical", day, message: `${DAY_LABELS[day]}: Sin empleado capaz en estación de café` })
    }
    if (!coverage.has_floor_service) {
      violations.push({ severity: "warning", day, message: `${DAY_LABELS[day]}: Sin servicio de piso` })
    }

    // Demand-matrix coverage validations (PRIMARY objective, above hour balancing).
    // Below the block MINIMUM -> INVALID (critical). Below target but >= minimum -> warning.
    blockCoverage.forEach((bc) => {
      if (bc.met) return
      if (bc.below_minimum) {
        violations.push({
          severity: "critical",
          day,
          message: `${DAY_LABELS[day]}: INVÁLIDO — ${bc.is_peak ? "pico " : ""}${bc.label} (${bc.start}-${bc.end}) con ${bc.actual} empleados, por debajo del mínimo de ${bc.minimum}. La demanda mínima es obligatoria.`,
        })
      } else {
        violations.push({
          severity: "warning",
          day,
          message: `${DAY_LABELS[day]}: ${bc.label} (${bc.start}-${bc.end}) con ${bc.actual}/${bc.target} empleados, por debajo del objetivo de demanda.`,
        })
      }
    })

    // SUBOPTIMAL check: peak under-covered while Peak Reinforcement Staff were available.
    // Alfred flags this and names the reinforcement employees that should be reassigned.
    const underPeaks = blockCoverage.filter((b) => b.is_peak && !b.met)
    if (underPeaks.length > 0) {
      const idleReinforcers = available.filter(
        (e) => e.operational.peak_reinforcement && !assignedToday.has(e.id) && this.allowedWindow(e.id, day) !== null,
      )
      if (idleReinforcers.length > 0) {
        const names = idleReinforcers
          .map((e) => `${fullName(e)} (${e.operational.peak_reinforcement!.tier === "primary" ? "primario" : "secundario"})`)
          .join(", ")
        const peakLabels = underPeaks.map((b) => `${b.label} (${b.start}-${b.end})`).join(" y ")
        violations.push({
          severity: "warning",
          day,
          message: `${DAY_LABELS[day]}: SUBÓPTIMO — pico ${peakLabels} sin cubrir mientras personal de refuerzo está disponible. Reasignar a: ${names} a ventanas de refuerzo.`,
        })
      }
    }

    // Sort assignments by start time
    assignments.sort((a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time))

    return {
      day,
      day_label: DAY_LABELS[day],
      assignments,
      coverage,
      is_stock_count_day: isSunday,
    }
  }

  // ============================================
  // COVERAGE-FIRST BUILDING BLOCKS
  // ============================================

  /** Assigns a closing leader who covers until 22:00 (never a morning opener). */
  private assignClosingLeader(
    day: DayOfWeek,
    available: Employee[],
    assignedToday: Set<string>,
    assignments: ShiftAssignment[],
    violations: ConstraintViolation[],
    canCloseAtStore: (e: Employee) => boolean,
  ) {
    const hasCloser = assignments.some(
      (a) => canCloseById(this.employees, a.employee_id) && timeToMinutes(a.end_time) >= timeToMinutes("22:00"),
    )
    if (hasCloser) return

    const morningWorkers = new Set(
      assignments.filter((a) => timeToMinutes(a.start_time) < timeToMinutes("13:00")).map((a) => a.employee_id),
    )
    const closingLeader = this.pickLeader(
      available.filter((e) => canClose(e) && canCloseAtStore(e) && !morningWorkers.has(e.id)),
      morningWorkers,
      CLOSING_LEADER_RANK,
      canClose,
    )
    if (closingLeader) {
      const existing = assignments.find(
        (a) => a.employee_id === closingLeader.id && timeToMinutes(a.start_time) >= timeToMinutes("13:00"),
      )
      if (existing) {
        const oldHours = existing.hours
        existing.end_time = "22:00"
        existing.hours = getHours(existing.start_time, existing.end_time)
        existing.is_closing_leader = true
        existing.reasons.push(`Líder de cierre (ranking #${CLOSING_LEADER_RANK.indexOf(closingLeader.id) + 1})`)
        this.addHoursDelta(closingLeader, existing.hours - oldHours)
      } else {
        const start = "15:00"
        assignments.push(
          this.createAssignment(closingLeader, start, "22:00", {
            isClosingLeader: true,
            station: canCash(closingLeader) ? "cash_register" : "supervision",
            reasons: [
              `Líder de cierre (ranking #${CLOSING_LEADER_RANK.indexOf(closingLeader.id) + 1})`,
              "Habilitado/a para cierre contable",
            ],
          }),
        )
        assignedToday.add(closingLeader.id)
        this.addHours(closingLeader, start, "22:00")
      }
    } else {
      violations.push({
        severity: "critical",
        day,
        message: `${DAY_LABELS[day]}: No hay líder de cierre disponible${
          this.hasBlockingExceptionsAffecting(day) ? " (afectado por excepciones de la semana)" : ""
        }`,
      })
    }
  }

  /** Peak Reinforcement Staff present and schedulable today, primary tier first. */
  private reinforcementStaff(available: Employee[]): Employee[] {
    return available
      .filter((e) => e.operational.peak_reinforcement)
      .sort((a, b) => {
        const ta = a.operational.peak_reinforcement!.tier === "primary" ? 0 : 1
        const tb = b.operational.peak_reinforcement!.tier === "primary" ? 0 : 1
        if (ta !== tb) return ta - tb
        // Within a tier, prefer those further from their split-shift target (keeps splits balanced)
        return this.splitDeficit(b) - this.splitDeficit(a)
      })
  }

  private splitDeficit(emp: Employee): number {
    const pr = emp.operational.peak_reinforcement
    if (!pr) return 0
    return pr.target_split_shifts_per_week - (this.splitShiftsUsed.get(emp.id) || 0)
  }

  /**
   * Peak reinforcement (priority 2): Peak Reinforcement Staff are scheduled PRIMARILY to
   * strengthen demand peaks, using their preferred reinforcement windows. For "split"
   * preferred-mode employees a split shift covering both the morning and evening peaks is
   * the PREFERRED strategy (never treated as a penalty). Primary tier is placed before
   * secondary tier.
   */
  private assignReinforcements(
    day: DayOfWeek,
    available: Employee[],
    assignedToday: Set<string>,
    assignments: ShiftAssignment[],
    blocks: CoverageBlock[],
  ) {
    const peakBlocks = blocks.filter((b) => b.is_peak)
    if (peakBlocks.length === 0) return
    const morning = peakBlocks.find((b) => timeToMinutes(b.start) < 13 * 60)
    const evening = peakBlocks.find((b) => timeToMinutes(b.start) >= 13 * 60)
    const windows = REINFORCEMENT_WINDOWS[day]
    const mWin = windows[0]
    const eWin = windows[1]

    for (const emp of this.reinforcementStaff(available)) {
      if (assignedToday.has(emp.id)) continue
      // Reinforce while any peak is still under its target.
      if (!peakBlocks.some((b) => this.coverageAt(assignments, b) < b.target)) break

      const w = this.allowedWindow(emp.id, day)
      if (!w) continue
      const pr = emp.operational.peak_reinforcement!
      const splitUsed = this.splitShiftsUsed.get(emp.id) || 0
      const splitAllowed = emp.operational.split_shifts_allowed && splitUsed < pr.max_split_shifts_per_week
      const prefersSplit = pr.preferred_mode === "split"

      const morningNeeded = !!morning && this.coverageAt(assignments, morning) < morning.target
      const eveningNeeded = !!evening && this.coverageAt(assignments, evening) < evening.target

      // Can this employee cover BOTH reinforcement windows (within availability)?
      const canSplit =
        splitAllowed &&
        !!mWin &&
        !!eWin &&
        timeToMinutes(w.start) <= timeToMinutes(mWin.start) &&
        timeToMinutes(w.end) >= timeToMinutes(eWin.end)

      // Split shifts are PREFERRED for split-mode staff. Use a split whenever both peaks
      // can use the help, or a split-preferred employee can cover both windows.
      if (canSplit && (morningNeeded || eveningNeeded) && (prefersSplit || (morningNeeded && eveningNeeded))) {
        const mStart = minutesToTime(Math.max(timeToMinutes(mWin.start), timeToMinutes(w.start)))
        const mEnd = mWin.end
        const eStart = eWin.start
        const eEnd = minutesToTime(Math.min(timeToMinutes(eWin.end), timeToMinutes(w.end)))

        const station1 = this.assignStation(emp, assignments)
        assignments.push(
          this.createAssignment(emp, mStart, mEnd, {
            station: station1,
            reasons: ["Refuerzo de pico (turno partido) - mañana", `Ventana de refuerzo ${mStart}-${mEnd}`],
          }),
        )
        this.addHours(emp, mStart, mEnd)
        const station2 = this.assignStation(emp, assignments)
        assignments.push(
          this.createAssignment(emp, eStart, eEnd, {
            station: station2,
            reasons: ["Refuerzo de pico (turno partido) - tarde", `Ventana de refuerzo ${eStart}-${eEnd}`],
          }),
        )
        this.addHours(emp, eStart, eEnd)
        assignedToday.add(emp.id)
        this.splitShiftsUsed.set(emp.id, splitUsed + 1)
      } else {
        // Single reinforcement shift on whichever peak still needs coverage.
        const targetPeak = morningNeeded ? morning : eveningNeeded ? evening : null
        const win = morningNeeded ? mWin : eWin
        if (!targetPeak) continue
        const { start, end } = this.buildShiftForBlock(emp, day, targetPeak)
        const mid = (timeToMinutes(targetPeak.start) + timeToMinutes(targetPeak.end)) / 2
        if (timeToMinutes(start) > mid || timeToMinutes(end) < mid) continue
        const station = this.assignStation(emp, assignments)
        assignments.push(
          this.createAssignment(emp, start, end, {
            station,
            reasons: [
              "Refuerzo de pico",
              `Ventana de refuerzo ${win?.start ?? targetPeak.start}-${win?.end ?? targetPeak.end}`,
            ],
          }),
        )
        this.addHours(emp, start, end)
        assignedToday.add(emp.id)
      }
    }
  }

  /** Greedily fills every time block to its target, prioritizing peaks. */
  private fillBlocks(
    day: DayOfWeek,
    available: Employee[],
    assignedToday: Set<string>,
    assignments: ShiftAssignment[],
    blocks: CoverageBlock[],
  ) {
    const skip = new Set<string>()
    let guard = 0
    while (guard++ < 60) {
      const need = this.mostUnderCoveredBlock(assignments, blocks)
      if (!need) break

      const candidate = available
        .filter((e) => !assignedToday.has(e.id) && !skip.has(e.id) && this.canCoverBlock(e, day, need.block))
        .sort((a, b) => this.coverageFitScore(b, day, need.block) - this.coverageFitScore(a, day, need.block))[0]

      if (!candidate) break // No one left who can cover this block -> will be flagged

      const { start, end } = this.buildShiftForBlock(candidate, day, need.block)
      const mid = (timeToMinutes(need.block.start) + timeToMinutes(need.block.end)) / 2
      // Reject shifts too short to be useful or that miss the block midpoint
      if (timeToMinutes(end) - timeToMinutes(start) < 120 || timeToMinutes(start) > mid || timeToMinutes(end) < mid) {
        skip.add(candidate.id)
        continue
      }
      const station = this.assignStation(candidate, assignments)
      const reasons = this.buildAssignReasons(candidate, day, station)
      reasons.unshift(`Cobertura de ${need.block.label} (${need.block.start}-${need.block.end})`)
      const exReason = this.exceptionReasonFor(candidate.id, day)
      if (exReason) reasons.push(exReason)
      assignments.push(this.createAssignment(candidate, start, end, { station, reasons }))
      assignedToday.add(candidate.id)
      this.addHours(candidate, start, end)
    }
  }

  /** Can the employee be present at the given block (window allows covering its midpoint)? */
  private canCoverBlock(emp: Employee, day: DayOfWeek, block: CoverageBlock): boolean {
    const w = this.allowedWindow(emp.id, day)
    if (!w) return false
    const mid = (timeToMinutes(block.start) + timeToMinutes(block.end)) / 2
    return timeToMinutes(w.start) <= mid && timeToMinutes(w.end) >= mid
  }

  /** Builds a sensible shift around a needy block, clamped to the employee's window and daily max. */
  private buildShiftForBlock(emp: Employee, day: DayOfWeek, block: CoverageBlock): { start: string; end: string } {
    const w = this.allowedWindow(emp.id, day) || { start: STORE_HOURS.open, end: STORE_HOURS.close }
    const pref = emp.preferences.weekly[day]
    const dailyMax = pref?.max_hours ?? emp.restrictions.max_hours_per_day ?? 8
    const closeMin = timeToMinutes(STORE_HOURS.close)

    let startMin = Math.max(timeToMinutes(block.start), timeToMinutes(w.start))
    let endMin = Math.min(startMin + dailyMax * 60, timeToMinutes(w.end), closeMin)

    // Evening/closing blocks: prefer to end at store close when the window allows it
    if (timeToMinutes(block.end) >= timeToMinutes("19:30") && timeToMinutes(w.end) >= closeMin) {
      endMin = closeMin
      startMin = Math.max(timeToMinutes(block.start), timeToMinutes(w.start), endMin - dailyMax * 60)
    }
    return { start: minutesToTime(startMin), end: minutesToTime(endMin) }
  }

  /** Fit score for covering a specific block. Coverage need first, hours a minor tiebreaker. */
  private coverageFitScore(emp: Employee, day: DayOfWeek, block: CoverageBlock): number {
    let score = 0
    // Operational role value
    if (canCash(emp)) score += 8
    if (coffeeCapable(emp)) score += 8
    if (floorCapable(emp)) score += 4
    // Low fatigue preferred (fatigue control)
    score += (100 - emp.performance.fatigue.score) * 0.25
    score += emp.performance.reliability.score * 0.15
    score += emp.performance.customer_experience.score * 0.15
    // Hours are a SECONDARY consideration: small nudge toward people below ideal
    const current = this.weeklyHours.get(emp.id) || 0
    const ideal = emp.preferences.preferred_weekly_hours.ideal
    if (current < ideal) score += Math.min(ideal - current, 10) * 0.3
    else score -= Math.min(current - ideal, 20) * 0.2
    // Preferred shift match
    if (emp.preferences.weekly[day]?.preferred_shifts?.length) score += 3
    return score
  }

  // ============================================
  // ASSIGNMENT HELPERS
  // ============================================

  private pickLeader(
    pool: Employee[],
    excluded: Set<string>,
    ranking: string[],
    capability: (e: Employee) => boolean
  ): Employee | null {
    // Coverage-first: opening/closing leadership is mandatory, so we do NOT reject a
    // ranked leader for being near their weekly hour target. Hours are secondary.
    for (const id of ranking) {
      const emp = pool.find((e) => e.id === id && !excluded.has(e.id) && capability(e))
      if (emp) return emp
    }
    return null
  }

  private dayFitScore(emp: Employee, day: DayOfWeek): number {
    let score = 0
    const pref = emp.preferences.weekly[day]

    // Fatigue: lower fatigue scores better
    score += (100 - emp.performance.fatigue.score) * 0.3

    // Reliability
    score += emp.performance.reliability.score * 0.2

    // Customer experience for peaks
    score += emp.performance.customer_experience.score * 0.2

    // Below-ideal hours get a boost (fairness)
    const current = this.weeklyHours.get(emp.id) || 0
    const ideal = emp.preferences.preferred_weekly_hours.ideal
    if (current < ideal) score += (ideal - current) * 1.5
    else score -= (current - ideal) * 2

    // Preferred shift match
    if (pref?.preferred_shifts?.length) score += 5

    return score
  }

  private assignStation(
    emp: Employee,
    existing: ShiftAssignment[]
  ): "cash_register" | "coffee_station" | "floor_service" | "supervision" {
    const hasCash = existing.some((a) => a.station === "cash_register")
    const hasCoffee = existing.some((a) => a.station === "coffee_station")

    if (!hasCash && canCash(emp)) return "cash_register"
    if (!hasCoffee && emp.operational.coffee_station_level === "primary") return "coffee_station"
    if (emp.operational.coffee_station_level === "primary" && !hasCoffee) return "coffee_station"
    if (canCash(emp) && !hasCash) return "cash_register"
    if (coffeeCapable(emp) && !hasCoffee) return "coffee_station"
    if (emp.operational.can_supervise) return "supervision"
    return "floor_service"
  }

  private buildAssignReasons(emp: Employee, day: DayOfWeek, station: string): string[] {
    const reasons: string[] = []
    const stationLabels: Record<string, string> = {
      cash_register: "Asignado/a a caja registradora",
      coffee_station: "Asignado/a a estación de café",
      floor_service: "Asignado/a a servicio de piso",
      supervision: "Asignado/a a supervisión",
    }
    reasons.push(stationLabels[station])

    if (emp.performance.fatigue.score < 40) reasons.push("Bajo nivel de fatiga")
    else if (emp.performance.fatigue.score > 60) reasons.push("Atención: fatiga elevada")

    if (emp.performance.customer_experience.score >= 90) reasons.push("Excelente experiencia al cliente")
    if (emp.performance.reliability.score >= 90) reasons.push("Alta confiabilidad")

    const current = this.weeklyHours.get(emp.id) || 0
    const ideal = emp.preferences.preferred_weekly_hours.ideal
    if (current < ideal) reasons.push("Por debajo de horas ideales - prioridad de equidad")

    return reasons
  }

  private shiftStartFor(emp: Employee, day: DayOfWeek): string {
    const pref = emp.preferences.weekly[day]
    if (pref?.preferred_hours?.start) return pref.preferred_hours.start
    // Default mid shift
    return "10:00"
  }

  private shiftEndFor(emp: Employee, start: string, day?: DayOfWeek): string {
    // Daily max hours: prefer the day-specific cap, then the global restriction, default 8
    const pref = day ? emp.preferences.weekly[day] : undefined
    const dailyMax = pref?.max_hours ?? emp.restrictions.max_hours_per_day ?? 8
    let endMin = Math.min(timeToMinutes(start) + dailyMax * 60, timeToMinutes(STORE_HOURS.close))
    // Respect a day-specific preferred end time if it is earlier
    if (pref?.preferred_hours?.end) {
      endMin = Math.min(endMin, timeToMinutes(pref.preferred_hours.end))
    }
    // NOTE: weekly hour targets are intentionally NOT used to truncate shifts here.
    // Coverage is the primary objective; hour distribution is reported but never
    // allowed to starve a shift of the daily hours it needs to cover demand.
    return minutesToTime(endMin)
  }

  private createAssignment(
    emp: Employee,
    start: string,
    end: string,
    opts: {
      isOpeningLeader?: boolean
      isClosingLeader?: boolean
      station: "cash_register" | "coffee_station" | "floor_service" | "supervision"
      reasons: string[]
    }
  ): ShiftAssignment {
    return {
      employee_id: emp.id,
      employee_name: fullName(emp),
      initials: emp.personal.initials,
      role: roleLabel(emp),
      start_time: start,
      end_time: end,
      hours: getHours(start, end),
      is_opening_leader: opts.isOpeningLeader || false,
      is_closing_leader: opts.isClosingLeader || false,
      station: opts.station,
      reasons: opts.reasons,
    }
  }

  private addHours(emp: Employee, start: string, end: string) {
    this.weeklyHours.set(emp.id, (this.weeklyHours.get(emp.id) || 0) + getHours(start, end))
  }

  private addHoursDelta(emp: Employee, delta: number) {
    this.weeklyHours.set(emp.id, (this.weeklyHours.get(emp.id) || 0) + delta)
  }

  // ============================================
  // SCORING
  // ============================================

  private calculateScores(
    days: DaySchedule[],
    employeeHours: { employee_id: string; hours: number; ideal: number; min: number; max: number }[]
  ) {
    // Coverage score: how well every time block meets its target (PRIMARY objective).
    // Peak blocks are weighted double, since under-covering a peak invalidates the day.
    let coverageSum = 0
    days.forEach((d) => {
      let weightedFulfilled = 0
      let weightTotal = 0
      d.coverage.blocks.forEach((b) => {
        const weight = b.is_peak ? 2 : 1
        weightTotal += weight
        weightedFulfilled += weight * Math.min(b.actual / b.target, 1)
      })
      let dayScore = weightTotal > 0 ? (weightedFulfilled / weightTotal) * 100 : 0
      // Penalize missing mandatory operational/leadership coverage
      if (!d.coverage.has_cashier) dayScore -= 30
      if (!d.coverage.has_coffee_station) dayScore -= 30
      if (!d.coverage.has_opening_leader) dayScore -= 20
      if (!d.coverage.has_closing_leader) dayScore -= 20
      coverageSum += Math.max(0, dayScore)
    })
    const coverage = Math.round(coverageSum / days.length)

    // Fatigue score: based on assigned employees' fatigue and total weekly hours vs max
    let fatiguePenalty = 0
    employeeHours.forEach((eh) => {
      if (eh.hours > eh.max) fatiguePenalty += (eh.hours - eh.max) * 3
      else if (eh.hours > eh.ideal) fatiguePenalty += (eh.hours - eh.ideal) * 1
    })
    const fatigue = Math.max(0, Math.round(100 - fatiguePenalty))

    // Fairness: variance from ideal hours
    let varianceSum = 0
    let count = 0
    employeeHours.forEach((eh) => {
      if (eh.ideal > 0) {
        varianceSum += Math.abs(eh.hours - eh.ideal) / eh.ideal
        count++
      }
    })
    const avgVariance = count > 0 ? varianceSum / count : 0
    const fairness = Math.max(0, Math.round((1 - avgVariance) * 100))

    // Coverage is the primary objective, so it dominates the overall score.
    const overall = Math.round(coverage * 0.6 + fatigue * 0.2 + fairness * 0.2)

    return { coverage, fatigue, fairness, overall }
  }

  private buildRecommendations(
    days: DaySchedule[],
    employeeHours: { name: string; hours: number; ideal: number; min: number; max: number }[],
    scores: { coverage: number; fatigue: number; fairness: number; overall: number }
  ): Recommendation[] {
    const recs: Recommendation[] = []

    // Coverage gaps vs the demand matrix - blocks below MINIMUM are invalid and come first
    const belowMinDays = days.filter((d) => d.coverage.blocks.some((b) => b.below_minimum))
    if (belowMinDays.length > 0) {
      recs.push({
        type: "coverage",
        message: `${belowMinDays.length} día(s) con bloques por debajo del mínimo de demanda (INVÁLIDO): ${belowMinDays
          .map((d) => d.day_label)
          .join(", ")}. La demanda mínima es obligatoria — prioriza turnos partidos de refuerzo o contrata personal part-time antes de equilibrar horas.`,
      })
    }
    const underTargetDays = days.filter(
      (d) => d.coverage.blocks.some((b) => !b.met && !b.below_minimum) && !belowMinDays.includes(d),
    )
    if (underTargetDays.length > 0) {
      recs.push({
        type: "coverage",
        message: `${underTargetDays.length} día(s) por debajo del objetivo de demanda (sobre el mínimo): ${underTargetDays
          .map((d) => d.day_label)
          .join(", ")}. Considera reforzar con turnos partidos para alcanzar el objetivo.`,
      })
    }

    // Fatigue
    const overMax = employeeHours.filter((eh) => eh.hours > eh.max)
    if (overMax.length > 0) {
      recs.push({
        type: "fatigue",
        message: `${overMax.map((e) => e.name).join(", ")} supera(n) sus horas máximas. Redistribuir turnos para evitar fatiga.`,
      })
    }

    // Fairness
    const underMin = employeeHours.filter((eh) => eh.hours < eh.min)
    if (underMin.length > 0) {
      recs.push({
        type: "fairness",
        message: `${underMin.map((e) => e.name).join(", ")} está(n) por debajo de sus horas mínimas. Asignar turnos adicionales.`,
      })
    }

    if (scores.coverage >= 90 && scores.fatigue >= 80 && scores.fairness >= 80) {
      recs.push({
        type: "general",
        message: "Horario bien balanceado. Cobertura de picos, bienestar del equipo y equidad en buen nivel.",
      })
    }

    // Sunday stock count reminder
    recs.push({
      type: "general",
      message: "Recuerda: conteo de stock semanal cada domingo y conteo mensual el último domingo del mes.",
    })

    return recs
  }

  /**
   * Adds explanatory recommendations when weekly exceptions cause coverage problems.
   * Explains WHICH rule caused the issue, WHICH block is under-covered, and OPTIONS to resolve.
   */
  private addExceptionRecommendations(days: DaySchedule[], recs: Recommendation[]) {
    if (this.exceptions.length === 0) return

    days.forEach((d) => {
      const blocking = this.exceptions.filter((ex) => {
        if (ex.type !== "vacation" && ex.type !== "sick_leave") return false
        const isoDate = dateForDayInWeek(this.weekStart, d.day)
        return dateInRange(isoDate, ex.start_date, ex.end_date)
      })
      if (blocking.length === 0) return

      const missing: string[] = []
      if (!d.coverage.has_closing_leader) missing.push("liderazgo de cierre")
      if (!d.coverage.has_cashier) missing.push("caja")
      if (!d.coverage.has_coffee_station) missing.push("estación de café")
      if (d.coverage.peak_actual < d.coverage.peak_target) missing.push("cobertura de pico")
      if (missing.length === 0) return

      const names = blocking
        .map((ex) => {
          const emp = this.employees.find((e) => e.id === ex.employee_id)
          const label = ex.type === "vacation" ? "vacaciones" : "licencia médica"
          return emp ? `${fullName(emp)} (${label})` : label
        })
        .join(", ")

      // Suggest backups: closing-capable employees not blocked that day with hour headroom
      const backups = this.employees
        .filter((e) => {
          if (this.isBlockedByException(e.id, d.day)) return false
          if (!canClose(e)) return false
          const worked = this.weeklyHours.get(e.id) || 0
          return worked < e.preferences.preferred_weekly_hours.max
        })
        .map((e) => fullName(e))
        .slice(0, 3)

      const options = backups.length
        ? `Alfred recomienda asignar a ${backups.join(" o ")} a turnos de cierre adicionales, o que Lucas apoye en caja hasta 3 horas en horas pico.`
        : "Considera ajustar la disponibilidad de otro empleado o que Lucas cubra parte del bloque crítico."

      recs.push({
        type: "coverage",
        message: `${d.day_label}: ${names} reduce(n) la cobertura de ${missing.join(", ")}. ${options}`,
      })
    })

    // Summarize special-demand events
    const demandEvents = this.exceptions.filter((ex) => ex.type === "special_demand")
    if (demandEvents.length > 0) {
      recs.push({
        type: "coverage",
        message: `${demandEvents.length} evento(s) de demanda especial esta semana aumentan el objetivo de personal en picos. Verifica que haya refuerzos disponibles.`,
      })
    }
  }
}

function canCloseById(employees: Employee[], id: string): boolean {
  const emp = employees.find((e) => e.id === id)
  return emp ? emp.operational.can_close : false
}

// ============================================
// FACTORY
// ============================================

export function generateWeeklySchedule(
  weekStart: string,
  options?: EngineOptions,
): WeeklySchedule {
  const engine = new WeeklyScheduleEngine(realEmployees, options)
  return engine.generate(weekStart)
}

// Re-export for convenience
export { globalSchedulingRules }
