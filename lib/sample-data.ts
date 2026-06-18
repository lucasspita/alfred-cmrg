import { 
  Employee, 
  PeakHourData, 
  ShiftRequirement,
  DayOfWeek 
} from "./types/employee"

// ============================================
// SAMPLE EMPLOYEES WITH COMPLETE DATA
// ============================================

export const sampleEmployees: Employee[] = [
  {
    id: "emp_001",
    personal: {
      first_name: "Maria",
      last_name: "Santos",
      initials: "MS",
      email: "maria.santos@brewassist.com",
      phone: "+1 555-0101",
      photo_url: undefined,
      emergency_contact: {
        name: "Carlos Santos",
        relationship: "Spouse",
        phone: "+1 555-0201"
      }
    },
    employment: {
      role: "head_barista",
      status: "active",
      hire_date: "2021-03-15",
      hourly_rate: 22.50,
      employment_type: "full_time",
      department: "Operations"
    },
    skills: {
      espresso: 5,
      latte_art: 5,
      pour_over: 4,
      cold_brew: 4,
      espresso_machine_maintenance: 5,
      grinder_calibration: 5,
      pos_system: 4,
      conflict_resolution: 4,
      upselling: 4,
      product_knowledge: 5,
      inventory_management: 4,
      opening_procedures: 5,
      closing_procedures: 5,
      cash_handling: 4,
      training_others: 5,
      shift_management: 4,
      team_coordination: 4
    },
    performance: {
      reliability: {
        score: 95,
        punctuality_rate: 98,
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
        overtime_hours_this_month: 4,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 92,
        team_feedback_avg: 4.7,
        initiative_incidents: 12,
        problems_resolved: 28,
        training_sessions_led: 15,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 94,
        avg_customer_rating: 4.8,
        compliments_received: 45,
        complaints_received: 2,
        upsell_success_rate: 42,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "06:00", end: "15:00" }, max_hours: 8 },
        tuesday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "06:00", end: "15:00" }, max_hours: 8 },
        wednesday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "06:00", end: "15:00" }, max_hours: 8 },
        thursday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "06:00", end: "15:00" }, max_hours: 8 },
        friday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "06:00", end: "15:00" }, max_hours: 8 },
        saturday: { available: true, preferred_shifts: ["opening"], preferred_hours: { start: "07:00", end: "14:00" }, max_hours: 7 },
        sunday: { available: false, preferred_shifts: [], preferred_hours: null, max_hours: 0 }
      },
      preferred_weekly_hours: { min: 35, max: 40, ideal: 38 },
      preferred_shift_types: ["opening", "mid"],
      prefers_consistent_schedule: true,
      max_consecutive_days: 5,
      min_hours_between_shifts: 12,
      preferred_coworkers: ["emp_002", "emp_004"],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: ["2024-02-14", "2024-03-20"],
      recurring_unavailability: [
        { day: "sunday", reason: "Family day" }
      ],
      max_hours_per_week: 44,
      max_hours_per_day: 10,
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: [],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: [],
      certifications: [
        { name: "Food Handler", expires: "2025-06-15", required_for: ["food_prep"] },
        { name: "Barista Level 3", expires: null, required_for: ["espresso", "training"] }
      ]
    },
    created_at: "2021-03-15T10:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },
  {
    id: "emp_002",
    personal: {
      first_name: "Carlos",
      last_name: "Rodriguez",
      initials: "CR",
      email: "carlos.rodriguez@brewassist.com",
      phone: "+1 555-0102",
      emergency_contact: {
        name: "Elena Rodriguez",
        relationship: "Mother",
        phone: "+1 555-0202"
      }
    },
    employment: {
      role: "barista",
      status: "active",
      hire_date: "2022-08-01",
      hourly_rate: 18.00,
      employment_type: "full_time",
      department: "Operations"
    },
    skills: {
      espresso: 4,
      latte_art: 4,
      pour_over: 3,
      cold_brew: 4,
      espresso_machine_maintenance: 3,
      grinder_calibration: 3,
      pos_system: 4,
      conflict_resolution: 3,
      upselling: 4,
      product_knowledge: 4,
      inventory_management: 2,
      opening_procedures: 4,
      closing_procedures: 4,
      cash_handling: 4,
      training_others: 2,
      shift_management: 2,
      team_coordination: 3
    },
    performance: {
      reliability: {
        score: 88,
        punctuality_rate: 92,
        attendance_rate: 95,
        coverage_rate: 70,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 45,
        hours_last_7_days: 32,
        hours_last_14_days: 68,
        consecutive_days_worked: 3,
        hours_since_last_shift: 14,
        overtime_hours_this_month: 2,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 65,
        team_feedback_avg: 4.2,
        initiative_incidents: 5,
        problems_resolved: 8,
        training_sessions_led: 2,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 89,
        avg_customer_rating: 4.6,
        compliments_received: 28,
        complaints_received: 4,
        upsell_success_rate: 38,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "10:00", end: "19:00" }, max_hours: 9 },
        tuesday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "10:00", end: "19:00" }, max_hours: 9 },
        wednesday: { available: false, preferred_shifts: [], preferred_hours: null, max_hours: 0 },
        thursday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "10:00", end: "19:00" }, max_hours: 9 },
        friday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "10:00", end: "21:00" }, max_hours: 10 },
        saturday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "10:00", end: "21:00" }, max_hours: 10 },
        sunday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "10:00", end: "17:00" }, max_hours: 7 }
      },
      preferred_weekly_hours: { min: 30, max: 40, ideal: 36 },
      preferred_shift_types: ["mid", "closing"],
      prefers_consistent_schedule: false,
      max_consecutive_days: 6,
      min_hours_between_shifts: 10,
      preferred_coworkers: ["emp_001", "emp_003"],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [
        { day: "wednesday", reason: "College classes" }
      ],
      max_hours_per_week: 40,
      max_hours_per_day: 10,
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: [],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: [],
      certifications: [
        { name: "Food Handler", expires: "2025-08-01", required_for: ["food_prep"] }
      ]
    },
    created_at: "2022-08-01T09:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },
  {
    id: "emp_003",
    personal: {
      first_name: "Ana",
      last_name: "Lopez",
      initials: "AL",
      email: "ana.lopez@brewassist.com",
      phone: "+1 555-0103",
      emergency_contact: {
        name: "Miguel Lopez",
        relationship: "Brother",
        phone: "+1 555-0203"
      }
    },
    employment: {
      role: "barista",
      status: "active",
      hire_date: "2023-01-10",
      hourly_rate: 17.00,
      employment_type: "part_time",
      department: "Operations"
    },
    skills: {
      espresso: 3,
      latte_art: 3,
      pour_over: 2,
      cold_brew: 3,
      espresso_machine_maintenance: 1,
      grinder_calibration: 2,
      pos_system: 4,
      conflict_resolution: 4,
      upselling: 3,
      product_knowledge: 3,
      inventory_management: 1,
      opening_procedures: 3,
      closing_procedures: 3,
      cash_handling: 4,
      training_others: 1,
      shift_management: 1,
      team_coordination: 2
    },
    performance: {
      reliability: {
        score: 92,
        punctuality_rate: 96,
        attendance_rate: 98,
        coverage_rate: 60,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 25,
        hours_last_7_days: 20,
        hours_last_14_days: 42,
        consecutive_days_worked: 2,
        hours_since_last_shift: 48,
        overtime_hours_this_month: 0,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 45,
        team_feedback_avg: 4.0,
        initiative_incidents: 2,
        problems_resolved: 3,
        training_sessions_led: 0,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 96,
        avg_customer_rating: 4.9,
        compliments_received: 52,
        complaints_received: 1,
        upsell_success_rate: 28,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["opening"], preferred_hours: { start: "06:00", end: "12:00" }, max_hours: 6 },
        tuesday: { available: false, preferred_shifts: [], preferred_hours: null, max_hours: 0 },
        wednesday: { available: true, preferred_shifts: ["opening"], preferred_hours: { start: "06:00", end: "12:00" }, max_hours: 6 },
        thursday: { available: false, preferred_shifts: [], preferred_hours: null, max_hours: 0 },
        friday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "06:00", end: "14:00" }, max_hours: 8 },
        saturday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "07:00", end: "15:00" }, max_hours: 8 },
        sunday: { available: true, preferred_shifts: ["opening"], preferred_hours: { start: "08:00", end: "14:00" }, max_hours: 6 }
      },
      preferred_weekly_hours: { min: 20, max: 28, ideal: 24 },
      preferred_shift_types: ["opening", "mid"],
      prefers_consistent_schedule: true,
      max_consecutive_days: 4,
      min_hours_between_shifts: 12,
      preferred_coworkers: ["emp_002"],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: ["2024-02-20", "2024-02-21", "2024-02-22"],
      recurring_unavailability: [
        { day: "tuesday", reason: "University" },
        { day: "thursday", reason: "University" }
      ],
      max_hours_per_week: 28,
      max_hours_per_day: 8,
      min_break_duration: 30,
      required_days_off_per_week: 2,
      cannot_work_shifts: ["closing"],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: [],
      certifications: [
        { name: "Food Handler", expires: "2025-01-10", required_for: ["food_prep"] }
      ]
    },
    created_at: "2023-01-10T09:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },
  {
    id: "emp_004",
    personal: {
      first_name: "Luis",
      last_name: "Martinez",
      initials: "LM",
      email: "luis.martinez@brewassist.com",
      phone: "+1 555-0104",
      emergency_contact: {
        name: "Rosa Martinez",
        relationship: "Wife",
        phone: "+1 555-0204"
      }
    },
    employment: {
      role: "shift_supervisor",
      status: "active",
      hire_date: "2020-06-01",
      hourly_rate: 24.00,
      employment_type: "full_time",
      department: "Operations"
    },
    skills: {
      espresso: 4,
      latte_art: 3,
      pour_over: 3,
      cold_brew: 3,
      espresso_machine_maintenance: 4,
      grinder_calibration: 4,
      pos_system: 5,
      conflict_resolution: 5,
      upselling: 3,
      product_knowledge: 4,
      inventory_management: 5,
      opening_procedures: 5,
      closing_procedures: 5,
      cash_handling: 5,
      training_others: 4,
      shift_management: 5,
      team_coordination: 5
    },
    performance: {
      reliability: {
        score: 98,
        punctuality_rate: 99,
        attendance_rate: 99,
        coverage_rate: 95,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 50,
        hours_last_7_days: 42,
        hours_last_14_days: 84,
        consecutive_days_worked: 5,
        hours_since_last_shift: 12,
        overtime_hours_this_month: 8,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 96,
        team_feedback_avg: 4.9,
        initiative_incidents: 25,
        problems_resolved: 48,
        training_sessions_led: 30,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 85,
        avg_customer_rating: 4.4,
        compliments_received: 22,
        complaints_received: 5,
        upsell_success_rate: 25,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "06:00", end: "16:00" }, max_hours: 10 },
        tuesday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "06:00", end: "16:00" }, max_hours: 10 },
        wednesday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "06:00", end: "16:00" }, max_hours: 10 },
        thursday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "06:00", end: "16:00" }, max_hours: 10 },
        friday: { available: true, preferred_shifts: ["opening", "mid"], preferred_hours: { start: "06:00", end: "16:00" }, max_hours: 10 },
        saturday: { available: false, preferred_shifts: [], preferred_hours: null, max_hours: 0 },
        sunday: { available: false, preferred_shifts: [], preferred_hours: null, max_hours: 0 }
      },
      preferred_weekly_hours: { min: 40, max: 45, ideal: 42 },
      preferred_shift_types: ["opening", "mid"],
      prefers_consistent_schedule: true,
      max_consecutive_days: 5,
      min_hours_between_shifts: 10,
      preferred_coworkers: ["emp_001"],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [
        { day: "saturday", reason: "Family time" },
        { day: "sunday", reason: "Family time" }
      ],
      max_hours_per_week: 48,
      max_hours_per_day: 10,
      min_break_duration: 30,
      required_days_off_per_week: 2,
      cannot_work_shifts: [],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: [],
      certifications: [
        { name: "Food Handler", expires: "2025-06-01", required_for: ["food_prep"] },
        { name: "ServSafe Manager", expires: "2026-06-01", required_for: ["management"] },
        { name: "First Aid", expires: "2025-12-01", required_for: ["safety"] }
      ]
    },
    created_at: "2020-06-01T09:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },
  {
    id: "emp_005",
    personal: {
      first_name: "Sofia",
      last_name: "Perez",
      initials: "SP",
      email: "sofia.perez@brewassist.com",
      phone: "+1 555-0105",
      emergency_contact: {
        name: "Carmen Perez",
        relationship: "Mother",
        phone: "+1 555-0205"
      }
    },
    employment: {
      role: "barista",
      status: "on_leave",
      hire_date: "2023-05-15",
      hourly_rate: 17.50,
      employment_type: "full_time",
      department: "Operations"
    },
    skills: {
      espresso: 3,
      latte_art: 4,
      pour_over: 3,
      cold_brew: 3,
      espresso_machine_maintenance: 2,
      grinder_calibration: 2,
      pos_system: 3,
      conflict_resolution: 3,
      upselling: 5,
      product_knowledge: 4,
      inventory_management: 2,
      opening_procedures: 3,
      closing_procedures: 3,
      cash_handling: 3,
      training_others: 2,
      shift_management: 1,
      team_coordination: 2
    },
    performance: {
      reliability: {
        score: 78,
        punctuality_rate: 85,
        attendance_rate: 88,
        coverage_rate: 45,
        last_updated: "2024-01-10"
      },
      fatigue: {
        score: 0,
        hours_last_7_days: 0,
        hours_last_14_days: 0,
        consecutive_days_worked: 0,
        hours_since_last_shift: 168,
        overtime_hours_this_month: 0,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 52,
        team_feedback_avg: 3.8,
        initiative_incidents: 3,
        problems_resolved: 4,
        training_sessions_led: 1,
        last_updated: "2024-01-10"
      },
      customer_experience: {
        score: 91,
        avg_customer_rating: 4.7,
        compliments_received: 35,
        complaints_received: 3,
        upsell_success_rate: 52,
        last_updated: "2024-01-10"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "12:00", end: "21:00" }, max_hours: 9 },
        tuesday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "12:00", end: "21:00" }, max_hours: 9 },
        wednesday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "12:00", end: "21:00" }, max_hours: 9 },
        thursday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "12:00", end: "21:00" }, max_hours: 9 },
        friday: { available: true, preferred_shifts: ["closing"], preferred_hours: { start: "14:00", end: "22:00" }, max_hours: 8 },
        saturday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "12:00", end: "22:00" }, max_hours: 10 },
        sunday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "10:00", end: "18:00" }, max_hours: 8 }
      },
      preferred_weekly_hours: { min: 32, max: 40, ideal: 36 },
      preferred_shift_types: ["mid", "closing"],
      prefers_consistent_schedule: false,
      max_consecutive_days: 6,
      min_hours_between_shifts: 10,
      preferred_coworkers: [],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: ["2024-01-15", "2024-01-16", "2024-01-17", "2024-01-18", "2024-01-19", "2024-01-20", "2024-01-21"],
      recurring_unavailability: [],
      max_hours_per_week: 40,
      max_hours_per_day: 9,
      min_break_duration: 30,
      required_days_off_per_week: 1,
      cannot_work_shifts: [],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: [],
      certifications: [
        { name: "Food Handler", expires: "2025-05-15", required_for: ["food_prep"] }
      ]
    },
    created_at: "2023-05-15T09:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },
  {
    id: "emp_006",
    personal: {
      first_name: "Diego",
      last_name: "Fernandez",
      initials: "DF",
      email: "diego.fernandez@brewassist.com",
      phone: "+1 555-0106",
      emergency_contact: {
        name: "Laura Fernandez",
        relationship: "Sister",
        phone: "+1 555-0206"
      }
    },
    employment: {
      role: "cashier",
      status: "active",
      hire_date: "2023-09-01",
      hourly_rate: 16.00,
      employment_type: "part_time",
      department: "Operations"
    },
    skills: {
      espresso: 1,
      latte_art: 0,
      pour_over: 0,
      cold_brew: 1,
      espresso_machine_maintenance: 0,
      grinder_calibration: 0,
      pos_system: 5,
      conflict_resolution: 3,
      upselling: 4,
      product_knowledge: 3,
      inventory_management: 2,
      opening_procedures: 2,
      closing_procedures: 3,
      cash_handling: 5,
      training_others: 1,
      shift_management: 0,
      team_coordination: 2
    },
    performance: {
      reliability: {
        score: 85,
        punctuality_rate: 90,
        attendance_rate: 92,
        coverage_rate: 50,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 20,
        hours_last_7_days: 16,
        hours_last_14_days: 32,
        consecutive_days_worked: 2,
        hours_since_last_shift: 24,
        overtime_hours_this_month: 0,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 35,
        team_feedback_avg: 3.5,
        initiative_incidents: 1,
        problems_resolved: 2,
        training_sessions_led: 0,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 82,
        avg_customer_rating: 4.3,
        compliments_received: 12,
        complaints_received: 3,
        upsell_success_rate: 35,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: false, preferred_shifts: [], preferred_hours: null, max_hours: 0 },
        tuesday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "11:00", end: "17:00" }, max_hours: 6 },
        wednesday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "11:00", end: "17:00" }, max_hours: 6 },
        thursday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "11:00", end: "17:00" }, max_hours: 6 },
        friday: { available: true, preferred_shifts: ["mid", "closing"], preferred_hours: { start: "14:00", end: "21:00" }, max_hours: 7 },
        saturday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "10:00", end: "18:00" }, max_hours: 8 },
        sunday: { available: false, preferred_shifts: [], preferred_hours: null, max_hours: 0 }
      },
      preferred_weekly_hours: { min: 16, max: 24, ideal: 20 },
      preferred_shift_types: ["mid"],
      prefers_consistent_schedule: true,
      max_consecutive_days: 4,
      min_hours_between_shifts: 12,
      preferred_coworkers: [],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [
        { day: "monday", reason: "Other job" },
        { day: "sunday", reason: "Other job" }
      ],
      max_hours_per_week: 24,
      max_hours_per_day: 8,
      min_break_duration: 30,
      required_days_off_per_week: 2,
      cannot_work_shifts: ["opening"],
      cannot_lift_heavy: true,
      requires_seated_breaks: false,
      other_accommodations: ["Cannot lift items over 20 lbs"],
      certifications: [
        { name: "Food Handler", expires: "2025-09-01", required_for: ["food_prep"] }
      ]
    },
    created_at: "2023-09-01T09:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  },
  {
    id: "emp_007",
    personal: {
      first_name: "Isabella",
      last_name: "Morales",
      initials: "IM",
      email: "isabella.morales@brewassist.com",
      phone: "+1 555-0107",
      emergency_contact: {
        name: "Roberto Morales",
        relationship: "Father",
        phone: "+1 555-0207"
      }
    },
    employment: {
      role: "trainee",
      status: "training",
      hire_date: "2024-01-08",
      hourly_rate: 15.00,
      employment_type: "part_time",
      department: "Operations"
    },
    skills: {
      espresso: 1,
      latte_art: 0,
      pour_over: 0,
      cold_brew: 1,
      espresso_machine_maintenance: 0,
      grinder_calibration: 0,
      pos_system: 2,
      conflict_resolution: 2,
      upselling: 1,
      product_knowledge: 1,
      inventory_management: 0,
      opening_procedures: 0,
      closing_procedures: 0,
      cash_handling: 2,
      training_others: 0,
      shift_management: 0,
      team_coordination: 1
    },
    performance: {
      reliability: {
        score: 100,
        punctuality_rate: 100,
        attendance_rate: 100,
        coverage_rate: 0,
        last_updated: "2024-01-15"
      },
      fatigue: {
        score: 15,
        hours_last_7_days: 12,
        hours_last_14_days: 12,
        consecutive_days_worked: 2,
        hours_since_last_shift: 48,
        overtime_hours_this_month: 0,
        last_updated: "2024-01-15"
      },
      leadership: {
        score: 0,
        team_feedback_avg: 0,
        initiative_incidents: 0,
        problems_resolved: 0,
        training_sessions_led: 0,
        last_updated: "2024-01-15"
      },
      customer_experience: {
        score: 0,
        avg_customer_rating: 0,
        compliments_received: 0,
        complaints_received: 0,
        upsell_success_rate: 0,
        last_updated: "2024-01-15"
      }
    },
    preferences: {
      weekly: {
        monday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "10:00", end: "16:00" }, max_hours: 6 },
        tuesday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "10:00", end: "16:00" }, max_hours: 6 },
        wednesday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "10:00", end: "16:00" }, max_hours: 6 },
        thursday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "10:00", end: "16:00" }, max_hours: 6 },
        friday: { available: true, preferred_shifts: ["mid"], preferred_hours: { start: "10:00", end: "16:00" }, max_hours: 6 },
        saturday: { available: false, preferred_shifts: [], preferred_hours: null, max_hours: 0 },
        sunday: { available: false, preferred_shifts: [], preferred_hours: null, max_hours: 0 }
      },
      preferred_weekly_hours: { min: 16, max: 24, ideal: 20 },
      preferred_shift_types: ["mid"],
      prefers_consistent_schedule: true,
      max_consecutive_days: 5,
      min_hours_between_shifts: 12,
      preferred_coworkers: ["emp_001"],
      avoid_coworkers: []
    },
    restrictions: {
      unavailable_dates: [],
      recurring_unavailability: [
        { day: "saturday", reason: "School" },
        { day: "sunday", reason: "School" }
      ],
      max_hours_per_week: 24,
      max_hours_per_day: 6,
      min_break_duration: 30,
      required_days_off_per_week: 2,
      cannot_work_shifts: ["opening", "closing"],
      cannot_lift_heavy: false,
      requires_seated_breaks: false,
      other_accommodations: ["Must be supervised by senior staff"],
      certifications: []
    },
    created_at: "2024-01-08T09:00:00Z",
    updated_at: "2024-01-15T14:30:00Z"
  }
]

