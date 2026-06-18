// ============================================
// DATABASE TYPES FOR SUPABASE
// Extended Employee Schema for Scheduling Engine
// ============================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type EmployeeRole = 
  | 'head_barista' 
  | 'barista' 
  | 'cashier' 
  | 'shift_supervisor' 
  | 'store_manager' 
  | 'trainee'

export type EmployeeStatus = 'active' | 'on_leave' | 'inactive' | 'training'

export type ShiftPreference = 'opening' | 'mid' | 'closing' | 'split' | null

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday' | null

export interface Database {
  public: {
    Tables: {
      employees: {
        Row: {
          id: string
          // Basic Info
          first_name: string
          last_name: string
          initials: string
          email: string
          phone: string | null
          photo_url: string | null
          // Emergency Contact
          emergency_contact_name: string | null
          emergency_contact_relationship: string | null
          emergency_contact_phone: string | null
          // Employment Info
          role: EmployeeRole
          status: EmployeeStatus
          hire_date: string
          hourly_rate: number
          employment_type: 'full_time' | 'part_time' | 'seasonal'
          department: string | null
          // Skills Matrix (0-5 scale) - Café Martínez Operational Skills
          skill_cash_register: number
          skill_coffee_station: number
          skill_floor_service: number
          skill_opening_procedures: number
          skill_closing_procedures: number
          skill_store_supervision: number
          skill_inventory_management: number
          skill_team_coordination: number
          skill_customer_service: number
          skill_upselling: number
          skill_administrative_tasks: number
          skill_vendor_management: number
          // Performance Metrics (0.0 - 1.0 scale)
          reliability_score: number
          fatigue_risk: number
          customer_experience_score: number
          leadership_score: number
          flexibility_score: number
          operational_criticality: number
          // Operational Capabilities
          can_open: boolean
          can_close: boolean
          can_manage_cash: boolean
          can_make_coffee: boolean
          can_work_floor: boolean
          can_supervise: boolean
          // Scheduling Preferences
          preferred_shift: ShiftPreference
          fixed_day_off: DayOfWeek
          split_shift_allowed: boolean
          max_split_shifts_per_week: number
          // Workload Configuration
          minimum_hours: number
          ideal_hours: number
          maximum_hours: number
          // Notes and Restrictions
          scheduling_notes: string | null
          operational_restrictions: string | null
          // Complex data as JSONB
          weekly_preferences: Json
          scheduling_restrictions: Json
          performance_details: Json
          // Metadata
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          first_name: string
          last_name: string
          initials: string
          email: string
          phone?: string | null
          photo_url?: string | null
          emergency_contact_name?: string | null
          emergency_contact_relationship?: string | null
          emergency_contact_phone?: string | null
          role: EmployeeRole
          status?: EmployeeStatus
          hire_date: string
          hourly_rate: number
          employment_type?: 'full_time' | 'part_time' | 'seasonal'
          department?: string | null
          skill_cash_register?: number
          skill_coffee_station?: number
          skill_floor_service?: number
          skill_opening_procedures?: number
          skill_closing_procedures?: number
          skill_store_supervision?: number
          skill_inventory_management?: number
          skill_team_coordination?: number
          skill_customer_service?: number
          skill_upselling?: number
          skill_administrative_tasks?: number
          skill_vendor_management?: number
          reliability_score?: number
          fatigue_risk?: number
          customer_experience_score?: number
          leadership_score?: number
          flexibility_score?: number
          operational_criticality?: number
          can_open?: boolean
          can_close?: boolean
          can_manage_cash?: boolean
          can_make_coffee?: boolean
          can_work_floor?: boolean
          can_supervise?: boolean
          preferred_shift?: ShiftPreference
          fixed_day_off?: DayOfWeek
          split_shift_allowed?: boolean
          max_split_shifts_per_week?: number
          minimum_hours?: number
          ideal_hours?: number
          maximum_hours?: number
          scheduling_notes?: string | null
          operational_restrictions?: string | null
          weekly_preferences?: Json
          scheduling_restrictions?: Json
          performance_details?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          first_name?: string
          last_name?: string
          initials?: string
          email?: string
          phone?: string | null
          photo_url?: string | null
          emergency_contact_name?: string | null
          emergency_contact_relationship?: string | null
          emergency_contact_phone?: string | null
          role?: EmployeeRole
          status?: EmployeeStatus
          hire_date?: string
          hourly_rate?: number
          employment_type?: 'full_time' | 'part_time' | 'seasonal'
          department?: string | null
          skill_cash_register?: number
          skill_coffee_station?: number
          skill_floor_service?: number
          skill_opening_procedures?: number
          skill_closing_procedures?: number
          skill_store_supervision?: number
          skill_inventory_management?: number
          skill_team_coordination?: number
          skill_customer_service?: number
          skill_upselling?: number
          skill_administrative_tasks?: number
          skill_vendor_management?: number
          reliability_score?: number
          fatigue_risk?: number
          customer_experience_score?: number
          leadership_score?: number
          flexibility_score?: number
          operational_criticality?: number
          can_open?: boolean
          can_close?: boolean
          can_manage_cash?: boolean
          can_make_coffee?: boolean
          can_work_floor?: boolean
          can_supervise?: boolean
          preferred_shift?: ShiftPreference
          fixed_day_off?: DayOfWeek
          split_shift_allowed?: boolean
          max_split_shifts_per_week?: number
          minimum_hours?: number
          ideal_hours?: number
          maximum_hours?: number
          scheduling_notes?: string | null
          operational_restrictions?: string | null
          weekly_preferences?: Json
          scheduling_restrictions?: Json
          performance_details?: Json
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      employee_role: EmployeeRole
      employee_status: EmployeeStatus
      shift_preference: ShiftPreference
      day_of_week: DayOfWeek
    }
  }
}

// Helper type for database employee row
export type DbEmployee = Database['public']['Tables']['employees']['Row']
export type DbEmployeeInsert = Database['public']['Tables']['employees']['Insert']
export type DbEmployeeUpdate = Database['public']['Tables']['employees']['Update']
