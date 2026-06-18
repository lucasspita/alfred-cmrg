// Default store rules configuration

import type {
  StoreRules,
  OperationalTask,
  HardConstraint,
  SoftPreference,
} from './types/scheduling-schema'

export const defaultHardConstraints: HardConstraint[] = [
  {
    id: 'hc-001',
    name: 'Cashier Coverage Required',
    description: 'Every shift must have at least one employee with cashier capabilities',
    type: 'role_coverage',
    parameters: {
      role: 'cashier',
      minimumCount: 1,
      skillLevel: 70,
    },
    isActive: true,
    priority: 1,
  },
  {
    id: 'hc-002',
    name: 'Barista Coverage Required',
    description: 'Every shift must have at least one employee with barista capabilities',
    type: 'role_coverage',
    parameters: {
      role: 'barista',
      minimumCount: 1,
      skillLevel: 70,
    },
    isActive: true,
    priority: 1,
  },
  {
    id: 'hc-003',
    name: 'Opening Supervisor Required',
    description: 'Opening shift requires an employee qualified for opening procedures',
    type: 'supervisor_required',
    parameters: {
      shiftType: 'opening',
      supervisorType: 'opening_supervisor',
      alternativeRoles: ['shift_supervisor', 'store_manager', 'assistant_manager'],
    },
    isActive: true,
    priority: 1,
  },
  {
    id: 'hc-004',
    name: 'Closing Supervisor Required',
    description: 'Closing shift requires an employee qualified for closing procedures',
    type: 'supervisor_required',
    parameters: {
      shiftType: 'closing',
      supervisorType: 'closing_supervisor',
      alternativeRoles: ['shift_supervisor', 'store_manager', 'assistant_manager'],
    },
    isActive: true,
    priority: 1,
  },
  {
    id: 'hc-005',
    name: 'Closing Minimum Staff',
    description: 'Closing shift requires minimum 3 employees for safety and efficiency',
    type: 'minimum_staff',
    parameters: {
      shiftType: 'closing',
      minimumStaff: 3,
    },
    isActive: true,
    priority: 2,
  },
  {
    id: 'hc-006',
    name: 'Peak Hour Staffing',
    description: 'Peak hours (7-9am, 12-2pm) require target of 5 employees',
    type: 'minimum_staff',
    parameters: {
      demandLevel: 'peak',
      targetStaff: 5,
      minimumStaff: 4,
    },
    isActive: true,
    priority: 2,
  },
  {
    id: 'hc-007',
    name: 'Normal Hour Staffing',
    description: 'Normal hours require target of 4 employees',
    type: 'minimum_staff',
    parameters: {
      demandLevel: 'normal',
      targetStaff: 4,
      minimumStaff: 3,
    },
    isActive: true,
    priority: 3,
  },
  {
    id: 'hc-008',
    name: 'Low Demand Minimum',
    description: 'Low demand hours may run with 3 employees for maximum 2 hours',
    type: 'minimum_staff',
    parameters: {
      demandLevel: 'low',
      minimumStaff: 3,
      maxDurationHours: 2,
    },
    isActive: true,
    priority: 4,
  },
  {
    id: 'hc-009',
    name: 'Maximum Consecutive Days',
    description: 'Employees cannot work more than 6 consecutive days',
    type: 'max_consecutive_days',
    parameters: {
      maxDays: 6,
    },
    isActive: true,
    priority: 2,
  },
  {
    id: 'hc-010',
    name: 'Minimum Rest Between Shifts',
    description: 'Employees must have at least 10 hours between shifts',
    type: 'min_rest_between_shifts',
    parameters: {
      minRestHours: 10,
    },
    isActive: true,
    priority: 2,
  },
  {
    id: 'hc-011',
    name: 'Food Safety Certification',
    description: 'At least one employee with food safety certification per shift',
    type: 'certification_required',
    parameters: {
      certification: 'food_safety',
      minimumCount: 1,
    },
    isActive: true,
    priority: 2,
  },
]

