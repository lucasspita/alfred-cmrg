// ============================================
// EMPLOYEE DATA MODEL
// ============================================

export type EmployeeRole = 
  | "head_barista" 
  | "barista" 
  | "cashier" 
  | "shift_supervisor" 
  | "store_manager" 
  | "director"
  | "trainee"

export type SkillLevel = 0 | 1 | 2 | 3 | 4 | 5 // 0 = none, 5 = expert

export type EmployeeStatus = "active" | "on_leave" | "inactive" | "training"

export type DayOfWeek = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday"

export type ShiftType = "opening" | "mid" | "closing" | "split"

// ============================================
// SKILLS MATRIX - Café Martínez Operational Skills
// ============================================

export interface SkillsMatrix {
  // Core Operations
  cash_register: SkillLevel           // POS operation, payments, transactions
  coffee_station: SkillLevel          // Coffee preparation, equipment use
  floor_service: SkillLevel           // Table service, customer attention
  
  // Store Procedures
  opening_procedures: SkillLevel      // Opening routine, setup
  closing_procedures: SkillLevel      // Closing routine, cash reconciliation
  store_supervision: SkillLevel       // Shift oversight, problem resolution
  
  // Management Skills
  inventory_management: SkillLevel    // Stock control, ordering, rotation
  team_coordination: SkillLevel       // Staff coordination, delegation
  
  // Customer & Sales
  customer_service: SkillLevel        // Customer interaction, complaint handling
  upselling: SkillLevel               // Product promotion, suggestive selling
  
  // Administrative
  administrative_tasks: SkillLevel    // Reports, paperwork, scheduling
  vendor_management: SkillLevel       // Supplier relations, deliveries
}

// ============================================
// PERFORMANCE SCORES
// ============================================

export interface PerformanceScores {
  // Reliability Score (0-100)
  // Based on: punctuality, attendance, shift coverage requests fulfilled
  reliability: {
    score: number
    punctuality_rate: number // % of shifts started on time
    attendance_rate: number // % of scheduled shifts worked
    coverage_rate: number // % of coverage requests accepted
    last_updated: string
  }
  
  // Fatigue Score (0-100, lower is better = less fatigued)
  // Based on: hours worked recently, consecutive days, rest time
  fatigue: {
    score: number
    hours_last_7_days: number
    hours_last_14_days: number
    consecutive_days_worked: number
    hours_since_last_shift: number
    overtime_hours_this_month: number
    last_updated: string
  }
  
  // Leadership Score (0-100)
  // Based on: team feedback, initiative, problem solving
  leadership: {
    score: number
    team_feedback_avg: number
    initiative_incidents: number // times stepped up without being asked
    problems_resolved: number
    training_sessions_led: number
    last_updated: string
  }
  
  // Customer Experience Score (0-100)
  // Based on: customer feedback, complaints, compliments
  customer_experience: {
    score: number
    avg_customer_rating: number // 1-5 scale
    compliments_received: number
    complaints_received: number
    upsell_success_rate: number // %
    last_updated: string
  }
}

// ============================================
// SCHEDULING PREFERENCES & RESTRICTIONS
// ============================================

export interface TimeRange {
  start: string // "HH:MM" format
  end: string
}

export interface DayPreference {
  available: boolean
  preferred_shifts: ShiftType[]
  preferred_hours: TimeRange | null
  max_hours: number
}

export interface SchedulingPreferences {
  // Weekly preferences by day
  weekly: Record<DayOfWeek, DayPreference>
  
  // General preferences
  preferred_weekly_hours: {
    min: number
    max: number
    ideal: number
  }
  
  preferred_shift_types: ShiftType[]
  
  // Work-life balance
  prefers_consistent_schedule: boolean
  max_consecutive_days: number
  min_hours_between_shifts: number
  
  // Team preferences (soft constraints)
  preferred_coworkers: string[] // employee IDs
  avoid_coworkers: string[] // employee IDs (for legitimate reasons like family)
}

export interface SchedulingRestrictions {
  // Hard constraints - must be respected
  unavailable_dates: string[] // ISO date strings
  
  recurring_unavailability: {
    day: DayOfWeek
    reason: string
    time_range?: TimeRange // null means all day
  }[]
  
  // Legal/contractual limits
  max_hours_per_week: number
  max_hours_per_day: number
  min_break_duration: number // minutes
  required_days_off_per_week: number
  
  // Medical/accommodation restrictions
  cannot_work_shifts: ShiftType[]
  cannot_lift_heavy: boolean
  requires_seated_breaks: boolean
  other_accommodations: string[]
  
  // Certifications required for certain tasks
  certifications: {
    name: string
    expires: string | null
    required_for: string[]
  }[]
}