// ============================================
// PEAK HOURS DATA BY DAY
// ============================================

export const peakHoursData: PeakHourData[] = [
  {
    day: "monday",
    hours: [
      { hour: 6, demand_level: "medium", avg_customers: 25, avg_transactions: 22 },
      { hour: 7, demand_level: "peak", avg_customers: 85, avg_transactions: 75 },
      { hour: 8, demand_level: "peak", avg_customers: 95, avg_transactions: 88 },
      { hour: 9, demand_level: "high", avg_customers: 60, avg_transactions: 52 },
      { hour: 10, demand_level: "medium", avg_customers: 35, avg_transactions: 30 },
      { hour: 11, demand_level: "medium", avg_customers: 40, avg_transactions: 35 },
      { hour: 12, demand_level: "high", avg_customers: 70, avg_transactions: 62 },
      { hour: 13, demand_level: "high", avg_customers: 65, avg_transactions: 58 },
      { hour: 14, demand_level: "medium", avg_customers: 40, avg_transactions: 35 },
      { hour: 15, demand_level: "medium", avg_customers: 45, avg_transactions: 40 },
      { hour: 16, demand_level: "medium", avg_customers: 38, avg_transactions: 33 },
      { hour: 17, demand_level: "high", avg_customers: 55, avg_transactions: 48 },
      { hour: 18, demand_level: "medium", avg_customers: 35, avg_transactions: 30 },
      { hour: 19, demand_level: "low", avg_customers: 20, avg_transactions: 18 },
      { hour: 20, demand_level: "low", avg_customers: 15, avg_transactions: 12 },
      { hour: 21, demand_level: "low", avg_customers: 10, avg_transactions: 8 }
    ]
  },
  {
    day: "tuesday",
    hours: [
      { hour: 6, demand_level: "medium", avg_customers: 22, avg_transactions: 20 },
      { hour: 7, demand_level: "high", avg_customers: 75, avg_transactions: 68 },
      { hour: 8, demand_level: "peak", avg_customers: 90, avg_transactions: 82 },
      { hour: 9, demand_level: "high", avg_customers: 55, avg_transactions: 48 },
      { hour: 10, demand_level: "medium", avg_customers: 32, avg_transactions: 28 },
      { hour: 11, demand_level: "medium", avg_customers: 38, avg_transactions: 33 },
      { hour: 12, demand_level: "high", avg_customers: 68, avg_transactions: 60 },
      { hour: 13, demand_level: "high", avg_customers: 62, avg_transactions: 55 },
      { hour: 14, demand_level: "medium", avg_customers: 38, avg_transactions: 33 },
      { hour: 15, demand_level: "medium", avg_customers: 42, avg_transactions: 37 },
      { hour: 16, demand_level: "medium", avg_customers: 35, avg_transactions: 30 },
      { hour: 17, demand_level: "high", avg_customers: 52, avg_transactions: 45 },
      { hour: 18, demand_level: "medium", avg_customers: 32, avg_transactions: 28 },
      { hour: 19, demand_level: "low", avg_customers: 18, avg_transactions: 15 },
      { hour: 20, demand_level: "low", avg_customers: 12, avg_transactions: 10 },
      { hour: 21, demand_level: "low", avg_customers: 8, avg_transactions: 6 }
    ]
  },
  {
    day: "wednesday",
    hours: [
      { hour: 6, demand_level: "medium", avg_customers: 24, avg_transactions: 21 },
      { hour: 7, demand_level: "high", avg_customers: 78, avg_transactions: 70 },
      { hour: 8, demand_level: "peak", avg_customers: 88, avg_transactions: 80 },
      { hour: 9, demand_level: "high", avg_customers: 58, avg_transactions: 50 },
      { hour: 10, demand_level: "medium", avg_customers: 34, avg_transactions: 30 },
      { hour: 11, demand_level: "medium", avg_customers: 40, avg_transactions: 35 },
      { hour: 12, demand_level: "high", avg_customers: 72, avg_transactions: 64 },
      { hour: 13, demand_level: "high", avg_customers: 66, avg_transactions: 58 },
      { hour: 14, demand_level: "medium", avg_customers: 42, avg_transactions: 37 },
      { hour: 15, demand_level: "medium", avg_customers: 48, avg_transactions: 42 },
      { hour: 16, demand_level: "medium", avg_customers: 40, avg_transactions: 35 },
      { hour: 17, demand_level: "high", avg_customers: 58, avg_transactions: 50 },
      { hour: 18, demand_level: "medium", avg_customers: 38, avg_transactions: 33 },
      { hour: 19, demand_level: "low", avg_customers: 22, avg_transactions: 19 },
      { hour: 20, demand_level: "low", avg_customers: 14, avg_transactions: 11 },
      { hour: 21, demand_level: "low", avg_customers: 9, avg_transactions: 7 }
    ]
  },
  {
    day: "thursday",
    hours: [
      { hour: 6, demand_level: "medium", avg_customers: 26, avg_transactions: 23 },
      { hour: 7, demand_level: "peak", avg_customers: 82, avg_transactions: 74 },
      { hour: 8, demand_level: "peak", avg_customers: 92, avg_transactions: 85 },
      { hour: 9, demand_level: "high", avg_customers: 62, avg_transactions: 54 },
      { hour: 10, demand_level: "medium", avg_customers: 36, avg_transactions: 32 },
      { hour: 11, demand_level: "medium", avg_customers: 42, avg_transactions: 37 },
      { hour: 12, demand_level: "high", avg_customers: 75, avg_transactions: 68 },
      { hour: 13, demand_level: "high", avg_customers: 70, avg_transactions: 62 },
      { hour: 14, demand_level: "medium", avg_customers: 44, avg_transactions: 39 },
      { hour: 15, demand_level: "medium", avg_customers: 50, avg_transactions: 44 },
      { hour: 16, demand_level: "medium", avg_customers: 42, avg_transactions: 37 },
      { hour: 17, demand_level: "high", avg_customers: 60, avg_transactions: 52 },
      { hour: 18, demand_level: "medium", avg_customers: 40, avg_transactions: 35 },
      { hour: 19, demand_level: "medium", avg_customers: 28, avg_transactions: 24 },
      { hour: 20, demand_level: "low", avg_customers: 16, avg_transactions: 13 },
      { hour: 21, demand_level: "low", avg_customers: 10, avg_transactions: 8 }
    ]
  },
  {
    day: "friday",
    hours: [
      { hour: 6, demand_level: "medium", avg_customers: 28, avg_transactions: 25 },
      { hour: 7, demand_level: "peak", avg_customers: 88, avg_transactions: 80 },
      { hour: 8, demand_level: "peak", avg_customers: 98, avg_transactions: 90 },
      { hour: 9, demand_level: "high", avg_customers: 68, avg_transactions: 60 },
      { hour: 10, demand_level: "medium", avg_customers: 42, avg_transactions: 37 },
      { hour: 11, demand_level: "medium", avg_customers: 48, avg_transactions: 42 },
      { hour: 12, demand_level: "high", avg_customers: 78, avg_transactions: 70 },
      { hour: 13, demand_level: "high", avg_customers: 74, avg_transactions: 66 },
      { hour: 14, demand_level: "high", avg_customers: 55, avg_transactions: 48 },
      { hour: 15, demand_level: "high", avg_customers: 58, avg_transactions: 50 },
      { hour: 16, demand_level: "high", avg_customers: 52, avg_transactions: 45 },
      { hour: 17, demand_level: "high", avg_customers: 65, avg_transactions: 58 },
      { hour: 18, demand_level: "high", avg_customers: 55, avg_transactions: 48 },
      { hour: 19, demand_level: "medium", avg_customers: 40, avg_transactions: 35 },
      { hour: 20, demand_level: "medium", avg_customers: 28, avg_transactions: 24 },
      { hour: 21, demand_level: "low", avg_customers: 18, avg_transactions: 15 }
    ]
  },
  {
    day: "saturday",
    hours: [
      { hour: 7, demand_level: "medium", avg_customers: 35, avg_transactions: 30 },
      { hour: 8, demand_level: "high", avg_customers: 65, avg_transactions: 58 },
      { hour: 9, demand_level: "peak", avg_customers: 95, avg_transactions: 88 },
      { hour: 10, demand_level: "peak", avg_customers: 105, avg_transactions: 95 },
      { hour: 11, demand_level: "peak", avg_customers: 98, avg_transactions: 90 },
      { hour: 12, demand_level: "high", avg_customers: 85, avg_transactions: 78 },
      { hour: 13, demand_level: "high", avg_customers: 80, avg_transactions: 72 },
      { hour: 14, demand_level: "high", avg_customers: 75, avg_transactions: 68 },
      { hour: 15, demand_level: "high", avg_customers: 70, avg_transactions: 62 },
      { hour: 16, demand_level: "medium", avg_customers: 55, avg_transactions: 48 },
      { hour: 17, demand_level: "medium", avg_customers: 48, avg_transactions: 42 },
      { hour: 18, demand_level: "medium", avg_customers: 42, avg_transactions: 37 },
      { hour: 19, demand_level: "medium", avg_customers: 35, avg_transactions: 30 },
      { hour: 20, demand_level: "low", avg_customers: 22, avg_transactions: 19 },
      { hour: 21, demand_level: "low", avg_customers: 15, avg_transactions: 12 }
    ]
  },
  {
    day: "sunday",
    hours: [
      { hour: 8, demand_level: "medium", avg_customers: 30, avg_transactions: 26 },
      { hour: 9, demand_level: "high", avg_customers: 58, avg_transactions: 50 },
      { hour: 10, demand_level: "peak", avg_customers: 85, avg_transactions: 78 },
      { hour: 11, demand_level: "peak", avg_customers: 92, avg_transactions: 85 },
      { hour: 12, demand_level: "high", avg_customers: 78, avg_transactions: 70 },
      { hour: 13, demand_level: "high", avg_customers: 72, avg_transactions: 65 },
      { hour: 14, demand_level: "high", avg_customers: 65, avg_transactions: 58 },
      { hour: 15, demand_level: "medium", avg_customers: 52, avg_transactions: 45 },
      { hour: 16, demand_level: "medium", avg_customers: 42, avg_transactions: 37 },
      { hour: 17, demand_level: "low", avg_customers: 28, avg_transactions: 24 },
      { hour: 18, demand_level: "low", avg_customers: 18, avg_transactions: 15 }
    ]
  }
]