export const defaultSoftPreferences: SoftPreference[] = [
  {
    id: 'sp-001',
    name: 'Employee Shift Preferences',
    description: 'Respect employee preferred shift times when possible',
    type: 'employee_preference',
    weight: 70,
    parameters: {
      preferenceTypes: ['preferred_shifts', 'preferred_days_off'],
    },
    isActive: true,
  },
  {
    id: 'sp-002',
    name: 'Skill Match Optimization',
    description: 'Assign employees to roles matching their strongest skills',
    type: 'skill_match',
    weight: 80,
    parameters: {
      minimumSkillLevel: 60,
      preferHigherSkill: true,
    },
    isActive: true,
  },
  {
    id: 'sp-003',
    name: 'Fatigue Management',
    description: 'Avoid scheduling fatigued employees during peak hours',
    type: 'fatigue_balance',
    weight: 85,
    parameters: {
      fatigueThreshold: 60,
      avoidPeakWhenFatigued: true,
      preferDaysBetweenLongShifts: 1,
    },
    isActive: true,
  },
  {
    id: 'sp-004',
    name: 'Fair Hour Distribution',
    description: 'Distribute hours fairly among employees with similar availability',
    type: 'hour_fairness',
    weight: 75,
    parameters: {
      maxDeviationPercent: 15,
      considerPreferredHours: true,
    },
    isActive: true,
  },
  {
    id: 'sp-005',
    name: 'Team Chemistry',
    description: 'Consider team dynamics and coworker preferences',
    type: 'team_chemistry',
    weight: 50,
    parameters: {
      avoidConflicts: true,
      respectCoworkerPreferences: true,
    },
    isActive: true,
  },
  {
    id: 'sp-006',
    name: 'Experience Mix',
    description: 'Balance experienced and newer employees on each shift',
    type: 'experience_mix',
    weight: 65,
    parameters: {
      minExperiencedPerShift: 1,
      idealRatio: 0.6, // 60% experienced
    },
    isActive: true,
  },
]

