// Production-ready scheduling engine database schema

// ============================================
// CORE ENTITIES
// ============================================

export interface Employee {
  id: string
  employeeCode: string
  firstName: string
  lastName: string
  email: string
  phone: string
  role: EmployeeRole
  status: EmployeeStatus
  hireDate: string
  terminationDate?: string
  hourlyRate: number
  profileImageUrl?: string
  emergencyContact: EmergencyContact
  createdAt: string
  updatedAt: string
}

export type EmployeeRole = 
  | 'barista'
  | 'cashier'
  | 'shift_supervisor'
  | 'opening_supervisor'
  | 'closing_supervisor'
  | 'store_manager'
  | 'assistant_manager'

export type EmployeeStatus = 'active' | 'inactive' | 'on_leave' | 'terminated'

export interface EmergencyContact {
  name: string
  relationship: string
  phone: string
}

// ============================================
// EMPLOYEE SKILLS
// ============================================

export interface EmployeeSkills {
  id: string
  employeeId: string
  
  // Core operational skills (0-100)
  baristaSkill: number
  cashierSkill: number
  customerServiceSkill: number
  
  // Leadership skills (0-100)
  openingProcedures: number
  closingProcedures: number
  inventoryManagement: number
  teamLeadership: number
  conflictResolution: number
  
  // Specialized skills (0-100)
  espressoMachine: number
  latterArt: number
  coldBrew: number
  foodPreparation: number
  equipmentMaintenance: number
  
  // Certifications
  foodSafetyCertified: boolean
  foodSafetyCertExpiry?: string
  firstAidCertified: boolean
  firstAidCertExpiry?: string
  
  // Training status
  trainingCompleted: string[] // List of completed training modules
  trainingInProgress: string[]
  
  lastAssessmentDate: string
  nextAssessmentDate: string
  updatedAt: string
}

// ============================================
// EMPLOYEE AVAILABILITY
// ============================================

export interface EmployeeAvailability {
  id: string
  employeeId: string
  
  // Weekly recurring availability
  weeklyAvailability: WeeklyAvailability
  
  // Specific date overrides (vacations, one-time changes)
  dateOverrides: DateOverride[]
  
  // Preferences (soft constraints)
  preferredShiftTypes: ShiftType[]
  preferredDaysOff: DayOfWeek[]
  maxHoursPerWeek: number
  minHoursPerWeek: number
  preferConsecutiveDays: boolean
  maxConsecutiveDays: number
  
  updatedAt: string
}

export interface WeeklyAvailability {
  monday: DayAvailability
  tuesday: DayAvailability
  wednesday: DayAvailability
  thursday: DayAvailability
  friday: DayAvailability
  saturday: DayAvailability
  sunday: DayAvailability
}

export interface DayAvailability {
  available: boolean
  startTime?: string // HH:mm format
  endTime?: string   // HH:mm format
  preference: 'preferred' | 'available' | 'if_needed' | 'unavailable'
}

export interface DateOverride {
  date: string
  type: 'unavailable' | 'available' | 'preferred'
  reason?: string
  startTime?: string
  endTime?: string
}

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
export type ShiftType = 'opening' | 'mid' | 'closing' | 'full_day'

// ============================================
// EMPLOYEE RESTRICTIONS
// ============================================

export interface EmployeeRestrictions {
  id: string
  employeeId: string
  
  // Legal / Compliance
  maxHoursPerDay: number
  maxHoursPerWeek: number
  minBreakBetweenShifts: number // hours
  isMinor: boolean
  minorRestrictions?: MinorRestrictions
  
  // Work accommodations
  accommodations: Accommodation[]
  
  // Role restrictions
  cannotWorkWith: string[] // Employee IDs
  mustWorkWith?: string[]  // Employee IDs (for training)
  restrictedFromRoles: EmployeeRole[]
  
  // Time restrictions
  noEarlyMornings: boolean // Before 7am
  noLateNights: boolean    // After 10pm
  noWeekends: boolean
  noHolidays: boolean
  
  // Medical / Personal
  medicalRestrictions?: string
  
  effectiveDate: string
  expirationDate?: string
  updatedAt: string
}

export interface MinorRestrictions {
  maxHoursPerDay: number
  maxHoursPerWeek: number
  noWorkAfter: string // Time
  noWorkBefore: string // Time
  requiresAdultSupervision: boolean
}

