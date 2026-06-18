// ============================================
// SCHEDULING RULES ENGINE TYPES
// ============================================

import { DayOfWeek, EmployeeRole, ShiftType, SkillLevel, SkillsMatrix } from "./employee"

// ============================================
// ROLE COVERAGE REQUIREMENTS
// ============================================

export type TimePeriodType = "opening" | "normal" | "peak" | "closing"

export interface RoleCoverageRequirement {
  role: EmployeeRole | "floor_staff" | "senior_employee" | "opening_supervisor" | "closing_supervisor"
  min: number
  max: number
  priority: "required" | "preferred" | "optional"
}

export interface TimePeriodCoverage {
  period_type: TimePeriodType
  start_time: string // "HH:MM"
  end_time: string
  roles: RoleCoverageRequirement[]
  notes?: string
}

export interface DayCoverageConfig {
  day: DayOfWeek
  is_weekend: boolean
  periods: TimePeriodCoverage[]
  special_requirements?: string[]
}

// ============================================
// EMPLOYEE PRIORITY RANKINGS
// ============================================

export interface EmployeePriorityRanking {
  employee_id: string
  opening_priority: number // 1-10, higher = more suitable for opening
  closing_priority: number // 1-10, higher = more suitable for closing
  weekend_rotation_group: "A" | "B" | "C" | "exempt" // for fair weekend rotation
  last_weekend_worked: string | null // ISO date
  weekends_worked_this_month: number
  reasons: {
    opening?: string[]
    closing?: string[]
  }
}

// ============================================
// ADMINISTRATIVE TIME BLOCKS
// ============================================

export type AdminTaskType = 
  | "weekly_inventory" 
  | "monthly_inventory" 
  | "training_session" 
  | "staff_meeting" 
  | "equipment_maintenance"
  | "deep_cleaning"
  | "custom"

export interface AdminTimeBlock {
  id: string
  task_type: AdminTaskType
  title: string
  description?: string
  
  // Recurrence
  recurrence: {
    type: "one_time" | "weekly" | "monthly" | "last_day_of_month"
    day_of_week?: DayOfWeek
    day_of_month?: number // 1-31, or -1 for last day
    time: {
      start: string
      end: string
    }
  }
  
  // Staffing
  required_staff: {
    role: EmployeeRole | "any"
    count: number
    skills_preferred?: (keyof SkillsMatrix)[]
  }[]
  
  // Affects regular scheduling
  blocks_regular_shift: boolean
  
  // Active status
  active: boolean
  created_at: string
}

// ============================================
// SPLIT SHIFT CONFIGURATION
// ============================================

export interface SplitShiftConfig {
  enabled: boolean
  min_gap_hours: number // minimum hours between shift parts
  max_gap_hours: number
  max_total_hours: number // total hours across both parts
  eligible_roles: EmployeeRole[]
  requires_employee_consent: boolean
}

// ============================================
// SCHEDULING RULES ENGINE CONFIG
// ============================================

export interface SchedulingRulesConfig {
  // Store operating hours
  store_hours: {
    day: DayOfWeek
    open: string
    close: string
    is_open: boolean
  }[]
  
  // Role coverage by time period
  coverage_templates: DayCoverageConfig[]
  
  // Employee rankings
  employee_priorities: EmployeePriorityRanking[]
  
  // Administrative tasks
  admin_tasks: AdminTimeBlock[]
  
  // Split shift settings
  split_shifts: SplitShiftConfig
  
  // Weekend rotation settings
  weekend_rotation: {
    enabled: boolean
    max_weekends_per_month: number
    fair_distribution: boolean
  }
  
  // Optimization weights (role-based, not hours-based)
  optimization_weights: {
    role_coverage: number // Primary: ensure all roles are filled
    peak_coverage: number // Ensure peak hours are well-staffed
    employee_wellbeing: number // Minimize fatigue
    customer_experience: number // High CX scores during peaks
    leadership_presence: number // Leaders on key shifts
    reliability: number // Prioritize reliable employees
    fairness: number // Fair hour distribution
  }
  
  // Last updated
  updated_at: string
  updated_by: string
}

// ============================================
// SCHEDULING RECOMMENDATION
// ============================================

export interface SchedulingRecommendation {
  employee_id: string
  employee_name: string
  date: string
  shift_type: ShiftType
  start_time: string
  end_time: string
  role_assigned: string
  
  // Explanation of why this recommendation was made
  reasoning: {
    primary_reason: string
    factors: {
      factor: string
      impact: "positive" | "neutral" | "negative"
      score: number
      explanation: string
    }[]
    warnings?: string[]
    alternatives?: {
      employee_id: string
      employee_name: string
      reason_not_selected: string
    }[]
  }
  
  // Confidence score 0-100
  confidence: number
  
  // Can be overridden by manager
  is_locked: boolean
}

export interface ScheduleRecommendationSet {
  date: string
  period: TimePeriodType
  start_time: string
  end_time: string
  
  // Coverage status
  coverage_status: {
    role: string
    required: number
    assigned: number
    status: "fully_covered" | "partially_covered" | "not_covered"
  }[]
  
  recommendations: SchedulingRecommendation[]
  
  // Overall assessment
  overall_score: number
  summary: string
  issues: string[]
}

// ============================================
// OPERATIONAL TASKS (Inventory, etc.)
// ============================================

export interface OperationalTask {
  id: string
  type: "weekly_inventory" | "monthly_inventory" | "custom"
  title: string
  description: string
  
  // Schedule
  schedule: {
    recurrence: "weekly" | "monthly" | "one_time"
    day_of_week?: DayOfWeek // for weekly
    week_of_month?: "first" | "second" | "third" | "fourth" | "last" // for monthly
    specific_date?: string // for one_time
    time: {
      start: string
      end: string
    }
  }
  
  // Staffing requirements
  required_roles: {
    role: EmployeeRole | "any"
    count: number
    required_skills?: {
      skill: keyof SkillsMatrix
      min_level: SkillLevel
    }[]
  }[]
  
  // Assignment
  assigned_employees?: string[]
  
  // Status
  is_active: boolean
  last_completed?: string
  next_occurrence?: string
}
