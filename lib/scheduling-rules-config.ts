// ============================================
// DEFAULT SCHEDULING RULES CONFIGURATION
// ============================================

import { DayOfWeek } from "./types/employee"
import {
  SchedulingRulesConfig,
  DayCoverageConfig,
  TimePeriodCoverage,
  AdminTimeBlock,
  EmployeePriorityRanking,
  OperationalTask,
} from "./types/scheduling-rules"

// ============================================
// STORE HOURS
// ============================================

export const defaultStoreHours: SchedulingRulesConfig["store_hours"] = [
  { day: "monday", open: "06:00", close: "21:00", is_open: true },
  { day: "tuesday", open: "06:00", close: "21:00", is_open: true },
  { day: "wednesday", open: "06:00", close: "21:00", is_open: true },
  { day: "thursday", open: "06:00", close: "21:00", is_open: true },
  { day: "friday", open: "06:00", close: "22:00", is_open: true },
  { day: "saturday", open: "07:00", close: "22:00", is_open: true },
  { day: "sunday", open: "08:00", close: "20:00", is_open: true },
]

// ============================================
// COVERAGE TEMPLATES BY TIME PERIOD
// ============================================

const createOpeningPeriod = (startTime: string = "06:00"): TimePeriodCoverage => ({
  period_type: "opening",
  start_time: startTime,
  end_time: addHours(startTime, 2),
  roles: [
    { role: "opening_supervisor", min: 1, max: 1, priority: "required" },
    { role: "barista", min: 1, max: 1, priority: "required" },
    { role: "floor_staff", min: 1, max: 1, priority: "required" },
  ],
  notes: "Opening requires supervisor for cash drawer and equipment startup",
})

const createNormalPeriod = (startTime: string, endTime: string): TimePeriodCoverage => ({
  period_type: "normal",
  start_time: startTime,
  end_time: endTime,
  roles: [
    { role: "cashier", min: 1, max: 1, priority: "required" },
    { role: "barista", min: 1, max: 1, priority: "required" },
    { role: "floor_staff", min: 1, max: 2, priority: "required" },
  ],
})

const createPeakPeriod = (startTime: string, endTime: string): TimePeriodCoverage => ({
  period_type: "peak",
  start_time: startTime,
  end_time: endTime,
  roles: [
    { role: "cashier", min: 1, max: 1, priority: "required" },
    { role: "barista", min: 1, max: 2, priority: "required" },
    { role: "floor_staff", min: 2, max: 3, priority: "required" },
    { role: "senior_employee", min: 1, max: 1, priority: "preferred" },
  ],
  notes: "Peak hours require senior presence for quality control and customer experience",
})

const createClosingPeriod = (endTime: string = "21:00"): TimePeriodCoverage => ({
  period_type: "closing",
  start_time: subtractHours(endTime, 2),
  end_time: endTime,
  roles: [
    { role: "closing_supervisor", min: 1, max: 1, priority: "required" },
    { role: "barista", min: 1, max: 1, priority: "required" },
    { role: "floor_staff", min: 1, max: 1, priority: "required" },
  ],
  notes: "Closing requires supervisor for cash reconciliation and security",
})

// Helper functions
function addHours(time: string, hours: number): string {
  const [h, m] = time.split(":").map(Number)
  const newHour = (h + hours) % 24
  return `${newHour.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`
}

function subtractHours(time: string, hours: number): string {
  const [h, m] = time.split(":").map(Number)
  const newHour = (h - hours + 24) % 24
  return `${newHour.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`
}

