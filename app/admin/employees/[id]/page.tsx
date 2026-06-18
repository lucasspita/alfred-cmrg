"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  ArrowLeft, 
  Save, 
  RefreshCw,
  User,
  Gauge,
  Shield,
  Calendar,
  Clock,
  FileText,
  Wrench
} from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import type { DbEmployee, DbEmployeeUpdate } from "@/lib/supabase/database.types"

interface EmployeeEditPageProps {
  params: Promise<{ id: string }>
}

export default function EmployeeEditPage({ params }: EmployeeEditPageProps) {
  const resolvedParams = use(params)
  const router = useRouter()
  const [employee, setEmployee] = useState<DbEmployee | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  
  // Form state
  const [formData, setFormData] = useState<Partial<DbEmployeeUpdate>>({})

  useEffect(() => {
    const fetchEmployee = async () => {
      setLoading(true)
      try {
        const supabase = createClient()
        const { data, error } = await supabase
          .from('employees')
          .select('*')
          .eq('id', resolvedParams.id)
          .single()
        
        if (error) throw error
        setEmployee(data)
        setFormData(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load employee')
      } finally {
        setLoading(false)
      }
    }
    
    fetchEmployee()
  }, [resolvedParams.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(false)
    
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('employees')
        .update(formData)
        .eq('id', resolvedParams.id)
      
      if (error) throw error
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save employee')
    } finally {
      setSaving(false)
    }
  }

  const updateField = <K extends keyof DbEmployeeUpdate>(field: K, value: DbEmployeeUpdate[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="mx-auto max-w-4xl">
          <Alert variant="destructive">
            <AlertDescription>Employee not found</AlertDescription>
          </Alert>
          <Link href="/admin/employees">
            <Button variant="link" className="mt-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Employees
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin/employees">
              <Button type="button" variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">
                {employee.first_name} {employee.last_name}
              </h1>
              <p className="text-muted-foreground">Edit employee scheduling configuration</p>
            </div>
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>

        {/* Status Messages */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {success && (
          <Alert>
            <AlertDescription>Employee saved successfully!</AlertDescription>
          </Alert>
        )}

        {/* Form Tabs */}
        <Tabs defaultValue="basic" className="space-y-6">
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger value="basic" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Basic</span>
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex items-center gap-2">
              <Wrench className="h-4 w-4" />
              <span className="hidden sm:inline">Skills</span>
            </TabsTrigger>
            <TabsTrigger value="performance" className="flex items-center gap-2">
              <Gauge className="h-4 w-4" />
              <span className="hidden sm:inline">Performance</span>
            </TabsTrigger>
            <TabsTrigger value="capabilities" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Capabilities</span>
            </TabsTrigger>
            <TabsTrigger value="scheduling" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Scheduling</span>
            </TabsTrigger>
            <TabsTrigger value="workload" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="hidden sm:inline">Workload</span>
            </TabsTrigger>
            <TabsTrigger value="notes" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Notes</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Basic Info */}
          <TabsContent value="basic">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>Employee personal and employment details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="first_name">First Name</Label>
                    <Input
                      id="first_name"
                      value={formData.first_name || ''}
                      onChange={(e) => updateField('first_name', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input
                      id="last_name"
                      value={formData.last_name || ''}
                      onChange={(e) => updateField('last_name', e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email || ''}
                      onChange={(e) => updateField('email', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone || ''}
                      onChange={(e) => updateField('phone', e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select
                      value={formData.role || ''}
                      onValueChange={(value) => updateField('role', value as DbEmployee['role'])}
                    >
                      <SelectTrigger>
                        <SelectValue />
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
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status || ''}
                      onValueChange={(value) => updateField('status', value as DbEmployee['status'])}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="on_leave">On Leave</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="training">Training</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="hourly_rate">Hourly Rate ($)</Label>
                    <Input
                      id="hourly_rate"
                      type="number"
                      step="0.01"
                      value={formData.hourly_rate || ''}
                      onChange={(e) => updateField('hourly_rate', parseFloat(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="employment_type">Employment Type</Label>
                    <Select
                      value={formData.employment_type || ''}
                      onValueChange={(value) => updateField('employment_type', value as DbEmployee['employment_type'])}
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
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 2: Operational Skills */}
          <TabsContent value="skills">
            <Card>
              <CardHeader>
                <CardTitle>Operational Skills</CardTitle>
                <CardDescription>
                  Skill levels for Café Martínez operations (0-5 scale)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* Core Operations */}
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Core Operations</h4>
                  <div className="grid gap-6 md:grid-cols-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Cash Register</Label>
                        <span className="font-semibold">{formData.skill_cash_register || 0}/5</span>
                      </div>
                      <Slider
                        value={[formData.skill_cash_register || 0]}
                        onValueChange={([value]) => updateField('skill_cash_register', value)}
                        max={5}
                        step={1}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Coffee Station</Label>
                        <span className="font-semibold">{formData.skill_coffee_station || 0}/5</span>
                      </div>
                      <Slider
                        value={[formData.skill_coffee_station || 0]}
                        onValueChange={([value]) => updateField('skill_coffee_station', value)}
                        max={5}
                        step={1}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Floor Service</Label>
                        <span className="font-semibold">{formData.skill_floor_service || 0}/5</span>
                      </div>
                      <Slider
                        value={[formData.skill_floor_service || 0]}
                        onValueChange={([value]) => updateField('skill_floor_service', value)}
                        max={5}
                        step={1}
                      />
                    </div>
                  </div>
                </div>

                {/* Store Procedures */}
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Store Procedures</h4>
                  <div className="grid gap-6 md:grid-cols-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Opening Procedures</Label>
                        <span className="font-semibold">{formData.skill_opening_procedures || 0}/5</span>
                      </div>
                      <Slider
                        value={[formData.skill_opening_procedures || 0]}
                        onValueChange={([value]) => updateField('skill_opening_procedures', value)}
                        max={5}
                        step={1}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Closing Procedures</Label>
                        <span className="font-semibold">{formData.skill_closing_procedures || 0}/5</span>
                      </div>
                      <Slider
                        value={[formData.skill_closing_procedures || 0]}
                        onValueChange={([value]) => updateField('skill_closing_procedures', value)}
                        max={5}
                        step={1}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Store Supervision</Label>
                        <span className="font-semibold">{formData.skill_store_supervision || 0}/5</span>
                      </div>
                      <Slider
                        value={[formData.skill_store_supervision || 0]}
                        onValueChange={([value]) => updateField('skill_store_supervision', value)}
                        max={5}
                        step={1}
                      />
                    </div>
                  </div>
                </div>

                {/* Management Skills */}
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Management Skills</h4>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Inventory Management</Label>
                        <span className="font-semibold">{formData.skill_inventory_management || 0}/5</span>
                      </div>
                      <Slider
                        value={[formData.skill_inventory_management || 0]}
                        onValueChange={([value]) => updateField('skill_inventory_management', value)}
                        max={5}
                        step={1}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Team Coordination</Label>
                        <span className="font-semibold">{formData.skill_team_coordination || 0}/5</span>
                      </div>
                      <Slider
                        value={[formData.skill_team_coordination || 0]}
                        onValueChange={([value]) => updateField('skill_team_coordination', value)}
                        max={5}
                        step={1}
                      />
                    </div>
                  </div>
                </div>

                {/* Customer & Sales */}
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Customer & Sales</h4>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Customer Service</Label>
                        <span className="font-semibold">{formData.skill_customer_service || 0}/5</span>
                      </div>
                      <Slider
                        value={[formData.skill_customer_service || 0]}
                        onValueChange={([value]) => updateField('skill_customer_service', value)}
                        max={5}
                        step={1}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Upselling</Label>
                        <span className="font-semibold">{formData.skill_upselling || 0}/5</span>
                      </div>
                      <Slider
                        value={[formData.skill_upselling || 0]}
                        onValueChange={([value]) => updateField('skill_upselling', value)}
                        max={5}
                        step={1}
                      />
                    </div>
                  </div>
                </div>

                {/* Administrative */}
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Administrative</h4>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Administrative Tasks</Label>
                        <span className="font-semibold">{formData.skill_administrative_tasks || 0}/5</span>
                      </div>
                      <Slider
                        value={[formData.skill_administrative_tasks || 0]}
                        onValueChange={([value]) => updateField('skill_administrative_tasks', value)}
                        max={5}
                        step={1}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Vendor Management</Label>
                        <span className="font-semibold">{formData.skill_vendor_management || 0}/5</span>
                      </div>
                      <Slider
                        value={[formData.skill_vendor_management || 0]}
                        onValueChange={([value]) => updateField('skill_vendor_management', value)}
                        max={5}
                        step={1}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 3: Performance Metrics */}
          <TabsContent value="performance">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>
                  Scores used by the scheduling engine (0-100% scale)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Reliability Score</Label>
                      <p className="text-sm text-muted-foreground">Punctuality, attendance, coverage willingness</p>
                    </div>
                    <span className="text-2xl font-bold">{Math.round(Number(formData.reliability_score || 0) * 100)}%</span>
                  </div>
                  <Slider
                    value={[Number(formData.reliability_score || 0) * 100]}
                    onValueChange={([value]) => updateField('reliability_score', value / 100)}
                    max={100}
                    step={1}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Fatigue Risk</Label>
                      <p className="text-sm text-muted-foreground">Current fatigue level (lower is better)</p>
                    </div>
                    <span className="text-2xl font-bold">{Math.round(Number(formData.fatigue_risk || 0) * 100)}%</span>
                  </div>
                  <Slider
                    value={[Number(formData.fatigue_risk || 0) * 100]}
                    onValueChange={([value]) => updateField('fatigue_risk', value / 100)}
                    max={100}
                    step={1}
                    className="[&_[role=slider]]:bg-orange-500"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Customer Experience Score</Label>
                      <p className="text-sm text-muted-foreground">Customer ratings, compliments, service quality</p>
                    </div>
                    <span className="text-2xl font-bold">{Math.round(Number(formData.customer_experience_score || 0) * 100)}%</span>
                  </div>
                  <Slider
                    value={[Number(formData.customer_experience_score || 0) * 100]}
                    onValueChange={([value]) => updateField('customer_experience_score', value / 100)}
                    max={100}
                    step={1}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Leadership Score</Label>
                      <p className="text-sm text-muted-foreground">Team coordination, initiative, problem solving</p>
                    </div>
                    <span className="text-2xl font-bold">{Math.round(Number(formData.leadership_score || 0) * 100)}%</span>
                  </div>
                  <Slider
                    value={[Number(formData.leadership_score || 0) * 100]}
                    onValueChange={([value]) => updateField('leadership_score', value / 100)}
                    max={100}
                    step={1}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Flexibility Score</Label>
                      <p className="text-sm text-muted-foreground">Willingness to cover shifts, change schedules</p>
                    </div>
                    <span className="text-2xl font-bold">{Math.round(Number(formData.flexibility_score || 0) * 100)}%</span>
                  </div>
                  <Slider
                    value={[Number(formData.flexibility_score || 0) * 100]}
                    onValueChange={([value]) => updateField('flexibility_score', value / 100)}
                    max={100}
                    step={1}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Operational Criticality</Label>
                      <p className="text-sm text-muted-foreground">How essential for daily operations</p>
                    </div>
                    <span className="text-2xl font-bold">{Math.round(Number(formData.operational_criticality || 0) * 100)}%</span>
                  </div>
                  <Slider
                    value={[Number(formData.operational_criticality || 0) * 100]}
                    onValueChange={([value]) => updateField('operational_criticality', value / 100)}
                    max={100}
                    step={1}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 4: Operational Capabilities */}
          <TabsContent value="capabilities">
            <Card>
              <CardHeader>
                <CardTitle>Operational Capabilities</CardTitle>
                <CardDescription>
                  What this employee is qualified and permitted to do
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="flex items-start space-x-3 rounded-lg border p-4">
                    <Checkbox
                      id="can_open"
                      checked={formData.can_open || false}
                      onCheckedChange={(checked) => updateField('can_open', checked as boolean)}
                    />
                    <div className="space-y-1">
                      <Label htmlFor="can_open" className="font-medium">Can Open Store</Label>
                      <p className="text-sm text-muted-foreground">
                        Qualified for opening procedures, alarm codes, setup
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 rounded-lg border p-4">
                    <Checkbox
                      id="can_close"
                      checked={formData.can_close || false}
                      onCheckedChange={(checked) => updateField('can_close', checked as boolean)}
                    />
                    <div className="space-y-1">
                      <Label htmlFor="can_close" className="font-medium">Can Close Store</Label>
                      <p className="text-sm text-muted-foreground">
                        Qualified for closing procedures, cash handling, security
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 rounded-lg border p-4">
                    <Checkbox
                      id="can_manage_cash"
                      checked={formData.can_manage_cash || false}
                      onCheckedChange={(checked) => updateField('can_manage_cash', checked as boolean)}
                    />
                    <div className="space-y-1">
                      <Label htmlFor="can_manage_cash" className="font-medium">Can Manage Cash</Label>
                      <p className="text-sm text-muted-foreground">
                        Handle register, deposits, cash counts
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 rounded-lg border p-4">
                    <Checkbox
                      id="can_make_coffee"
                      checked={formData.can_make_coffee || false}
                      onCheckedChange={(checked) => updateField('can_make_coffee', checked as boolean)}
                    />
                    <div className="space-y-1">
                      <Label htmlFor="can_make_coffee" className="font-medium">Can Make Coffee</Label>
                      <p className="text-sm text-muted-foreground">
                        Qualified for barista duties, specialty drinks
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 rounded-lg border p-4">
                    <Checkbox
                      id="can_work_floor"
                      checked={formData.can_work_floor || false}
                      onCheckedChange={(checked) => updateField('can_work_floor', checked as boolean)}
                    />
                    <div className="space-y-1">
                      <Label htmlFor="can_work_floor" className="font-medium">Can Work Floor</Label>
                      <p className="text-sm text-muted-foreground">
                        Customer service, taking orders, running food
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 rounded-lg border p-4">
                    <Checkbox
                      id="can_supervise"
                      checked={formData.can_supervise || false}
                      onCheckedChange={(checked) => updateField('can_supervise', checked as boolean)}
                    />
                    <div className="space-y-1">
                      <Label htmlFor="can_supervise" className="font-medium">Can Supervise</Label>
                      <p className="text-sm text-muted-foreground">
                        Manage shifts, direct other employees, handle issues
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 5: Scheduling Preferences */}
          <TabsContent value="scheduling">
            <Card>
              <CardHeader>
                <CardTitle>Scheduling Preferences</CardTitle>
                <CardDescription>
                  Employee shift preferences and constraints
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="preferred_shift">Preferred Shift</Label>
                    <Select
                      value={formData.preferred_shift || 'none'}
                      onValueChange={(value) => updateField('preferred_shift', value === 'none' ? null : value as DbEmployee['preferred_shift'])}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="No preference" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Preference</SelectItem>
                        <SelectItem value="opening">Opening (Early Morning)</SelectItem>
                        <SelectItem value="mid">Mid-Day</SelectItem>
                        <SelectItem value="closing">Closing (Evening)</SelectItem>
                        <SelectItem value="split">Split Shift</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fixed_day_off">Fixed Day Off</Label>
                    <Select
                      value={formData.fixed_day_off || 'none'}
                      onValueChange={(value) => updateField('fixed_day_off', value === 'none' ? null : value as DbEmployee['fixed_day_off'])}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="No fixed day" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Fixed Day</SelectItem>
                        <SelectItem value="monday">Monday</SelectItem>
                        <SelectItem value="tuesday">Tuesday</SelectItem>
                        <SelectItem value="wednesday">Wednesday</SelectItem>
                        <SelectItem value="thursday">Thursday</SelectItem>
                        <SelectItem value="friday">Friday</SelectItem>
                        <SelectItem value="saturday">Saturday</SelectItem>
                        <SelectItem value="sunday">Sunday</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4 rounded-lg border p-4">
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id="split_shift_allowed"
                      checked={formData.split_shift_allowed || false}
                      onCheckedChange={(checked) => updateField('split_shift_allowed', checked as boolean)}
                    />
                    <div className="space-y-1">
                      <Label htmlFor="split_shift_allowed" className="font-medium">Split Shifts Allowed</Label>
                      <p className="text-sm text-muted-foreground">
                        Can work two separate shifts in one day (e.g., morning rush + evening)
                      </p>
                    </div>
                  </div>

                  {formData.split_shift_allowed && (
                    <div className="ml-6 space-y-2">
                      <Label htmlFor="max_split_shifts">Max Split Shifts Per Week</Label>
                      <Select
                        value={String(formData.max_split_shifts_per_week || 0)}
                        onValueChange={(value) => updateField('max_split_shifts_per_week', parseInt(value))}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[0, 1, 2, 3, 4, 5, 6, 7].map(n => (
                            <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 6: Workload Configuration */}
          <TabsContent value="workload">
            <Card>
              <CardHeader>
                <CardTitle>Workload Configuration</CardTitle>
                <CardDescription>
                  Weekly hours limits and targets for scheduling
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Minimum Hours Per Week</Label>
                      <p className="text-sm text-muted-foreground">Contractual minimum guaranteed hours</p>
                    </div>
                    <span className="text-2xl font-bold">{formData.minimum_hours || 0}h</span>
                  </div>
                  <Slider
                    value={[formData.minimum_hours || 0]}
                    onValueChange={([value]) => updateField('minimum_hours', value)}
                    max={60}
                    step={1}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Ideal Hours Per Week</Label>
                      <p className="text-sm text-muted-foreground">Target hours for optimal scheduling</p>
                    </div>
                    <span className="text-2xl font-bold">{formData.ideal_hours || 0}h</span>
                  </div>
                  <Slider
                    value={[formData.ideal_hours || 0]}
                    onValueChange={([value]) => updateField('ideal_hours', value)}
                    max={60}
                    step={1}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Maximum Hours Per Week</Label>
                      <p className="text-sm text-muted-foreground">Hard limit including overtime</p>
                    </div>
                    <span className="text-2xl font-bold">{formData.maximum_hours || 0}h</span>
                  </div>
                  <Slider
                    value={[formData.maximum_hours || 0]}
                    onValueChange={([value]) => updateField('maximum_hours', value)}
                    max={60}
                    step={1}
                  />
                </div>

                {/* Visual summary */}
                <div className="rounded-lg bg-muted p-4">
                  <Label className="text-sm font-medium">Hours Range Summary</Label>
                  <div className="mt-2 relative h-4 rounded-full bg-background">
                    <div 
                      className="absolute h-full bg-blue-200 rounded-full"
                      style={{ 
                        left: `${((formData.minimum_hours || 0) / 60) * 100}%`,
                        width: `${(((formData.maximum_hours || 0) - (formData.minimum_hours || 0)) / 60) * 100}%`
                      }}
                    />
                    <div 
                      className="absolute h-full w-1 bg-blue-600 rounded-full"
                      style={{ left: `${((formData.ideal_hours || 0) / 60) * 100}%` }}
                    />
                  </div>
                  <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                    <span>0h</span>
                    <span>60h</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 7: Notes */}
          <TabsContent value="notes">
            <Card>
              <CardHeader>
                <CardTitle>Notes and Restrictions</CardTitle>
                <CardDescription>
                  Additional information for scheduling decisions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="scheduling_notes">Scheduling Notes</Label>
                  <Textarea
                    id="scheduling_notes"
                    value={formData.scheduling_notes || ''}
                    onChange={(e) => updateField('scheduling_notes', e.target.value)}
                    placeholder="General notes about scheduling preferences, availability patterns, etc."
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="operational_restrictions">Operational Restrictions</Label>
                  <Textarea
                    id="operational_restrictions"
                    value={formData.operational_restrictions || ''}
                    onChange={(e) => updateField('operational_restrictions', e.target.value)}
                    placeholder="Medical accommodations, physical limitations, certification requirements..."
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Bottom Save Button */}
        <div className="flex justify-end gap-4">
          <Link href="/admin/employees">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={saving}>
            {saving ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
