import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()
    
    // Test connection by querying employees count
    const { count, error } = await supabase
      .from('employees')
      .select('*', { count: 'exact', head: true })
    
    if (error) {
      // Check if table doesn't exist
      if (error.code === '42P01') {
        return NextResponse.json({
          connected: true,
          tableExists: false,
          employeeCount: 0,
          message: 'Database connected but employees table does not exist. Run schema setup.'
        })
      }
      throw error
    }
    
    return NextResponse.json({
      connected: true,
      tableExists: true,
      employeeCount: count || 0,
      message: 'Database connected successfully'
    })
  } catch (error) {
    console.error('Database status error:', error)
    return NextResponse.json({
      connected: false,
      tableExists: false,
      employeeCount: 0,
      message: error instanceof Error ? error.message : 'Failed to connect to database'
    }, { status: 500 })
  }
}