// Weekday coverage template
const weekdayCoverage: DayCoverageConfig = {
  day: "monday", // Template, will be copied for each weekday
  is_weekend: false,
  periods: [
    createOpeningPeriod("06:00"),
    { // Morning normal
      period_type: "normal",
      start_time: "08:00",
      end_time: "11:00",
      roles: [
        { role: "cashier", min: 1, max: 1, priority: "required" },
        { role: "barista", min: 1, max: 1, priority: "required" },
        { role: "floor_staff", min: 1, max: 2, priority: "required" },
      ],
    },
    createPeakPeriod("11:00", "14:00"), // Lunch peak
    createNormalPeriod("14:00", "17:00"), // Afternoon
    createPeakPeriod("17:00", "19:00"), // Evening peak
    createNormalPeriod("19:00", "19:00"), // Evening wind-down
    createClosingPeriod("21:00"),
  ],
}

// Weekend coverage template (higher staffing)
const weekendCoverage: DayCoverageConfig = {
  day: "saturday", // Template
  is_weekend: true,
  periods: [
    createOpeningPeriod("07:00"),
    createPeakPeriod("09:00", "12:00"), // Morning brunch rush
    createPeakPeriod("12:00", "15:00"), // Lunch rush
    createNormalPeriod("15:00", "18:00"), // Afternoon
    createPeakPeriod("18:00", "20:00"), // Dinner rush
    createClosingPeriod("22:00"),
  ],
  special_requirements: ["Higher staffing for weekend crowds"],
}

export const defaultCoverageTemplates: DayCoverageConfig[] = [
  { ...weekdayCoverage, day: "monday" },
  { ...weekdayCoverage, day: "tuesday" },
  { ...weekdayCoverage, day: "wednesday" },
  { ...weekdayCoverage, day: "thursday" },
  { 
    ...weekdayCoverage, 
    day: "friday",
    periods: [
      ...weekdayCoverage.periods.slice(0, -1),
      createClosingPeriod("22:00"), // Friday closes later
    ],
  },
  { ...weekendCoverage, day: "saturday" },
  { 
    ...weekendCoverage, 
    day: "sunday",
    periods: [
      createOpeningPeriod("08:00"),
      createPeakPeriod("10:00", "13:00"), // Brunch rush
      createNormalPeriod("13:00", "17:00"), // Afternoon
      createClosingPeriod("20:00"), // Sunday closes early
    ],
  },
]

// ============================================
// EMPLOYEE PRIORITY RANKINGS
// ============================================

