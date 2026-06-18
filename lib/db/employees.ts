import { createClient } from '@/lib/supabase/client'
import type { DbEmployee, DbEmployeeInsert, DbEmployeeUpdate } from '@/lib/supabase/database.types'
import type { RealtimeChannel } from '@supabase/supabase-js'

// ============================================
// EMPLOYEE DATA ACCESS LAYER
// ============================================

export async function getEmployees(): Promise<DbEmployee[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .order('last_name', { ascending: true })
  
  if (error) {
    console.error('Error fetching employees:', error)
    throw error
  }
  
  return data || []
}

export async function getEmployeeById(id: string): Promise<DbEmployee | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('id', id)
    .single()
  
  if (error) {
    if (error.code === 'PGRST116') {
      return null // Not found
    }
    console.error('Error fetching employee:', error)
    throw error
  }
  
  return data
}

export async function getActiveEmployees(): Promise<DbEmployee[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('status', 'active')
    .order('last_name', { ascending: true })
  
  if (error) {
    console.error('Error fetching active employees:', error)
    throw error
  }
  
  return data || []
}

export async function getEmployeesByRole(role: string): Promise<DbEmployee[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('role', role)
    .order('last_name', { ascending: true })
  
  if (error) {
    console.error('Error fetching employees by role:', error)
    throw error
  }
  
  return data || []
}

export async function createEmployee(employee: DbEmployeeInsert): Promise<DbEmployee> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('employees')
    .insert(employee)
    .select()
    .single()
  
  if (error) {
    console.error('Error creating employee:', error)
    throw error
  }
  
  return data
}

export async function updateEmployee(id: string, updates: DbEmployeeUpdate): Promise<DbEmployee> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('employees')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  
  if (error) {
    console.error('Error updating employee:', error)
    throw error
  }
  
  return data
}

export async function deleteEmployee(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase
    .from('employees')
    .delete()
    .eq('id', id)
  
  if (error) {
    console.error('Error deleting employee:', error)
    throw error
  }
}

// ============================================
// REAL-TIME SUBSCRIPTIONS
// ============================================

export function subscribeToEmployees(
  callback: (payload: {
    eventType: 'INSERT' | 'UPDATE' | 'DELETE'
    new: DbEmployee | null
    old: Partial<DbEmployee> | null
  }) => void
): RealtimeChannel {
  const supabase = createClient()
  
  const channel = supabase
    .channel('employees-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'employees' },
      (payload) => {
        callback({
          eventType: payload.eventType as 'INSERT' | 'UPDATE' | 'DELETE',
          new: payload.new as DbEmployee | null,
          old: payload.old as Partial<DbEmployee> | null,
        })
      }
    )
    .subscribe()

  return channel
}

export function unsubscribe(channel: RealtimeChannel): void {
  const supabase = createClient()
  supabase.removeChannel(channel)
}

// ============================================
// BULK OPERATIONS
// ============================================

export async function bulkCreateEmployees(employees: DbEmployeeInsert[]): Promise<DbEmployee[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('employees')
    .insert(employees)
    .select()
  
  if (error) {
    console.error('Error bulk creating employees:', error)
    throw error
  }
  
  return data || []
}

export async function getEmployeeCount(): Promise<number> {
  const supabase = createClient()
  const { count, error } = await supabase
    .from('employees')
    .select('*', { count: 'exact', head: true })
  
  if (error) {
    console.error('Error counting employees:', error)
    throw error
  }
  
  return count || 0
}

// ============================================
// SCHEDULING ENGINE QUERIES
// ============================================

export async function getEmployeesWithOpenCapability(): Promise<DbEmployee[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('status', 'active')
    .eq('can_open', true)
    .order('reliability_score', { ascending: false })
  
  if (error) {
    console.error('Error fetching employees who can open:', error)
    throw error
  }
  
  return data || []
}

export async function getEmployeesWithCloseCapability(): Promise<DbEmployee[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('status', 'active')
    .eq('can_close', true)
    .order('reliability_score', { ascending: false })
  
  if (error) {
    console.error('Error fetching employees who can close:', error)
    throw error
  }
  
  return data || []
}

export async function getEmployeesForScheduling(): Promise<DbEmployee[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .in('status', ['active', 'training'])
    .order('operational_criticality', { ascending: false })
  
  if (error) {
    console.error('Error fetching employees for scheduling:', error)
    throw error
  }
  
  return data || []
}