// ============================================
// COMPLETE EMPLOYEE PROFILE
// ============================================

export interface Employee {
  id: string
  
  // Basic Info
  personal: {
    first_name: string
    last_name: string
    initials: string
    email: string
    phone: string
    photo_url?: string
    emergency_contact: {
      name: string
      relationship: string
      phone: string
    }
  }
  
  // Employment Info
  employment: {
    role: EmployeeRole
    secondary_role?: string
    status: EmployeeStatus
    hire_date: string
    hourly_rate: number
    employment_type: "full_time" | "part_time" | "seasonal"
    department: string
  }
  
  // Skills & Performance
  skills: SkillsMatrix
  performance: PerformanceScores
  
  // Scheduling
  preferences: SchedulingPreferences
  restrictions: SchedulingRestrictions
  
  // Operational capabilities & constraints
  operational: OperationalProfile
  
  // Metadata
  created_at: string
  updated_at: string
}

// ============================================
// OPERATIONAL PROFILE - Café Martínez workload rules
// ============================================

export type StationCapability = "primary" | "support" | "occasional" | "emergency" | "none"

// ============================================
// PEAK REINFORCEMENT CLASSIFICATION
// Some employees are NOT scheduled primarily to balance weekly hours.
// Their primary role is to reinforce demand peaks. For these employees,
// split shifts are a PREFERRED operational strategy, never a penalty.
// ============================================

export type ReinforcementTier = "primary" | "secondary"

export interface PeakReinforcementProfile {
  // primary = scheduled first to cover peaks; secondary = used when availability allows
  tier: ReinforcementTier
  // Preferred scheduling mode for this employee
  preferred_mode: "split" | "flexible"
  // Target / maximum number of split shifts per week
  target_split_shifts_per_week: number
  max_split_shifts_per_week: number
}

export interface OperationalProfile {
  can_open: boolean
  can_close: boolean
  can_manage_cash: boolean
  can_supervise: boolean
  coffee_station_level: StationCapability
  floor_service_level: StationCapability
  split_shifts_allowed: boolean
  max_split_shifts_per_week: number
  // Optional protected admin/operational time (hours per week range)
  protected_admin_hours?: { min: number; max: number }
  // Weekend rotation flag (e.g. Mauro alternates with Lucas)
  weekend_rotation?: boolean
  // Maximum cash-handling hours per day (e.g. Lucas limited to 3h during peaks)
  max_cash_hours_per_day?: number
  // Peak Reinforcement Staff classification (absent = not a reinforcement employee)
  peak_reinforcement?: PeakReinforcementProfile
  // Free-form operational notes
  notes?: string
}

// ============================================
// SCHEDULING ENGINE TYPES
// ============================================

export interface ShiftRequirement {
  date: string
  shift_type: ShiftType
  start_time: string
  end_time: string
  
  // Required coverage
  min_staff: number
  ideal_staff: number
  
  // Role requirements
  required_roles: {
    role: EmployeeRole
    min_count: number
  }[]
  
  // Skill requirements
  required_skills: {
    skill: keyof SkillsMatrix
    min_level: SkillLevel
    count: number
  }[]
  
  // Must have leadership presence
  requires_leadership: boolean
  
  // Expected demand level (affects staffing)
  expected_demand: "low" | "medium" | "high" | "peak"
}

export interface ScheduleAssignment {
  employee_id: string
  date: string
  shift_type: ShiftType
  start_time: string
  end_time: string
  role_assigned: EmployeeRole
  break_times: TimeRange[]
}

export interface ScheduleOptimizationWeights {
  // How much to weight each factor (must sum to 1.0)
  peak_coverage: number      // Ensure peak hours are well-staffed
  employee_wellbeing: number // Minimize fatigue, respect preferences
  customer_experience: number // Prioritize high CX scores during peaks
  role_coverage: number      // Ensure all required roles filled
  leadership_presence: number // Ensure leaders on key shifts
  skill_coverage: number     // Match skills to shift needs
  fairness: number           // Distribute hours fairly
}

export interface ScheduleScore {
  total: number
  breakdown: {
    peak_coverage: number
    employee_wellbeing: number
    customer_experience: number
    role_coverage: number
    leadership_presence: number
    skill_coverage: number
    fairness: number
  }
  warnings: string[]
  violations: string[] // Hard constraint violations
}

// ============================================
// PEAK HOURS DATA
// ============================================

export interface PeakHourData {
  day: DayOfWeek
  hours: {
    hour: number // 0-23
    demand_level: "low" | "medium" | "high" | "peak"
    avg_customers: number
    avg_transactions: number
  }[]
}
