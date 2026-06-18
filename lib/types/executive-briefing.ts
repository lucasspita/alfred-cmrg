import type { ExecutiveTask } from "./executive-task"
import type { TaskCenterAssessment } from "./executive-task"
import type { WeeklyException } from "./weekly-exceptions"
import type { DemandMatrix, DemandMultiplier } from "./demand-matrix"

// ============================================
// ALFRED EXECUTIVE BRIEFING
// CEO-style operational briefing for Lucas. Aggregates tasks, staffing
// exceptions, demand intelligence and the commercial calendar into a
// single daily / weekly / monthly executive summary.
// ============================================

export type BriefingPeriod = "daily" | "weekly" | "monthly"

export type BriefingSeverity = "info" | "success" | "warning" | "critical"

/** A single line within a briefing section. */
export interface BriefingItem {
  id: string
  title: string
  detail?: string
  severity: BriefingSeverity
  /** Optional time (HH:MM) for meetings / reminders. */
  time?: string
  /** Optional short tag (area, assignee, day, etc.). */
  meta?: string
}

/** Icon keys resolved to lucide components in the UI layer. */
export type BriefingIcon =
  | "tasks"
  | "overdue"
  | "meeting"
  | "reminder"
  | "staffing"
  | "alert"
  | "marketing"
  | "exception"
  | "holiday"
  | "payday"
  | "retiree"
  | "inventory"
  | "supplier"
  | "deadline"
  | "sales"
  | "seasonal"
  | "campaign"
  | "trend"
  | "recommendation"

export interface BriefingSection {
  key: string
  title: string
  icon: BriefingIcon
  /** Empty-state message when there are no items. */
  empty: string
  items: BriefingItem[]
}

export interface AlfredRecommendation {
  text: string
  rationale?: string
}

export interface BriefingMetric {
  label: string
  value: string
  tone?: "good" | "warn" | "bad" | "neutral"
}

export type BriefingStatus = "stable" | "attention" | "critical"

/** The full briefing Alfred produces for a period. */
export interface ExecutiveBriefing {
  period: BriefingPeriod
  /** ISO timestamp the briefing was generated. */
  generated_at: string
  /** ISO date the briefing is anchored on (today, Monday of week, or 1st of month). */
  anchor_date: string
  /** Human label, e.g. "Lunes 16 de junio de 2026". */
  period_label: string
  headline: string
  status: BriefingStatus
  metrics: BriefingMetric[]
  sections: BriefingSection[]
  // ---- Alfred recommendations ----
  top_priorities: BriefingItem[]
  operational_risks: BriefingItem[]
  marketing_opportunities: BriefingItem[]
  recommended_actions: AlfredRecommendation[]
}

/** Everything the engine needs to assemble a briefing. Framework-free. */
export interface BriefingInput {
  tasks: ExecutiveTask[]
  assessment: TaskCenterAssessment
  exceptions: WeeklyException[]
  matrix: DemandMatrix
  multipliers: DemandMultiplier[]
  /** employee_id -> display name, for resolving exceptions. */
  employeeNames: Record<string, string>
}

// ============================================
// COMMERCIAL / HOLIDAY CALENDAR (Argentina, Río Gallegos)
// Curated dates relevant to café demand and marketing.
// ============================================

export type CommercialDateType = "holiday" | "commercial" | "seasonal"

export interface CommercialDate {
  /** ISO date yyyy-mm-dd. */
  date: string
  name: string
  type: CommercialDateType
  /** Marketing / operational note Alfred can surface. */
  note: string
}
