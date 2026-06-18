"use client"

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { dbEmployeesToEmployees } from '@/lib/db/employee-converter'
import type { Employee } from '@/lib/types/employee'
import type { DbEmployee } from '@/lib/supabase/database.types'
import type { RealtimeChannel } from '@supabase/supabase-js'

interface UseEmployeesOptions {
  /** Enable real-time updates */
  realtime?: boolean
  /** Filter by status */
  status?: 'active' | 'on_leave' | 'inactive' | 'training'
  /** Filter by role */
  role?: string
}

interface UseEmployeesResult {
  employees: Employee[]
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

/**
 * Hook to fetch employees from Supabase with optional real-time updates.
 * Returns data in the application Employee type format.
 */
export function useEmployees(options: UseEmployeesOptions = {}): UseEmployeesResult {
  const { realtime = false, status, role } = options
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const supabase = createClient()
      let query = supabase
        .from('employees')
        .select('*')
        .order('last_name', { ascending: true })
      
      if (status) {
        query = query.eq('status', status)
      }
      
      if (role) {
        query = query.eq('role', role)
      }
      
      const { data, error: fetchError } = await query
      
      if (fetchError) {
        throw fetchError
      }
      
      const converted = dbEmployeesToEmployees(data as DbEmployee[] || [])
      setEmployees(converted)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch employees'))
    } finally {
      setLoading(false)
    }
  }, [status, role])

  useEffect(() => {
    fetchEmployees()
  }, [fetchEmployees])

  useEffect(() => {
    if (!realtime) return

    const supabase = createClient()
    let channel: RealtimeChannel | null = null

    const setupSubscription = () => {
      channel = supabase
        .channel('employees-realtime')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'employees' },
          () => {
            // Refetch on any change to keep data consistent
            fetchEmployees()
          }
        )
        .subscribe()
    }

    setupSubscription()

    return () => {
      if (channel) {
        supabase.removeChannel(channel)
      }
    }
  }, [realtime, fetchEmployees])

  return {
    employees,
    loading,
    error,
    refetch: fetchEmployees,
  }
}

/**
 * Hook to fetch a single employee by ID
 */
export function useEmployee(id: string | null) {
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchEmployee = useCallback(async () => {
    if (!id) {
      setEmployee(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const supabase = createClient()
      const { data, error: fetchError } = await supabase
        .from('employees')
        .select('*')
        .eq('id', id)
        .single()
      
      if (fetchError) {
        if (fetchError.code === 'PGRST116') {
          setEmployee(null)
          return
        }
        throw fetchError
      }
      
      const converted = dbEmployeesToEmployees([data as DbEmployee])
      setEmployee(converted[0] || null)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch employee'))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchEmployee()
  }, [fetchEmployee])

  return {
    employee,
    loading,
    error,
    refetch: fetchEmployee,
  }
}
