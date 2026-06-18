import { 
  Employee
} from "./types/employee"

// ============================================
// REAL EMPLOYEES - CAFÉ MARTÍNEZ RÍO GALLEGOS
// Master Data with Exact Workload Rules
// ============================================

export const realEmployees: Employee[] = [
  // ============================================
  // EDUARDO ANCE - Mozo / Barista support
  // ============================================
  {
    id: "emp_eduardo",
    personal: {
      first_name: "Eduardo",
      last_name: "Ance",
      initials: "EA",
      email: "eduardo.ance@cafemartinez.com",
      phone: "+54 2966 555-0101",
      photo_url: undefined,
      emergency_contact: {
        name: "Familia Ance",
        relationship: "Familia",
        phone: "+54 2966 555-0201"
      }
    },
    employment: {
      role: "barista", // Mozo
      secondary_role: "barista_support",
      status: "active",
      hire_date: "2019-06-15",
      hourly_rate: 2100.00,
      employment_type: "full_time",
      department: "Operaciones"
    },
    skills: {
      cash_register: 1, // Cannot manage cash
      coffee_station: 2, // Support/emergency only
      floor_service: 5, // Primary
      opening_procedures: 1, // Cannot open
      closing_procedures: 1, // Cannot close
      store_supervision: 1,
      inventory_management: 2,
      team_coordination: 2,
      customer_service: 5,
      upselling: 4,
      administrative_tasks: 1,
      vendor_management: 1
    },
    performance: {
      reliability: {
        score: 94,
        punctuality_rate: 96,
        attendance_rate: 97,
        coverage_rate: 85,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 35,
        hours_last_7_days: 38,
        hours_last_14_days: 76,
        consecutive_days_worked: 4,
        hours_since_last_shift: 16,
        overtime_hours_this_month: 2,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 45,
        team_feedback_avg: 4.2,
        initiative_incidents: 3,
        problems_resolved: 8,
        training_sessions_led: 0,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 97,
        avg_customer_rating: 4.9,
        compliments_received: 52,
        complaints_received: 1,
        upsell_success_rate: 38,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["opening"], preferred_hours: { start: "07:00", end: "14:00" }, max_hours: 8 },
        tuesday: { available: true, preferred_shifts: ["opening"], preferred_hours: { start: "07:00", end: "14:00" }, max_hours: 8 },
        wednesday: { available: true, preferred_shifts: ["opening"], preferred_hours: { start: "07:00", end: "14:00" }, max_hours: 8 },
        thursday: { available: true, preferred_shifts: ["opening"], preferred_hours: { start: "07:00", end: "14:00" }, max_hours: 8 },
        friday: { available: false, preferred_shifts: [], preferred_hours: null, max_hours: 0 }, // Fixed day off
        saturday: { available: true, preferred_shifts: ["opening"], preferred_hours: { start: "07:00", end: "14:00" }, max_hours: 8 },
        sunday: { available: true, preferred_shifts: ["opening"], preferred_hours: { start: "07:00", end: "14:00" }, max_hours: 8 }
      },
      preferred_weekly_hours: { min: 38, max: 48, ideal: 42 },
      preferred_shift_types: ["opening"],
      prefers_consistent_schedule: true,
      max_consecutive_days: 6,
      min_hours_between_shifts: 12,
      preferred_coworkers: [],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [
        { day: "friday", reason: "Día libre fijo" }
      ],
      max_hours_per_week: 48,
      max_hours_per_day: 8, // 7 continuous hours, can extend 1 extra hour if needed
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: ["closing"],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: ["Morning only availability", "Cannot open", "Cannot close", "Cannot manage cash"],
      certifications: []
    },
    operational: {
      can_open: false,
      can_close: false,
      can_manage_cash: false,
      can_supervise: false,
      coffee_station_level: "emergency", // support/emergency
      floor_service_level: "primary",
      split_shifts_allowed: false,
      max_split_shifts_per_week: 0
    },
    created_at: "2019-06-15T10:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },

  // ============================================
  // NATALIA VIERA - Cajera / Moza
  // ============================================
  {
    id: "emp_natalia",
    personal: {
      first_name: "Natalia",
      last_name: "Viera",
      initials: "NV",
      email: "natalia.viera@cafemartinez.com",
      phone: "+54 2966 555-0102",
      photo_url: undefined,
      emergency_contact: {
        name: "Familia Viera",
        relationship: "Familia",
        phone: "+54 2966 555-0202"
      }
    },
    employment: {
      role: "cashier", // Cajera
      secondary_role: "moza",
      status: "active",
      hire_date: "2020-02-10",
      hourly_rate: 2200.00,
      employment_type: "full_time",
      department: "Operaciones"
    },
    skills: {
      cash_register: 5, // Can manage cash
      coffee_station: 1, // Cannot work coffee station
      floor_service: 3, // Support
      opening_procedures: 5, // Can open
      closing_procedures: 5, // Can close
      store_supervision: 4, // Can supervise
      inventory_management: 4,
      team_coordination: 4,
      customer_service: 4,
      upselling: 3,
      administrative_tasks: 3,
      vendor_management: 2
    },
    performance: {
      reliability: {
        score: 92,
        punctuality_rate: 94,
        attendance_rate: 96,
        coverage_rate: 90,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 30,
        hours_last_7_days: 42,
        hours_last_14_days: 84,
        consecutive_days_worked: 5,
        hours_since_last_shift: 12,
        overtime_hours_this_month: 3,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 78,
        team_feedback_avg: 4.3,
        initiative_incidents: 6,
        problems_resolved: 15,
        training_sessions_led: 4,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 88,
        avg_customer_rating: 4.6,
        compliments_received: 28,
        complaints_received: 2,
        upsell_success_rate: 28,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        tuesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        wednesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        thursday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        friday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        saturday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        sunday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 }
      },
      preferred_weekly_hours: { min: 38, max: 48, ideal: 43 },
      preferred_shift_types: ["opening", "mid", "closing"],
      prefers_consistent_schedule: true,
      max_consecutive_days: 6,
      min_hours_between_shifts: 12,
      preferred_coworkers: [],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [],
      max_hours_per_week: 48,
      max_hours_per_day: 9,
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: [],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: ["Avoid split shifts"],
      certifications: []
    },
    operational: {
      can_open: true,
      can_close: true,
      can_manage_cash: true,
      can_supervise: true,
      coffee_station_level: "none",
      floor_service_level: "support",
      split_shifts_allowed: false, // Avoid split shifts
      max_split_shifts_per_week: 0
    },
    created_at: "2020-02-10T10:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },

  // ============================================
  // DANTE VILLA - Mozo / Barista support
  // ============================================
  {
    id: "emp_dante",
    personal: {
      first_name: "Dante",
      last_name: "Villa",
      initials: "DV",
      email: "dante.villa@cafemartinez.com",
      phone: "+54 2966 555-0103",
      photo_url: undefined,
      emergency_contact: {
        name: "Familia Villa",
        relationship: "Familia",
        phone: "+54 2966 555-0203"
      }
    },
    employment: {
      role: "barista", // Mozo
      secondary_role: "barista_support",
      status: "active",
      hire_date: "2022-08-01",
      hourly_rate: 1900.00,
      employment_type: "full_time",
      department: "Operaciones"
    },
    skills: {
      cash_register: 2, // Emergency only
      coffee_station: 3, // Support
      floor_service: 5, // Primary
      opening_procedures: 4, // Can open
      closing_procedures: 1, // Cannot close
      store_supervision: 2,
      inventory_management: 2,
      team_coordination: 2,
      customer_service: 4,
      upselling: 3,
      administrative_tasks: 1,
      vendor_management: 1
    },
    performance: {
      reliability: {
        score: 78,
        punctuality_rate: 75, // May arrive late due to nursing studies
        attendance_rate: 88,
        coverage_rate: 80,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 40,
        hours_last_7_days: 36,
        hours_last_14_days: 72,
        consecutive_days_worked: 4,
        hours_since_last_shift: 14,
        overtime_hours_this_month: 1,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 55,
        team_feedback_avg: 4.0,
        initiative_incidents: 2,
        problems_resolved: 5,
        training_sessions_led: 0,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 85,
        avg_customer_rating: 4.4,
        compliments_received: 18,
        complaints_received: 2,
        upsell_success_rate: 22,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "08:00", end: "18:00" }, max_hours: 10 },
        tuesday: { available: false, preferred_shifts: [], preferred_hours: null, max_hours: 0 }, // Day off
        wednesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        thursday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        friday: { available: true, preferred_shifts: ["opening"], preferred_hours: { start: "07:00", end: "14:00" }, max_hours: 7 }, // Morning until 14:00
        saturday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        sunday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 }
      },
      preferred_weekly_hours: { min: 38, max: 48, ideal: 43 },
      preferred_shift_types: ["opening", "mid"],
      prefers_consistent_schedule: false,
      max_consecutive_days: 6,
      min_hours_between_shifts: 10,
      preferred_coworkers: [],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [
        { day: "tuesday", reason: "Día libre fijo" }
      ],
      max_hours_per_week: 48,
      max_hours_per_day: 9,
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: ["closing"],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: ["Nursing studies - may arrive late or request permissions", "Monday 08:00-18:00 only", "Friday morning until 14:00 only"],
      certifications: []
    },
    operational: {
      can_open: true,
      can_close: false,
      can_manage_cash: false, // Emergency only
      can_supervise: false,
      coffee_station_level: "support",
      floor_service_level: "primary",
      split_shifts_allowed: true, // Secondary reinforcement - split shifts when availability allows
      max_split_shifts_per_week: 2,
      peak_reinforcement: {
        tier: "secondary",
        preferred_mode: "flexible",
        target_split_shifts_per_week: 1,
        max_split_shifts_per_week: 2,
      }
    },
    created_at: "2022-08-01T10:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },

  // ============================================
  // MARIANA ARMOA - Moza
  // ============================================
  {
    id: "emp_mariana",
    personal: {
      first_name: "Mariana",
      last_name: "Armoa",
      initials: "MA",
      email: "mariana.armoa@cafemartinez.com",
      phone: "+54 2966 555-0104",
      photo_url: undefined,
      emergency_contact: {
        name: "Familia Armoa",
        relationship: "Familia",
        phone: "+54 2966 555-0204"
      }
    },
    employment: {
      role: "barista", // Moza
      secondary_role: undefined,
      status: "active",
      hire_date: "2021-03-15",
      hourly_rate: 2000.00,
      employment_type: "full_time",
      department: "Operaciones"
    },
    skills: {
      cash_register: 1, // Cannot manage cash
      coffee_station: 1, // Emergency only
      floor_service: 5, // Primary
      opening_procedures: 1, // Cannot open
      closing_procedures: 1, // Cannot close
      store_supervision: 1,
      inventory_management: 2,
      team_coordination: 2,
      customer_service: 5, // Excellent customer experience
      upselling: 5,
      administrative_tasks: 1,
      vendor_management: 1
    },
    performance: {
      reliability: {
        score: 85,
        punctuality_rate: 90,
        attendance_rate: 92,
        coverage_rate: 82,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 45, // Mood/fatigue sensitive
        hours_last_7_days: 40,
        hours_last_14_days: 82,
        consecutive_days_worked: 5,
        hours_since_last_shift: 14,
        overtime_hours_this_month: 2,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 50,
        team_feedback_avg: 4.1,
        initiative_incidents: 3,
        problems_resolved: 6,
        training_sessions_led: 0,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 95,
        avg_customer_rating: 4.8,
        compliments_received: 45,
        complaints_received: 1,
        upsell_success_rate: 42,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        tuesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        wednesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        thursday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        friday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        saturday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        sunday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 }
      },
      preferred_weekly_hours: { min: 38, max: 48, ideal: 43 },
      preferred_shift_types: ["opening", "mid"],
      prefers_consistent_schedule: true,
      max_consecutive_days: 5, // Avoid saturation
      min_hours_between_shifts: 12,
      preferred_coworkers: [],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [],
      max_hours_per_week: 48,
      max_hours_per_day: 9,
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: [],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: ["Excellent customer experience", "Avoid saturation", "Mood/fatigue sensitive"],
      certifications: []
    },
    operational: {
      can_open: false,
      can_close: false,
      can_manage_cash: false,
      can_supervise: false,
      coffee_station_level: "emergency",
      floor_service_level: "primary",
      split_shifts_allowed: true,
      max_split_shifts_per_week: 3,
      peak_reinforcement: {
        tier: "primary",
        preferred_mode: "split",
        target_split_shifts_per_week: 3,
        max_split_shifts_per_week: 3,
      }
    },
    created_at: "2021-03-15T10:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },

  // ============================================
  // ELIANA OVEJERO - Cajera / Supervisión operativa
  // ============================================
  {
    id: "emp_eliana",
    personal: {
      first_name: "Eliana",
      last_name: "Ovejero",
      initials: "EO",
      email: "eliana.ovejero@cafemartinez.com",
      phone: "+54 2966 555-0105",
      photo_url: undefined,
      emergency_contact: {
        name: "Familia Ovejero",
        relationship: "Familia",
        phone: "+54 2966 555-0205"
      }
    },
    employment: {
      role: "shift_supervisor", // Cajera / Supervisión operativa
      secondary_role: "cashier",
      status: "active",
      hire_date: "2019-11-20",
      hourly_rate: 2300.00,
      employment_type: "full_time",
      department: "Operaciones"
    },
    skills: {
      cash_register: 5, // Best in cash register
      coffee_station: 1, // Cannot work coffee station
      floor_service: 3, // Support
      opening_procedures: 5, // Can open
      closing_procedures: 5, // Can close
      store_supervision: 5, // Can supervise
      inventory_management: 4,
      team_coordination: 4,
      customer_service: 4,
      upselling: 3,
      administrative_tasks: 4, // Can handle simple admin tasks
      vendor_management: 3
    },
    performance: {
      reliability: {
        score: 96,
        punctuality_rate: 98,
        attendance_rate: 98,
        coverage_rate: 95,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 25,
        hours_last_7_days: 42,
        hours_last_14_days: 85,
        consecutive_days_worked: 5,
        hours_since_last_shift: 14,
        overtime_hours_this_month: 4,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 88,
        team_feedback_avg: 4.6,
        initiative_incidents: 8,
        problems_resolved: 22,
        training_sessions_led: 6,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 90,
        avg_customer_rating: 4.7,
        compliments_received: 32,
        complaints_received: 1,
        upsell_success_rate: 30,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        tuesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        wednesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        thursday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        friday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        saturday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        sunday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 }
      },
      preferred_weekly_hours: { min: 38, max: 48, ideal: 43 },
      preferred_shift_types: ["opening", "mid", "closing"],
      prefers_consistent_schedule: true,
      max_consecutive_days: 6,
      min_hours_between_shifts: 12,
      preferred_coworkers: [],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [],
      max_hours_per_week: 48,
      max_hours_per_day: 9,
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: [],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: ["Best in cash register", "Can handle simple admin tasks", "Avoid split shifts"],
      certifications: []
    },
    operational: {
      can_open: true,
      can_close: true,
      can_manage_cash: true,
      can_supervise: true,
      coffee_station_level: "none",
      floor_service_level: "support",
      split_shifts_allowed: false, // Avoid split shifts
      max_split_shifts_per_week: 0
    },
    created_at: "2019-11-20T10:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },

  // ============================================
  // JOSUÉ ANCE - Mozo / Barista support
  // ============================================
  {
    id: "emp_josue",
    personal: {
      first_name: "Josué",
      last_name: "Ance",
      initials: "JA",
      email: "josue.ance@cafemartinez.com",
      phone: "+54 2966 555-0106",
      photo_url: undefined,
      emergency_contact: {
        name: "Familia Ance",
        relationship: "Familia",
        phone: "+54 2966 555-0206"
      }
    },
    employment: {
      role: "barista", // Mozo
      secondary_role: "barista_support",
      status: "active",
      hire_date: "2021-06-01",
      hourly_rate: 2000.00,
      employment_type: "full_time",
      department: "Operaciones"
    },
    skills: {
      cash_register: 1, // Cannot manage cash
      coffee_station: 3, // Support
      floor_service: 5, // Primary - excellent floor service
      opening_procedures: 1, // Cannot open
      closing_procedures: 1, // Cannot close
      store_supervision: 1,
      inventory_management: 2,
      team_coordination: 2,
      customer_service: 5, // Strong in busy shifts
      upselling: 4,
      administrative_tasks: 1,
      vendor_management: 1
    },
    performance: {
      reliability: {
        score: 88,
        punctuality_rate: 92,
        attendance_rate: 94,
        coverage_rate: 85,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 35,
        hours_last_7_days: 40,
        hours_last_14_days: 82,
        consecutive_days_worked: 5,
        hours_since_last_shift: 12,
        overtime_hours_this_month: 2,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 55,
        team_feedback_avg: 4.2,
        initiative_incidents: 4,
        problems_resolved: 8,
        training_sessions_led: 0,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 92,
        avg_customer_rating: 4.7,
        compliments_received: 38,
        complaints_received: 2,
        upsell_success_rate: 35,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        tuesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        wednesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        thursday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        friday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        saturday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        sunday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 }
      },
      preferred_weekly_hours: { min: 38, max: 48, ideal: 43 },
      preferred_shift_types: ["opening", "mid", "closing"],
      prefers_consistent_schedule: false,
      max_consecutive_days: 6,
      min_hours_between_shifts: 10,
      preferred_coworkers: [],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [],
      max_hours_per_week: 48,
      max_hours_per_day: 9,
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: [],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: ["Excellent floor service", "Strong in busy shifts"],
      certifications: []
    },
    operational: {
      can_open: false,
      can_close: false,
      can_manage_cash: false,
      can_supervise: false,
      coffee_station_level: "support",
      floor_service_level: "primary",
      split_shifts_allowed: true,
      max_split_shifts_per_week: 3,
      peak_reinforcement: {
        tier: "primary",
        preferred_mode: "split",
        target_split_shifts_per_week: 3,
        max_split_shifts_per_week: 3,
      }
    },
    created_at: "2021-06-01T10:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },

  // ============================================
  // MAURO GALLARDO - Encargado / Barista
  // ============================================
  {
    id: "emp_mauro",
    personal: {
      first_name: "Mauro",
      last_name: "Gallardo",
      initials: "MG",
      email: "mauro.gallardo@cafemartinez.com",
      phone: "+54 2966 555-0107",
      photo_url: undefined,
      emergency_contact: {
        name: "Familia Gallardo",
        relationship: "Familia",
        phone: "+54 2966 555-0207"
      }
    },
    employment: {
      role: "store_manager", // Encargado
      secondary_role: "barista",
      status: "active",
      hire_date: "2018-03-01",
      hourly_rate: 2800.00,
      employment_type: "full_time",
      department: "Operaciones"
    },
    skills: {
      cash_register: 5, // Can manage cash
      coffee_station: 5, // Primary
      floor_service: 2, // Occasional only
      opening_procedures: 5, // Can open (mainly weekends and Mondays)
      closing_procedures: 5, // Can close
      store_supervision: 5, // Can supervise
      inventory_management: 5,
      team_coordination: 5,
      customer_service: 4,
      upselling: 4,
      administrative_tasks: 4,
      vendor_management: 4
    },
    performance: {
      reliability: {
        score: 98,
        punctuality_rate: 99,
        attendance_rate: 99,
        coverage_rate: 98,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 30,
        hours_last_7_days: 42,
        hours_last_14_days: 85,
        consecutive_days_worked: 5,
        hours_since_last_shift: 14,
        overtime_hours_this_month: 3,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 95,
        team_feedback_avg: 4.8,
        initiative_incidents: 15,
        problems_resolved: 45,
        training_sessions_led: 12,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 90,
        avg_customer_rating: 4.7,
        compliments_received: 28,
        complaints_received: 1,
        upsell_success_rate: 32,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "07:00", end: "16:00" }, max_hours: 9 }, // Monday morning allowed
        tuesday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "12:00", end: "22:00" }, max_hours: 9 },
        wednesday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "12:00", end: "22:00" }, max_hours: 9 },
        thursday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "12:00", end: "22:00" }, max_hours: 9 },
        friday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "12:00", end: "22:00" }, max_hours: 9 },
        saturday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 }, // Weekend rotation
        sunday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 } // Weekend rotation
      },
      preferred_weekly_hours: { min: 38, max: 48, ideal: 43 },
      preferred_shift_types: ["mid", "closing"],
      prefers_consistent_schedule: true,
      max_consecutive_days: 6,
      min_hours_between_shifts: 12,
      preferred_coworkers: [],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [],
      max_hours_per_week: 48,
      max_hours_per_day: 9,
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: [],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: [
        "Preferred shift: Afternoon during weekdays",
        "Monday morning allowed",
        "Weekend rotation: works one weekend on, one weekend off",
        "Can open mainly weekends and Mondays",
        "Avoid overload",
        "Reduce weekday hours when working weekend",
        "Protected administrative/operational time: 4 to 8 hours per week"
      ],
      certifications: []
    },
    operational: {
      can_open: true, // Mainly weekends and Mondays
      can_close: true,
      can_manage_cash: true,
      can_supervise: true,
      coffee_station_level: "primary",
      floor_service_level: "occasional",
      split_shifts_allowed: false,
      max_split_shifts_per_week: 0,
      protected_admin_hours: { min: 4, max: 8 },
      weekend_rotation: true // Works one weekend on, one weekend off
    },
    created_at: "2018-03-01T10:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },

  // ============================================
  // LUCAS SPITALERI - Director
  // ============================================
  {
    id: "emp_lucas",
    personal: {
      first_name: "Lucas",
      last_name: "Spitaleri",
      initials: "LS",
      email: "lucas.spitaleri@cafemartinez.com",
      phone: "+54 2966 555-0110",
      photo_url: undefined,
      emergency_contact: {
        name: "Familia Spitaleri",
        relationship: "Familia",
        phone: "+54 2966 555-0210"
      }
    },
    employment: {
      role: "director",
      secondary_role: undefined,
      status: "active",
      hire_date: "2017-01-01",
      hourly_rate: 4000.00,
      employment_type: "full_time",
      department: "Dirección"
    },
    skills: {
      cash_register: 4, // Can manage cash up to 3 hours during peak periods
      coffee_station: 1, // Cannot work coffee station
      floor_service: 1, // Cannot work floor
      opening_procedures: 2, // Emergency only
      closing_procedures: 4, // Can close (especially Monday and Friday)
      store_supervision: 5, // Can supervise
      inventory_management: 5,
      team_coordination: 5,
      customer_service: 4,
      upselling: 3,
      administrative_tasks: 5,
      vendor_management: 5
    },
    performance: {
      reliability: {
        score: 95,
        punctuality_rate: 92,
        attendance_rate: 95,
        coverage_rate: 90,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 40,
        hours_last_7_days: 45,
        hours_last_14_days: 88,
        consecutive_days_worked: 5,
        hours_since_last_shift: 12,
        overtime_hours_this_month: 5,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 98,
        team_feedback_avg: 4.9,
        initiative_incidents: 25,
        problems_resolved: 60,
        training_sessions_led: 8,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 88,
        avg_customer_rating: 4.6,
        compliments_received: 20,
        complaints_received: 0,
        upsell_success_rate: 25,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "09:00", end: "22:00" }, max_hours: 10 },
        tuesday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "09:00", end: "18:00" }, max_hours: 9 },
        wednesday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "09:00", end: "18:00" }, max_hours: 9 },
        thursday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "09:00", end: "18:00" }, max_hours: 9 },
        friday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "09:00", end: "22:00" }, max_hours: 10 },
        saturday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "09:00", end: "18:00" }, max_hours: 9 }, // Weekend rotation with Mauro
        sunday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "09:00", end: "18:00" }, max_hours: 9 } // Weekend rotation with Mauro
      },
      preferred_weekly_hours: { min: 35, max: 48, ideal: 40 },
      preferred_shift_types: ["mid"],
      prefers_consistent_schedule: true,
      max_consecutive_days: 6,
      min_hours_between_shifts: 12,
      preferred_coworkers: [],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [],
      max_hours_per_week: 48,
      max_hours_per_day: 10,
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: [],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: [
        "Not a regular operational employee",
        "Preferably from 09:00 onward",
        "Can open: emergency only",
        "Can close: yes, especially Monday and Friday",
        "Can manage cash: up to 3 hours during peak periods",
        "Prioritize: direction, suppliers, HR, marketing, strategy",
        "Protected administrative time: minimum 12 hours per week"
      ],
      certifications: []
    },
    operational: {
      can_open: false, // Emergency only
      can_close: true, // Especially Monday and Friday
      can_manage_cash: true, // Up to 3 hours during peak periods
      can_supervise: true,
      coffee_station_level: "none",
      floor_service_level: "none",
      split_shifts_allowed: false,
      max_split_shifts_per_week: 0,
      protected_admin_hours: { min: 12, max: 16 },
      weekend_rotation: true, // Alternating with Mauro
      max_cash_hours_per_day: 3
    },
    created_at: "2017-01-01T10:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },

  // ============================================
  // GONZALO ESCALANTE - Mozo
  // ============================================
  {
    id: "emp_gonzalo",
    personal: {
      first_name: "Gonzalo",
      last_name: "Escalante",
      initials: "GE",
      email: "gonzalo.escalante@cafemartinez.com",
      phone: "+54 2966 555-0108",
      photo_url: undefined,
      emergency_contact: {
        name: "Familia Escalante",
        relationship: "Familia",
        phone: "+54 2966 555-0208"
      }
    },
    employment: {
      role: "barista", // Mozo
      secondary_role: undefined,
      status: "active",
      hire_date: "2023-01-10",
      hourly_rate: 1800.00,
      employment_type: "full_time",
      department: "Operaciones"
    },
    skills: {
      cash_register: 1, // Cannot manage cash
      coffee_station: 1, // Emergency / low traffic only
      floor_service: 5, // Primary
      opening_procedures: 1, // Cannot open
      closing_procedures: 1, // Cannot close
      store_supervision: 1,
      inventory_management: 2,
      team_coordination: 2,
      customer_service: 5, // Excellent customer service
      upselling: 4,
      administrative_tasks: 1,
      vendor_management: 1
    },
    performance: {
      reliability: {
        score: 90,
        punctuality_rate: 94,
        attendance_rate: 96,
        coverage_rate: 88,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 30,
        hours_last_7_days: 38,
        hours_last_14_days: 78,
        consecutive_days_worked: 4,
        hours_since_last_shift: 14,
        overtime_hours_this_month: 1,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 50,
        team_feedback_avg: 4.2,
        initiative_incidents: 3,
        problems_resolved: 5,
        training_sessions_led: 0,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 93,
        avg_customer_rating: 4.8,
        compliments_received: 35,
        complaints_received: 1,
        upsell_success_rate: 30,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        tuesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        wednesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        thursday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        friday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        saturday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        sunday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 }
      },
      preferred_weekly_hours: { min: 38, max: 48, ideal: 43 },
      preferred_shift_types: ["opening", "mid", "closing"],
      prefers_consistent_schedule: false,
      max_consecutive_days: 6,
      min_hours_between_shifts: 10,
      preferred_coworkers: [],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [],
      max_hours_per_week: 48,
      max_hours_per_day: 9,
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: [],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: ["Excellent customer service", "Good predisposition"],
      certifications: []
    },
    operational: {
      can_open: false,
      can_close: false,
      can_manage_cash: false,
      can_supervise: false,
      coffee_station_level: "emergency", // Low traffic only
      floor_service_level: "primary",
      split_shifts_allowed: true,
      max_split_shifts_per_week: 3,
      peak_reinforcement: {
        tier: "primary",
        preferred_mode: "split",
        target_split_shifts_per_week: 3,
        max_split_shifts_per_week: 3,
      }
    },
    created_at: "2023-01-10T10:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },

  // ============================================
  // LAURA PUGLIESE - Barista principal / Cajera support
  // ============================================
  {
    id: "emp_laura",
    personal: {
      first_name: "Laura",
      last_name: "Pugliese",
      initials: "LP",
      email: "laura.pugliese@cafemartinez.com",
      phone: "+54 2966 555-0109",
      photo_url: undefined,
      emergency_contact: {
        name: "Familia Pugliese",
        relationship: "Familia",
        phone: "+54 2966 555-0209"
      }
    },
    employment: {
      role: "head_barista", // Barista principal
      secondary_role: "cashier_support",
      status: "active",
      hire_date: "2018-09-15",
      hourly_rate: 2500.00,
      employment_type: "full_time",
      department: "Operaciones"
    },
    skills: {
      cash_register: 4, // Can manage cash (support)
      coffee_station: 5, // Primary - excellent performance
      floor_service: 3, // Support
      opening_procedures: 5, // Can open - trusted
      closing_procedures: 5, // Can close - trusted
      store_supervision: 4, // Can supervise
      inventory_management: 4,
      team_coordination: 4,
      customer_service: 5,
      upselling: 4,
      administrative_tasks: 3,
      vendor_management: 2
    },
    performance: {
      reliability: {
        score: 97,
        punctuality_rate: 98,
        attendance_rate: 99,
        coverage_rate: 96,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 28,
        hours_last_7_days: 42,
        hours_last_14_days: 85,
        consecutive_days_worked: 5,
        hours_since_last_shift: 14,
        overtime_hours_this_month: 4,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 85,
        team_feedback_avg: 4.7,
        initiative_incidents: 10,
        problems_resolved: 28,
        training_sessions_led: 8,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 94,
        avg_customer_rating: 4.8,
        compliments_received: 48,
        complaints_received: 1,
        upsell_success_rate: 36,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        tuesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        wednesday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        thursday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        friday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        saturday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 },
        sunday: { available: true, preferred_shifts: ["opening", "mid", "closing"], preferred_hours: { start: "07:00", end: "22:00" }, max_hours: 9 }
      },
      preferred_weekly_hours: { min: 38, max: 48, ideal: 43 },
      preferred_shift_types: ["opening", "mid", "closing"],
      prefers_consistent_schedule: true,
      max_consecutive_days: 6,
      min_hours_between_shifts: 12,
      preferred_coworkers: [],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [],
      max_hours_per_week: 48,
      max_hours_per_day: 9,
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: [],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: ["Excellent coffee station performance", "Trusted for openings and closings"],
      certifications: []
    },
    operational: {
      can_open: true,
      can_close: true,
      can_manage_cash: true,
      can_supervise: true,
      coffee_station_level: "primary",
      floor_service_level: "support",
      split_shifts_allowed: false,
      max_split_shifts_per_week: 0
    },
    created_at: "2018-09-15T10:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  }
]