export const defaultOperationalTasks: OperationalTask[] = [
  // Daily tasks
  {
    id: 'task-001',
    storeId: 'store-001',
    name: 'Opening Procedures',
    description: 'Complete all opening procedures including cash drawer setup, equipment startup, and initial inventory check',
    category: 'opening',
    frequency: 'daily',
    requiredRoles: ['opening_supervisor', 'shift_supervisor', 'store_manager'],
    requiredCertifications: [],
    requiredSkills: [{ skill: 'openingProcedures', minLevel: 80 }],
    estimatedDuration: 30,
    mustCompleteBy: '06:30',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-002',
    storeId: 'store-001',
    name: 'Closing Procedures',
    description: 'Complete all closing procedures including cash reconciliation, equipment shutdown, and security checks',
    category: 'closing',
    frequency: 'daily',
    requiredRoles: ['closing_supervisor', 'shift_supervisor', 'store_manager'],
    requiredCertifications: [],
    requiredSkills: [{ skill: 'closingProcedures', minLevel: 80 }],
    estimatedDuration: 45,
    preferredTimeSlot: { start: '20:30', end: '21:00' },
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-003',
    storeId: 'store-001',
    name: 'Daily Cleaning',
    description: 'Complete daily cleaning checklist including floors, surfaces, and equipment',
    category: 'cleaning',
    frequency: 'daily',
    requiredRoles: ['barista', 'cashier', 'shift_supervisor'],
    requiredCertifications: [],
    requiredSkills: [],
    estimatedDuration: 60,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  
  // Weekly tasks
  {
    id: 'task-004',
    storeId: 'store-001',
    name: 'Weekly Inventory Count',
    description: 'Complete full inventory count of all products and supplies',
    category: 'inventory',
    frequency: 'weekly',
    dayOfWeek: 'sunday',
    requiredRoles: ['shift_supervisor', 'store_manager', 'assistant_manager'],
    requiredCertifications: [],
    requiredSkills: [{ skill: 'inventoryManagement', minLevel: 70 }],
    estimatedDuration: 90,
    preferredTimeSlot: { start: '18:00', end: '20:00' },
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-005',
    storeId: 'store-001',
    name: 'Deep Equipment Cleaning',
    description: 'Deep clean espresso machine, grinders, and other equipment',
    category: 'maintenance',
    frequency: 'weekly',
    dayOfWeek: 'monday',
    requiredRoles: ['barista', 'shift_supervisor'],
    requiredCertifications: [],
    requiredSkills: [{ skill: 'equipmentMaintenance', minLevel: 60 }],
    estimatedDuration: 60,
    preferredTimeSlot: { start: '14:00', end: '16:00' },
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  
  // Monthly tasks
  {
    id: 'task-006',
    storeId: 'store-001',
    name: 'Monthly Inventory Count',
    description: 'Comprehensive monthly inventory count with variance analysis',
    category: 'inventory',
    frequency: 'monthly',
    dayOfMonth: -1, // Last day of month (or last Sunday)
    requiredRoles: ['store_manager', 'assistant_manager'],
    requiredCertifications: [],
    requiredSkills: [{ skill: 'inventoryManagement', minLevel: 85 }],
    estimatedDuration: 180,
    preferredTimeSlot: { start: '17:00', end: '20:00' },
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-007',
    storeId: 'store-001',
    name: 'Safety Inspection',
    description: 'Monthly safety inspection and compliance check',
    category: 'administrative',
    frequency: 'monthly',
    dayOfMonth: 1,
    requiredRoles: ['store_manager'],
    requiredCertifications: ['food_safety'],
    requiredSkills: [],
    estimatedDuration: 60,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

// Complete default store rules (declared after the arrays it references to avoid TDZ errors)
export const defaultStoreRules: StoreRules = {
  id: 'store-rules-001',
  storeId: 'store-001',
  name: 'Default Store Rules',
  description: 'Standard scheduling rules for coffee shop operations',

  operatingHours: {
    monday: { open: '06:00', close: '21:00', closed: false },
    tuesday: { open: '06:00', close: '21:00', closed: false },
    wednesday: { open: '06:00', close: '21:00', closed: false },
    thursday: { open: '06:00', close: '21:00', closed: false },
    friday: { open: '06:00', close: '22:00', closed: false },
    saturday: { open: '07:00', close: '22:00', closed: false },
    sunday: { open: '07:00', close: '20:00', closed: false },
  },

  staffingRules: {
    minimumStaffPerShift: 3,
    minimumStaffDuringPeak: 5,
    minimumStaffDuringNormal: 4,
    minimumStaffDuringLow: 3,

    targetStaffDuringPeak: 5,
    targetStaffDuringNormal: 4,
    targetStaffDuringLow: 3,

    maximumStaffPerShift: 7,

    lowDemandMinimumStaff: 3,
    lowDemandMaxDurationHours: 2,

    alwaysRequireCashier: true,
    alwaysRequireBarista: true,
    openingRequiresSupervisor: true,
    closingRequiresSupervisor: true,
    closingMinimumStaff: 3,
  },

  hardConstraints: defaultHardConstraints,
  softPreferences: defaultSoftPreferences,

  schedulingPriorities: {
    roleCoverage: 30,        // Priority 1
    customerExperience: 25,  // Priority 2
    employeeWellbeing: 20,   // Priority 3
    hourBalancing: 15,       // Priority 4
    operationalEfficiency: 10, // Priority 5
  },

  breakRules: {
    minShiftLengthForBreak: 4,
    breakDurationUnder6Hours: 15,
    breakDurationOver6Hours: 30,
    breakDurationOver8Hours: 45,
    maxTimeBetweenBreaks: 5,
  },

  overtimeRules: {
    weeklyOvertimeThreshold: 40,
    dailyOvertimeThreshold: 8,
    overtimeMultiplier: 1.5,
    doubleTimeThreshold: 12,
    doubleTimeMultiplier: 2,
    requiresApproval: true,
    maxOvertimePerWeek: 10,
  },

  isActive: true,
  effectiveDate: '2024-01-01',
  updatedAt: new Date().toISOString(),
}

// Peak hours definition
export const peakHoursDefinition = {
  weekday: {
    morning: { start: '07:00', end: '09:30' },
    lunch: { start: '11:30', end: '13:30' },
    afternoon: { start: '15:00', end: '17:00' },
  },
  weekend: {
    morning: { start: '08:00', end: '11:00' },
    lunch: { start: '12:00', end: '14:00' },
    afternoon: { start: '15:00', end: '17:00' },
  },
}

// Demand level definitions
export const demandLevelStaffing = {
  peak: { minimum: 4, target: 5, maximum: 7 },
  high: { minimum: 4, target: 5, maximum: 6 },
  normal: { minimum: 3, target: 4, maximum: 5 },
  low: { minimum: 3, target: 3, maximum: 4 },
}