export const defaultEmployeePriorities: EmployeePriorityRanking[] = [
  {
    employee_id: "emp_laura", // Laura Pugliese - Barista principal / Cajera support
    opening_priority: 10,
    closing_priority: 8,
    weekend_rotation_group: "A",
    last_weekend_worked: "2024-01-13",
    weekends_worked_this_month: 2,
    reasons: {
      opening: [
        "Barista principal - referente en preparación",
        "Prefiere aperturas - muy confiable",
        "Excelente capacitación de nuevos empleados",
      ],
      closing: [
        "Domina procedimientos de cierre",
        "Confiable en manejo de caja",
      ],
    },
  },
  {
    employee_id: "emp_eduardo", // Eduardo Ance - Mozo
    opening_priority: 9,
    closing_priority: 6,
    weekend_rotation_group: "A",
    last_weekend_worked: "2024-01-06",
    weekends_worked_this_month: 1,
    reasons: {
      opening: [
        "Ideal para turnos matutinos",
        "Excelente relación con clientes regulares y mayores",
        "Conoce preferencias de clientes habituales",
      ],
      closing: [
        "Puede hacer cierres si es necesario",
        "Prefiere mañanas",
      ],
    },
  },
  {
    employee_id: "emp_natalia", // Natalia Viera - Cajera
    opening_priority: 9,
    closing_priority: 9,
    weekend_rotation_group: "B",
    last_weekend_worked: "2024-01-14",
    weekends_worked_this_month: 2,
    reasons: {
      opening: [
        "Líder de apertura y cierre",
        "Muy confiable para procedimientos",
        "Referente para nuevos empleados",
      ],
      closing: [
        "Muy precisa en cierres contables",
        "Manejo excelente de caja",
      ],
    },
  },
  {
    employee_id: "emp_eliana", // Eliana Ovejero - Cajera / Supervisión operativa
    opening_priority: 9,
    closing_priority: 10,
    weekend_rotation_group: "B",
    last_weekend_worked: null,
    weekends_worked_this_month: 0,
    reasons: {
      opening: [
        "Puede supervisar apertura",
        "Domina todos los procedimientos",
        "Muy precisa administrativamente",
      ],
      closing: [
        "Prefiere turnos de cierre",
        "Excelente en cierres contables",
        "Referente para tareas administrativas",
      ],
    },
  },
  {
    employee_id: "emp_dante", // Dante Villa - Mozo / Barista support
    opening_priority: 3,
    closing_priority: 8,
    weekend_rotation_group: "C",
    last_weekend_worked: "2024-01-07",
    weekends_worked_this_month: 1,
    reasons: {
      opening: [
        "Disponibilidad limitada en mañanas",
        "Estudia por las mañanas",
      ],
      closing: [
        "Prefiere turnos de tarde/cierre",
        "Buen desempeño en horarios pico de tarde",
        "Disponible para cierres",
      ],
    },
  },
      opening: [
        "Still in training - not ready for unsupervised opening",
        "Needs senior guidance",
      ],
      closing: [
        "Still learning closing procedures",
        "Requires supervision",
      ],
    },
  },
  {
    employee_id: "emp_008", // Marco Silva - Barista
    opening_priority: 7,
    closing_priority: 8,
    weekend_rotation_group: "A",
    last_weekend_worked: "2024-01-13",
    weekends_worked_this_month: 2,
    reasons: {
      opening: [
        "Strong espresso skills for morning rush",
        "Good equipment knowledge",
      ],
      closing: [
        "Evening availability",
        "Good closing experience",
        "Reliable for late shifts",
      ],
    },
  },
]

// ============================================
// ADMINISTRATIVE TIME BLOCKS
// ============================================

export const defaultAdminTasks: AdminTimeBlock[] = [
  {
    id: "admin_001",
    task_type: "weekly_inventory",
    title: "Weekly Inventory Count",
    description: "Count and reconcile all perishable goods, coffee beans, milk, and supplies",
    recurrence: {
      type: "weekly",
      day_of_week: "sunday",
      time: { start: "08:00", end: "10:00" },
    },
    required_staff: [
      { role: "shift_supervisor", count: 1, skills_preferred: ["inventory_management"] },
      { role: "any", count: 1 },
    ],
    blocks_regular_shift: false,
    active: true,
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "admin_002",
    task_type: "monthly_inventory",
    title: "Monthly Full Inventory",
    description: "Comprehensive inventory of all items including equipment, supplies, and merchandise",
    recurrence: {
      type: "last_day_of_month",
      day_of_week: "sunday",
      time: { start: "07:00", end: "11:00" },
    },
    required_staff: [
      { role: "store_manager", count: 1, skills_preferred: ["inventory_management"] },
      { role: "shift_supervisor", count: 1, skills_preferred: ["inventory_management"] },
      { role: "any", count: 2 },
    ],
    blocks_regular_shift: false,
    active: true,
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "admin_003",
    task_type: "equipment_maintenance",
    title: "Espresso Machine Deep Clean",
    description: "Weekly deep cleaning and maintenance of espresso machines",
    recurrence: {
      type: "weekly",
      day_of_week: "monday",
      time: { start: "06:00", end: "07:00" },
    },
    required_staff: [
      { role: "head_barista", count: 1, skills_preferred: ["espresso_machine_maintenance"] },
    ],
    blocks_regular_shift: false,
    active: true,
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "admin_004",
    task_type: "staff_meeting",
    title: "Weekly Staff Meeting",
    description: "Team meeting to discuss updates, training, and feedback",
    recurrence: {
      type: "weekly",
      day_of_week: "tuesday",
      time: { start: "15:00", end: "16:00" },
    },
    required_staff: [
      { role: "any", count: 0 }, // All available staff encouraged
    ],
    blocks_regular_shift: false,
    active: true,
    created_at: "2024-01-01T00:00:00Z",
  },
]

