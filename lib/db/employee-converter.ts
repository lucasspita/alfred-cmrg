import type { DbEmployee } from '@/lib/supabase/database.types'
import type { Employee, SkillsMatrix, PerformanceScores, SchedulingPreferences, SchedulingRestrictions, DayPreference, DayOfWeek } from '@/lib/types/employee'

/**
 * Converts a database employee row to the application Employee type.
 * This allows existing components to work with Supabase data.
 */
export function dbEmployeeToEmployee(db: DbEmployee): Employee {
  // Convert weekly preferences from JSONB
  const weeklyPrefs = db.weekly_preferences as Record<string, { available: boolean; preferred_shifts: string[]; max_hours: number }> | null
  const defaultDayPref: DayPreference = { available: true, preferred_shifts: [], preferred_hours: null, max_hours: 8 }
  
  const weekly: Record<DayOfWeek, DayPreference> = {
    monday: weeklyPrefs?.monday ? { ...defaultDayPref, ...weeklyPrefs.monday } : defaultDayPref,
    tuesday: weeklyPrefs?.tuesday ? { ...defaultDayPref, ...weeklyPrefs.tuesday } : defaultDayPref,
    wednesday: weeklyPrefs?.wednesday ? { ...defaultDayPref, ...weeklyPrefs.wednesday } : defaultDayPref,
    thursday: weeklyPrefs?.thursday ? { ...defaultDayPref, ...weeklyPrefs.thursday } : defaultDayPref,
    friday: weeklyPrefs?.friday ? { ...defaultDayPref, ...weeklyPrefs.friday } : defaultDayPref,
    saturday: weeklyPrefs?.saturday ? { ...defaultDayPref, ...weeklyPrefs.saturday } : defaultDayPref,
    sunday: weeklyPrefs?.sunday ? { ...defaultDayPref, ...weeklyPrefs.sunday } : defaultDayPref,
  }

  // Convert performance details from JSONB
  const perfDetails = db.performance_details as {
    punctuality_rate?: number
    attendance_rate?: number
    coverage_rate?: number
    team_feedback_avg?: number
    avg_customer_rating?: number
    hours_last_7_days?: number
    hours_last_14_days?: number
    consecutive_days_worked?: number
    overtime_hours_this_month?: number
    compliments_received?: number
    complaints_received?: number
    upsell_success_rate?: number
    initiative_incidents?: number
    problems_resolved?: number
    training_sessions_led?: number
  } | null

  const skills: SkillsMatrix = {
    cash_register: db.skill_cash_register as 0 | 1 | 2 | 3 | 4 | 5,
    coffee_station: db.skill_coffee_station as 0 | 1 | 2 | 3 | 4 | 5,
    floor_service: db.skill_floor_service as 0 | 1 | 2 | 3 | 4 | 5,
    opening_procedures: db.skill_opening_procedures as 0 | 1 | 2 | 3 | 4 | 5,
    closing_procedures: db.skill_closing_procedures as 0 | 1 | 2 | 3 | 4 | 5,
    store_supervision: db.skill_store_supervision as 0 | 1 | 2 | 3 | 4 | 5,
    inventory_management: db.skill_inventory_management as 0 | 1 | 2 | 3 | 4 | 5,
    team_coordination: db.skill_team_coordination as 0 | 1 | 2 | 3 | 4 | 5,
    customer_service: db.skill_customer_service as 0 | 1 | 2 | 3 | 4 | 5,
    upselling: db.skill_upselling as 0 | 1 | 2 | 3 | 4 | 5,
    administrative_tasks: db.skill_administrative_tasks as 0 | 1 | 2 | 3 | 4 | 5,
    vendor_management: db.skill_vendor_management as 0 | 1 | 2 | 3 | 4 | 5,
  }

  // Convert 0-1 scale to 0-100 for existing components
  const reliabilityScore = Math.round(Number(db.reliability_score) * 100)
  const fatigueScore = Math.round(Number(db.fatigue_risk) * 100)
  const leadershipScore = Math.round(Number(db.leadership_score) * 100)
  const cxScore = Math.round(Number(db.customer_experience_score) * 100)

  const performance: PerformanceScores = {
    reliability: {
      score: reliabilityScore,
      punctuality_rate: perfDetails?.punctuality_rate ?? reliabilityScore,
      attendance_rate: perfDetails?.attendance_rate ?? reliabilityScore,
      coverage_rate: perfDetails?.coverage_rate ?? Math.round(Number(db.flexibility_score) * 100),
      last_updated: db.updated_at,
    },
    fatigue: {
      score: fatigueScore,
      hours_last_7_days: perfDetails?.hours_last_7_days ?? 0,
      hours_last_14_days: perfDetails?.hours_last_14_days ?? 0,
      consecutive_days_worked: perfDetails?.consecutive_days_worked ?? 0,
      hours_since_last_shift: 0,
      overtime_hours_this_month: perfDetails?.overtime_hours_this_month ?? 0,
      last_updated: db.updated_at,
    },
    leadership: {
      score: leadershipScore,
      team_feedback_avg: perfDetails?.team_feedback_avg ?? (leadershipScore / 20),
      initiative_incidents: perfDetails?.initiative_incidents ?? 0,
      problems_resolved: perfDetails?.problems_resolved ?? 0,
      training_sessions_led: perfDetails?.training_sessions_led ?? 0,
      last_updated: db.updated_at,
    },
    customer_experience: {
      score: cxScore,
      avg_customer_rating: perfDetails?.avg_customer_rating ?? (cxScore / 20),
      compliments_received: perfDetails?.compliments_received ?? 0,
      complaints_received: perfDetails?.complaints_received ?? 0,
      upsell_success_rate: perfDetails?.upsell_success_rate ?? 0,
      last_updated: db.updated_at,
    },
  }

  // Parse scheduling restrictions from JSONB if exists
  const schedulingRestrictionsJson = db.scheduling_restrictions as {
    unavailable_dates?: string[]
    recurring_unavailability?: { day: DayOfWeek; reason: string }[]
    cannot_work_shifts?: string[]
    cannot_lift_heavy?: boolean
    requires_seated_breaks?: boolean
    other_accommodations?: string[]
    certifications?: { name: string; expires: string | null; required_for: string[] }[]
  } | null

  const restrictions: SchedulingRestrictions = {
    unavailable_dates: schedulingRestrictionsJson?.unavailable_dates ?? [],
    recurring_unavailability: schedulingRestrictionsJson?.recurring_unavailability ?? [],
    max_hours_per_week: db.maximum_hours,
    max_hours_per_day: Math.min(db.maximum_hours, 12),
    min_break_duration: 30,
    required_days_off_per_week: 1,
    cannot_work_shifts: schedulingRestrictionsJson?.cannot_work_shifts ?? [],
    cannot_lift_heavy: schedulingRestrictionsJson?.cannot_lift_heavy ?? false,
    requires_seated_breaks: schedulingRestrictionsJson?.requires_seated_breaks ?? false,
    other_accommodations: schedulingRestrictionsJson?.other_accommodations ?? [],
    certifications: schedulingRestrictionsJson?.certifications ?? [],
  }

  // Compute preferred shift types from preferred_shift
  const preferredShiftTypes: ('opening' | 'mid' | 'closing' | 'split')[] = []
  if (db.preferred_shift) {
    preferredShiftTypes.push(db.preferred_shift as 'opening' | 'mid' | 'closing' | 'split')
  }
  // Also add shifts from weekly preferences
  Object.values(weeklyPrefs || {}).forEach((day) => {
    if (day?.preferred_shifts) {
      day.preferred_shifts.forEach((shift: string) => {
        if (!preferredShiftTypes.includes(shift as 'opening' | 'mid' | 'closing' | 'split')) {
          preferredShiftTypes.push(shift as 'opening' | 'mid' | 'closing' | 'split')
        }
      })
    }
  })

  const preferences: SchedulingPreferences = {
    weekly,
    preferred_weekly_hours: {
      min: db.minimum_hours,
      max: db.maximum_hours,
      ideal: db.ideal_hours,
    },
    preferred_shift_types: preferredShiftTypes.length > 0 ? preferredShiftTypes : ['mid'],
    prefers_consistent_schedule: !db.split_shift_allowed,
    max_consecutive_days: 5,
    min_hours_between_shifts: 10,
    preferred_coworkers: [],
    avoid_coworkers: [],
  }

  return {
    id: db.id,
    personal: {
      first_name: db.first_name,
      last_name: db.last_name,
      initials: db.initials,
      email: db.email,
      phone: db.phone || '',
      photo_url: db.photo_url ?? undefined,
      emergency_contact: {
        name: db.emergency_contact_name || '',
        relationship: db.emergency_contact_relationship || '',
        phone: db.emergency_contact_phone || '',
      },
    },
    employment: {
      role: db.role,
      status: db.status,
      hire_date: db.hire_date,
      hourly_rate: Number(db.hourly_rate),
      employment_type: db.employment_type,
      department: db.department || 'Operations',
    },
    skills,
    performance,
    preferences,
    restrictions,
    created_at: db.created_at,
    updated_at: db.updated_at,
  }
}

/**
 * Convert array of database employees to application Employee type
 */
export function dbEmployeesToEmployees(dbEmployees: DbEmployee[]): Employee[] {
  return dbEmployees.map(dbEmployeeToEmployee)
}