export interface Accommodation {
  type: 'physical' | 'schedule' | 'medical' | 'religious' | 'other'
  description: string
  requirements: string
  approvedDate: string
  reviewDate?: string
}

// ============================================
// EMPLOYEE METRICS
// ============================================

export interface EmployeeMetrics {
  id: string
  employeeId: string
  periodStart: string
  periodEnd: string
  
  // Reliability Score (0-100)
  reliabilityScore: number
  reliabilityFactors: {
    punctualityRate: number      // % of shifts started on time
    attendanceRate: number       // % of scheduled shifts worked
    noShowRate: number           // % of no-shows
    lateArrivalRate: number      // % of late arrivals
    shiftCoverageRate: number    // % of times covered for others
    lastMinuteCancellations: number
  }
  
  // Fatigue Risk (0-100, higher = more fatigued)
  fatigueRisk: number
  fatigueFactors: {
    hoursWorkedLast7Days: number
    hoursWorkedLast14Days: number
    consecutiveDaysWorked: number
    overtimeHoursThisMonth: number
    averageShiftLength: number
    closingToOpeningTransitions: number // "clopening" count
    requestedTimeOffPending: number
  }
  
  // Customer Experience Score (0-100)
  customerExperienceScore: number
  customerExperienceFactors: {
    averageCustomerRating: number
    complimentsReceived: number
    complaintsReceived: number
    upsellRate: number
    repeatCustomerRate: number
    speedOfService: number
  }
  
  // Leadership Score (0-100)
  leadershipScore: number
  leadershipFactors: {
    teamFeedbackScore: number
    initiativeScore: number
    problemsResolvedCount: number
    mentoringSessions: number
    decisionQualityScore: number
    shiftSuccessRate: number
  }
  
  // Operational Criticality (0-100)
  operationalCriticality: number
  criticalityFactors: {
    uniqueSkillsCount: number
    certificationCount: number
    rolesCovered: number
    trainingCompletionRate: number
    keyPersonDependency: number // How many processes depend on this person
  }
  
  // Flexibility Score (0-100)
  flexibilityScore: number
  flexibilityFactors: {
    availabilityBreadth: number   // % of weekly hours available
    shiftSwapWillingness: number  // % of swap requests accepted
    lastMinuteAvailability: number
    crossTrainingLevel: number
    overtimeWillingness: number
  }
  
  // Composite score
  overallScore: number
  
  calculatedAt: string
}

// ============================================
// SHIFTS
// ============================================

export interface Shift {
  id: string
  storeId: string
  date: string
  shiftType: ShiftType
  startTime: string
  endTime: string
  
  // Staffing requirements
  requiredRoles: ShiftRoleRequirement[]
  minEmployees: number
  targetEmployees: number
  maxEmployees: number
  
  // Special requirements
  requiresOpeningSupervisor: boolean
  requiresClosingSupervisor: boolean
  specialTasks: SpecialTask[]
  
  // Demand context
  expectedDemand: 'low' | 'normal' | 'high' | 'peak'
  demandScore: number // 0-100
  
  // Status
  status: ShiftStatus
  notes?: string
  
  createdAt: string
  updatedAt: string
}

export interface ShiftRoleRequirement {
  role: EmployeeRole
  minCount: number
  targetCount: number
  requiredSkillLevel?: number // Minimum skill level (0-100)
}

export interface SpecialTask {
  taskId: string
  taskName: string
  requiredCertifications?: string[]
  requiredSkills?: string[]
  estimatedDuration: number // minutes
}

export type ShiftStatus = 'draft' | 'published' | 'in_progress' | 'completed' | 'cancelled'

// ============================================
// SHIFT ASSIGNMENTS
// ============================================

export interface ShiftAssignment {
  id: string
  shiftId: string
  employeeId: string
  
  // Assignment details
  assignedRole: EmployeeRole
  startTime: string
  endTime: string
  breakDuration: number // minutes
  
  // Status tracking
  status: AssignmentStatus
  clockInTime?: string
  clockOutTime?: string
  actualBreakDuration?: number
  
