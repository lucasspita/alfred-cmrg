import { createClient } from '@/lib/supabase/server'
import { seedEmployees } from '@/lib/db/seed-data'
import { NextResponse } from 'next/server'

export async function POST() {
  try {
    const supabase = await createClient()
    
    // Check if employees already exist
    const { count } = await supabase
      .from('employees')
      .select('*', { count: 'exact', head: true })
    
    if (count && count > 0) {
      return NextResponse.json({
        success: false,
        message: `Database already has ${count} employees. Clear data first if you want to reseed.`
      }, { status: 400 })
    }
    
    // Insert seed data
    const { data, error } = await supabase
      .from('employees')
      .insert(seedEmployees)
      .select()
    
    if (error) {
      throw error
    }
    
    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${data.length} employees`,
      count: data.length
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to seed database'
    }, { status: 500 })
  }
}
