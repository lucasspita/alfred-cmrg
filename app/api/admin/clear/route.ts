import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function DELETE() {
  try {
    const supabase = await createClient()
    
    // Delete all employees
    const { error } = await supabase
      .from('employees')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000') // Delete all (neq to impossible id)
    
    if (error) {
      throw error
    }
    
    return NextResponse.json({
      success: true,
      message: 'All employees deleted successfully'
    })
  } catch (error) {
    console.error('Clear error:', error)
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to clear database'
    }, { status: 500 })
  }
}