  // Assignment metadata
  assignmentType: 'scheduled' | 'swap' | 'coverage' | 'overtime'
  assignedBy: 'system' | 'manager' | 'self'
  assignmentScore: number // How good this assignment is (0-100)
  assignmentReasons: string[] // Why this employee was chosen
  
  // Special tasks assigned
  assignedTasks: string[] // Task IDs
  
  createdAt: string
  updatedAt: string
}

export type AssignmentStatus = 
  | 'scheduled'
  | 'confirmed'
  | 'declined'
  | 'no_show'
  | 'in_progress'
  | 'completed'
  | 'cancelled'

// ============================================
// STORE RULES
// ============================================

export interface StoreRules {
  id: string
  storeId: string
  name: string
  description: string
  
  // Operating hours
  operatingHours: OperatingHours
  
  // Staffing rules
  staffingRules: StaffingRules
  
  // Hard constraints
  hardConstraints: HardConstraint[]
  
  // Soft preferences
  softPreferences: SoftPreference[]
  
  // Scheduling priorities (weights must sum to 100)
  schedulingPriorities: SchedulingPriorities
  
  // Break rules
  breakRules: BreakRules
  
  // Overtime rules
  overtimeRules: OvertimeRules
  
  isActive: boolean
  effectiveDate: string
  expirationDate?: string
  updatedAt: string
}

export interface OperatingHours {
  monday: { open: string; close: string; closed: boolean }
  tuesday: { open: string; close: string; closed: boolean }
  wednesday: { open: string; close: string; closed: boolean }
  thursday: { open: string; close: string; closed: boolean }
  friday: { open: string; close: string; closed: boolean }
  saturday: { open: string; close: string; closed: boolean }
  sunday: { open: string; close: string; closed: boolean }
}

export interface StaffingRules {
  // Minimum staffing
  minimumStaffPerShift: number
  minimumStaffDuringPeak: number
  minimumStaffDuringNormal: number
  minimumStaffDuringLow: number
  
  // Target staffing
  targetStaffDuringPeak: number
  targetStaffDuringNormal: number
  targetStaffDuringLow: number
  
  // Maximum staffing
  maximumStaffPerShift: number
  
  // Low demand allowance
  lowDemandMinimumStaff: number
  lowDemandMaxDurationHours: number
  
  // Role requirements
  alwaysRequireCashier: boolean
  alwaysRequireBarista: boolean
  openingRequiresSupervisor: boolean
  closingRequiresSupervisor: boolean
  closingMinimumStaff: number
}

export interface HardConstraint {
  id: string
  name: string
  description: string
  type: HardConstraintType
  parameters: Record<string, unknown>
  isActive: boolean
  priority: number // Lower = higher priority
}

export type HardConstraintType =
  | 'role_coverage'
  | 'minimum_staff'
  | 'supervisor_required'
  | 'certification_required'
  | 'max_consecutive_days'
  | 'min_rest_between_shifts'
  | 'special_task_coverage'

export interface SoftPreference {
  id: string
  name: string
  description: string
  type: SoftPreferenceType
  weight: number // 0-100
  parameters: Record<string, unknown>
  isActive: boolean
}

export type SoftPreferenceType =
  | 'employee_preference'
  | 'skill_match'
  | 'fatigue_balance'
  | 'hour_fairness'
  | 'team_chemistry'
  | 'experience_mix'

export interface SchedulingPriorities {
  roleCoverage: number      // Priority 1: Ensure all required roles filled
  customerExperience: number // Priority 2: Staff with best CX scores during peak
  employeeWellbeing: number  // Priority 3: Respect preferences, manage fatigue
  hourBalancing: number      // Priority 4: Fair distribution of hours
  operationalEfficiency: number // Priority 5: Minimize overtime, optimize costs
}

export interface BreakRules {
  minShiftLengthForBreak: number // hours
  breakDurationUnder6Hours: number // minutes
  breakDurationOver6Hours: number // minutes
  breakDurationOver8Hours: number // minutes
  maxTimeBetweenBreaks: number // hours
}

export interface OvertimeRules {
  weeklyOvertimeThreshold: number // hours
  dailyOvertimeThreshold: number // hours
  overtimeMultiplier: number
  doubleTimeThreshold?: number // hours
  doubleTimeMultiplier?: number
  requiresApproval: boolean
  maxOvertimePerWeek: number // hours
}

// ============================================
// DEMAND FORECAST
// ============================================