// ============================================
// SAMPLE SHIFT REQUIREMENTS
// ============================================

export const sampleShiftRequirements: ShiftRequirement[] = [
  {
    date: "2024-01-22",
    shift_type: "opening",
    start_time: "06:00",
    end_time: "14:00",
    min_staff: 2,
    ideal_staff: 3,
    required_roles: [
      { role: "head_barista", min_count: 1 },
      { role: "barista", min_count: 1 }
    ],
    required_skills: [
      { skill: "opening_procedures", min_level: 4, count: 1 },
      { skill: "espresso", min_level: 3, count: 2 }
    ],
    requires_leadership: true,
    expected_demand: "peak"
  },
  {
    date: "2024-01-22",
    shift_type: "mid",
    start_time: "10:00",
    end_time: "18:00",
    min_staff: 3,
    ideal_staff: 4,
    required_roles: [
      { role: "barista", min_count: 2 },
      { role: "cashier", min_count: 1 }
    ],
    required_skills: [
      { skill: "espresso", min_level: 3, count: 2 },
      { skill: "pos_system", min_level: 3, count: 1 }
    ],
    requires_leadership: false,
    expected_demand: "high"
  },
  {
    date: "2024-01-22",
    shift_type: "closing",
    start_time: "14:00",
    end_time: "22:00",
    min_staff: 2,
    ideal_staff: 3,
    required_roles: [
      { role: "shift_supervisor", min_count: 1 },
      { role: "barista", min_count: 1 }
    ],
    required_skills: [
      { skill: "closing_procedures", min_level: 4, count: 1 },
      { skill: "cash_handling", min_level: 4, count: 1 }
    ],
    requires_leadership: true,
    expected_demand: "medium"
  }
]

// ============================================
// DEFAULT OPTIMIZATION WEIGHTS
// ============================================

export const defaultOptimizationWeights = {
  peak_coverage: 0.20,
  employee_wellbeing: 0.20,
  customer_experience: 0.15,
  role_coverage: 0.15,
  leadership_presence: 0.15,
  skill_coverage: 0.10,
  fairness: 0.05
}

// Helper function to get employee by ID
export function getEmployeeById(id: string): Employee | undefined {
  return sampleEmployees.find(emp => emp.id === id)
}

// Helper function to get active employees
export function getActiveEmployees(): Employee[] {
  return sampleEmployees.filter(emp => emp.employment.status === "active")
}

// Helper function to calculate composite score
export function calculateCompositeScore(employee: Employee): number {
  const { reliability, leadership, customer_experience } = employee.performance
  const fatigueInverse = 100 - employee.performance.fatigue.score
  
  return Math.round(
    (reliability.score * 0.30) +
    (fatigueInverse * 0.20) +
    (leadership.score * 0.25) +
    (customer_experience.score * 0.25)
  )
}

// Helper to get peak hours for a specific day
export function getPeakHoursForDay(day: DayOfWeek): PeakHourData | undefined {
  return peakHoursData.find(d => d.day === day)
}