// ============================================
// OPERATIONAL TASKS (Inventory Schedule)
// ============================================

export const defaultOperationalTasks: OperationalTask[] = [
  {
    id: "op_001",
    type: "weekly_inventory",
    title: "Weekly Inventory Count",
    description: "Count and verify stock levels for perishables, coffee beans, milk, syrups, and daily supplies. Reconcile with POS sales data.",
    schedule: {
      recurrence: "weekly",
      day_of_week: "sunday",
      time: { start: "08:00", end: "10:00" },
    },
    required_roles: [
      { 
        role: "shift_supervisor", 
        count: 1, 
        required_skills: [
          { skill: "inventory_management", min_level: 3 },
        ],
      },
      { role: "any", count: 1 },
    ],
    is_active: true,
    last_completed: "2024-01-14",
    next_occurrence: "2024-01-21",
  },
  {
    id: "op_002",
    type: "monthly_inventory",
    title: "Monthly Full Inventory",
    description: "Comprehensive count of all inventory including equipment, merchandise, and bulk supplies. Generate variance report and reorder recommendations.",
    schedule: {
      recurrence: "monthly",
      week_of_month: "last",
      day_of_week: "sunday",
      time: { start: "07:00", end: "11:00" },
    },
    required_roles: [
      { 
        role: "store_manager", 
        count: 1,
        required_skills: [
          { skill: "inventory_management", min_level: 4 },
        ],
      },
      { 
        role: "shift_supervisor", 
        count: 1,
        required_skills: [
          { skill: "inventory_management", min_level: 3 },
        ],
      },
      { role: "any", count: 2 },
    ],
    is_active: true,
    last_completed: "2023-12-31",
    next_occurrence: "2024-01-28",
  },
]

// ============================================
// SPLIT SHIFT CONFIGURATION
// ============================================

export const defaultSplitShiftConfig: SchedulingRulesConfig["split_shifts"] = {
  enabled: true,
  min_gap_hours: 2,
  max_gap_hours: 4,
  max_total_hours: 10,
  eligible_roles: ["barista", "cashier", "head_barista"],
  requires_employee_consent: true,
}

// ============================================
// WEEKEND ROTATION CONFIGURATION
// ============================================

export const defaultWeekendRotation: SchedulingRulesConfig["weekend_rotation"] = {
  enabled: true,
  max_weekends_per_month: 2,
  fair_distribution: true,
}

// ============================================
// OPTIMIZATION WEIGHTS (ROLE-BASED)
// ============================================

export const defaultRoleBasedWeights: SchedulingRulesConfig["optimization_weights"] = {
  role_coverage: 0.25,        // Primary: ensure all required roles are filled
  peak_coverage: 0.20,        // Ensure peak hours have adequate staff
  employee_wellbeing: 0.15,   // Consider fatigue and preferences
  customer_experience: 0.15,  // High CX employees during busy times
  leadership_presence: 0.10,  // Leaders present during critical periods
  reliability: 0.10,          // Prioritize reliable employees
  fairness: 0.05,             // Fair distribution of hours
}

// ============================================
// COMPLETE DEFAULT CONFIGURATION
// ============================================

export const defaultSchedulingRulesConfig: SchedulingRulesConfig = {
  store_hours: defaultStoreHours,
  coverage_templates: defaultCoverageTemplates,
  employee_priorities: defaultEmployeePriorities,
  admin_tasks: defaultAdminTasks,
  split_shifts: defaultSplitShiftConfig,
  weekend_rotation: defaultWeekendRotation,
  optimization_weights: defaultRoleBasedWeights,
  updated_at: new Date().toISOString(),
  updated_by: "system",
}
