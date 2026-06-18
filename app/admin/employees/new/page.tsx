"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { ArrowLeft, Save, RefreshCw } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import type { DbEmployeeInsert } from "@/lib/supabase/database.types"

export default function NewEmployeePage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [formData, setFormData] = useState<Partial<DbEmployeeInsert>>({
    status: 'active',
    employment_type: 'full_time',
    department: 'Operaciones',
    minimum_hours: 0,
    ideal_hours: 32,
    maximum_hours: 40,
    can_make_coffee: true,
    can_work_floor: true,
    reliability_score: 0.5,
    fatigue_risk: 0.3,
    customer_experience_score: 0.5,
    leadership_score: 0.5,
    flexibility_score: 0.5,
    operational_criticality: 0.5,
    // Operational Skills defaults
    skill_cash_register: 0,
    skill_coffee_station: 0,
    skill_floor_service: 0,
    skill_opening_procedures: 0,
    skill_closing_procedures: 0,
    skill_store_supervision: 0,
    skill_inventory_management: 0,
    skill_team_coordination: 0,
    skill_customer_service: 0,
    skill_upselling: 0,
    skill_administrative_tasks: 0,
    skill_vendor_management: 0,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    
    // Validate required fields
    if (!formData.first_name || !formData.last_name || !formData.email || !formData.role || !formData.hire_date || !formData.hourly_rate) {
      setError('Please fill in all required fields')
      setSaving(false)
      return
    }

    // Generate initials
    const initials = `${formData.first_name.charAt(0)}${formData.last_name.charAt(0)}`.toUpperCase()
    
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('employees')
        .insert({
          ...formData,
          initials,
        } as DbEmployeeInsert)
        .select()
        .single()
      
      if (error) throw error
      router.push(`/admin/employees/${data.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create employee')
    } finally {
      setSaving(false)
    }
  }

  const updateField = <K extends keyof DbEmployeeInsert>(field: K, value: DbEmployeeInsert[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin/employees">
              <Button type="button" variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">New Employee</h1>
              <p className="text-muted-foreground">Add a new team member</p>
            </div>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Required fields for creating an employee</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name *</Label>
                <Input
                  id="first_name"
                  value={formData.first_name || ''}
                  onChange={(e) => updateField('first_name', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name *</Label>
                <Input
                  id="last_name"
                  value={formData.last_name || ''}
                  onChange={(e) => updateField('last_name', e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email || ''}
                onChange={(e) => updateField('email', e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="role">Role *</Label>
                <Select
                  value={formData.role || ''}
                  onValueChange={(value) => updateField('role', value as DbEmployeeInsert['role'])}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trainee">Trainee</SelectItem>
                    <SelectItem value="cashier">Cashier</SelectItem>
                    <SelectItem value="barista">Barista</SelectItem>
                    <SelectItem value="head_barista">Head Barista</SelectItem>
                    <SelectItem value="shift_supervisor">Shift Supervisor</SelectItem>
                    <SelectItem value="store_manager">Store Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="hire_date">Hire Date *</Label>
                <Input
                  id="hire_date"
                  type="date"
                  value={formData.hire_date || ''}
                  onChange={(e) => updateField('hire_date', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="hourly_rate">Hourly Rate ($) *</Label>
                <Input
                  id="hourly_rate"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.hourly_rate || ''}
                  onChange={(e) => updateField('hourly_rate', parseFloat(e.target.value))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employment_type">Employment Type</Label>
                <Select
                  value={formData.employment_type || 'full_time'}
                  onValueChange={(value) => updateField('employment_type', value as DbEmployeeInsert['employment_type'])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full_time">Full Time</SelectItem>
                    <SelectItem value="part_time">Part Time</SelectItem>
                    <SelectItem value="seasonal">Seasonal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone || ''}
                onChange={(e) => updateField('phone', e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Link href="/admin/employees">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={saving}>
            {saving ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Create Employee
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