// ============================================
// GLOBAL SCHEDULING RULES
// ============================================
export const globalSchedulingRules = {
  // Do not assign fixed Sunday off to Mauro or Laura by default
  noFixedSundayOff: ["emp_mauro", "emp_laura"],
  
  // Mauro has alternating weekend rotation with Lucas
  weekendRotation: {
    employees: ["emp_mauro", "emp_lucas"],
    pattern: "alternating" // One weekend on, one weekend off
  },
  
  // Closing requirements (21:00-22:00 mandatory every day)
  closing: {
    mandatory: true,
    timeRange: { start: "21:00", end: "22:00" },
    minimumEmployees: 3,
    requiresClosingSupervisor: true, // One closing supervisor
    requiresCoffeeStationCapable: true // One coffee station capable employee
  },
  
  // Sunday stock count
  sundayStockCount: {
    weekly: true,
    monthlyOnLastSunday: true
  },
  
  // Staffing targets
  staffingTargets: {
    peakHours: 5,
    normalHours: 4,
    lowDemand: {
      minimum: 3,
      maxDuration: 2 // hours
    }
  },
  
  // Mandatory coverage
  mandatoryCoverage: {
    cashier: true,
    coffeeStation: true
  },
  
  // Floor coordination
  floorCoordination: {
    canCoordinate: ["cashier", "supervisor", "manager"], // Not waiters
    cannotCoordinate: ["barista", "mozo", "moza"]
  }
}

// Helper function to calculate composite score
export function calculateRealCompositeScore(employee: Employee): number {
  const perf = employee.performance
  const weights = {
    reliability: 0.3,
    customerExperience: 0.25,
    leadership: 0.2,
    fatigue: 0.25 // Lower fatigue = higher score contribution
  }
  
  const fatigueContribution = (100 - perf.fatigue.score) // Invert fatigue score
  
  return Math.round(
    perf.reliability.score * weights.reliability +
    perf.customer_experience.score * weights.customerExperience +
    perf.leadership.score * weights.leadership +
    fatigueContribution * weights.fatigue
  )
}