export interface DemandForecast {
  id: string
  storeId: string
  date: string
  
  // Hourly demand predictions
  hourlyDemand: HourlyDemand[]
  
  // Daily summary
  expectedTransactions: number
  expectedRevenue: number
  peakHours: string[] // HH:mm format
  
  // Factors
  factors: DemandFactors
  
  // Confidence
  confidenceScore: number // 0-100
  modelVersion: string
  
  createdAt: string
  updatedAt: string
}

export interface HourlyDemand {
  hour: number // 0-23
  demandLevel: 'low' | 'normal' | 'high' | 'peak'
  expectedTransactions: number
  expectedRevenue: number
  recommendedStaff: number
  minimumStaff: number
}

export interface DemandFactors {
  dayOfWeek: number
  isHoliday: boolean
  holidayName?: string
  isSpecialEvent: boolean
  eventName?: string
  weatherForecast?: string
  historicalAverage: number
  trendAdjustment: number
}

// ============================================
// OPERATIONAL TASKS
// ============================================

export interface OperationalTask {
  id: string
  storeId: string
  
  name: string
  description: string
  category: TaskCategory
  
  // Scheduling
  frequency: TaskFrequency
  dayOfWeek?: DayOfWeek    // For weekly tasks
  dayOfMonth?: number      // For monthly tasks
  specificDates?: string[] // For one-time or irregular tasks
  
  // Requirements
  requiredRoles: EmployeeRole[]
  requiredCertifications: string[]
  requiredSkills: { skill: string; minLevel: number }[]
  estimatedDuration: number // minutes
  
  // Timing constraints
  mustCompleteBy?: string // Time of day
  preferredTimeSlot?: { start: string; end: string }
  
  // Dependencies
  prerequisiteTasks?: string[]
  cannotOverlapWith?: string[]
  
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type TaskCategory = 
  | 'opening'
  | 'closing'
  | 'inventory'
  | 'cleaning'
  | 'maintenance'
  | 'administrative'
  | 'training'

export type TaskFrequency = 
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'one_time'
  | 'as_needed'

// ============================================
// SCHEDULING ENGINE OUTPUT
// ============================================

export interface ScheduleOptimizationResult {
  scheduleId: string
  periodStart: string
  periodEnd: string
  
  // Generated schedule
  shiftAssignments: ShiftAssignment[]
  
  // Quality metrics
  overallScore: number
  scoreBreakdown: {
    roleCoverageScore: number
    customerExperienceScore: number
    employeeWellbeingScore: number
    hourBalancingScore: number
    operationalEfficiencyScore: number
  }
  
  // Coverage analysis
  coverageAnalysis: {
    totalShiftsCovered: number
    totalShiftsRequired: number
    coveragePercentage: number
    understaffedShifts: string[] // Shift IDs
    overstaffedShifts: string[]
  }
  
  // Constraint violations
  hardConstraintViolations: ConstraintViolation[]
  softConstraintViolations: ConstraintViolation[]
  
  // Warnings and recommendations
  warnings: ScheduleWarning[]
  recommendations: ScheduleRecommendation[]
  
  // Metadata
  generatedAt: string
  generationDurationMs: number
  algorithmVersion: string
}

export interface ConstraintViolation {
  constraintId: string
  constraintName: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  description: string
  affectedShiftIds: string[]
  affectedEmployeeIds: string[]
  suggestedResolution?: string
}

export interface ScheduleWarning {
  type: WarningType
  severity: 'high' | 'medium' | 'low'
  message: string
  details: Record<string, unknown>
  actionRequired: boolean
}

export type WarningType =
  | 'understaffed'
  | 'overtime_risk'
  | 'fatigue_risk'
  | 'skill_gap'
  | 'certification_expiring'
  | 'unfair_distribution'
  | 'preference_ignored'

export interface ScheduleRecommendation {
  type: RecommendationType
  priority: 'high' | 'medium' | 'low'
  title: string
  description: string
  impact: string
  suggestedAction: string
  estimatedImprovement: number // % improvement in relevant score
}

export type RecommendationType =
  | 'hire_additional_staff'
  | 'cross_train_employee'
  | 'adjust_availability'
  | 'redistribute_hours'
  | 'upgrade_certification'
  | 'schedule_swap'
