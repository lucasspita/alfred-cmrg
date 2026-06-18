"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription 
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Search, 
  Plus, 
  ChevronRight,
  Star,
  Clock,
  Users,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Coffee,
  Zap
} from "lucide-react"
import { realEmployees, calculateRealCompositeScore } from "@/lib/real-employees-data"
import { REINFORCEMENT_WINDOWS } from "@/lib/weekly-schedule-engine"
import { Employee, SkillsMatrix } from "@/lib/types/employee"

const statusStyles = {
  active: "bg-green-100 text-green-700",
  on_leave: "bg-amber-100 text-amber-700",
  inactive: "bg-gray-100 text-gray-700",
  training: "bg-blue-100 text-blue-700",
}

const statusLabels = {
  active: "Active",
  on_leave: "On Leave",
  inactive: "Inactive",
  training: "Training",
}

const roleLabels: Record<string, string> = {
  head_barista: "Head Barista",
  barista: "Barista",
  cashier: "Cashier",
  shift_supervisor: "Shift Supervisor",
  store_manager: "Store Manager",
  trainee: "Trainee",
}

const skillLabels: Record<keyof SkillsMatrix, string> = {
  cash_register: "Caja Registradora",
  coffee_station: "Estación de Café",
  floor_service: "Servicio de Piso",
  opening_procedures: "Procedimientos de Apertura",
  closing_procedures: "Procedimientos de Cierre",
  store_supervision: "Supervisión de Tienda",
  inventory_management: "Gestión de Inventario",
  team_coordination: "Coordinación de Equipo",
  customer_service: "Atención al Cliente",
  upselling: "Venta Sugestiva",
  administrative_tasks: "Tareas Administrativas",
  vendor_management: "Gestión de Proveedores",
}

function SkillBar({ level, label }: { level: number; label: string }) {
  const colors = [
    "bg-gray-200",
    "bg-red-400",
    "bg-orange-400",
    "bg-yellow-400",
    "bg-green-400",
    "bg-primary",
  ]
  
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground w-32 truncate">{label}</span>
      <div className="flex gap-0.5 flex-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={`h-2 flex-1 rounded-sm ${i <= level ? colors[level] : "bg-secondary"}`}
          />
        ))}
      </div>
      <span className="text-xs font-medium w-4">{level}</span>
    </div>
  )
}

function ScoreGauge({ score, label, color }: { score: number; label: string; color: string }) {
  return (
    <div className="text-center">
      <div className="relative inline-flex items-center justify-center">
        <svg className="w-16 h-16 transform -rotate-90">
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="text-secondary"
          />
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeDasharray={`${(score / 100) * 176} 176`}
            className={color}
          />
        </svg>
        <span className="absolute text-sm font-bold">{score}</span>
      </div>
      <p className="text-xs text-muted-foreground mt-1">{label}</p>
    </div>
  )
}

function EmployeeDetailDialog({ 
  employee, 
  open, 
  onOpenChange 
}: { 
  employee: Employee | null
  open: boolean
  onOpenChange: (open: boolean) => void 
}) {
  if (!employee) return null
  
  const compositeScore = calculateRealCompositeScore(employee)
  
  // Updated skill groupings for Café Martínez operational skills
  const coreOperationsSkills: (keyof SkillsMatrix)[] = ["cash_register", "coffee_station", "floor_service"]
  const storeProceduresSkills: (keyof SkillsMatrix)[] = ["opening_procedures", "closing_procedures", "store_supervision"]
  const managementSkills: (keyof SkillsMatrix)[] = ["inventory_management", "team_coordination"]
  const customerSalesSkills: (keyof SkillsMatrix)[] = ["customer_service", "upselling"]
  const administrativeSkills: (keyof SkillsMatrix)[] = ["administrative_tasks", "vendor_management"]
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-primary/10 text-primary text-xl">
                {employee.personal.initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <DialogTitle className="text-xl">
                {employee.personal.first_name} {employee.personal.last_name}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2 mt-1">
                <span>{roleLabels[employee.employment.role]}</span>
                <Badge 
                  variant="secondary" 
                  className={statusStyles[employee.employment.status]}
                >
                  {statusLabels[employee.employment.status]}
                </Badge>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        
        <Tabs defaultValue="performance" className="mt-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
            <TabsTrigger value="restrictions">Restrictions</TabsTrigger>
          </TabsList>
          
          <ScrollArea className="h-[400px] mt-4">
            <TabsContent value="performance" className="mt-0 space-y-6">
              {/* Score Gauges */}
              <div className="flex justify-around py-4 bg-secondary/30 rounded-lg">
                <ScoreGauge 
                  score={employee.performance.reliability.score} 
                  label="Reliability" 
                  color="text-green-500" 
                />
                <ScoreGauge 
                  score={100 - employee.performance.fatigue.score} 
                  label="Energy" 
                  color="text-blue-500" 
                />
                <ScoreGauge 
                  score={employee.performance.leadership.score} 
                  label="Leadership" 
                  color="text-purple-500" 
                />
                <ScoreGauge 
                  score={employee.performance.customer_experience.score} 
                  label="CX Score" 
                  color="text-amber-500" 
                />
                <ScoreGauge 
                  score={compositeScore} 
                  label="Composite" 
                  color="text-primary" 
                />
              </div>
              
              {/* Detailed Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-secondary/30 border-0">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Reliability Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Punctuality Rate</span>
                      <span className="font-medium">{employee.performance.reliability.punctuality_rate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Attendance Rate</span>
                      <span className="font-medium">{employee.performance.reliability.attendance_rate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Coverage Rate</span>
                      <span className="font-medium">{employee.performance.reliability.coverage_rate}%</span>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-secondary/30 border-0">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Clock className="h-4 w-4 text-blue-500" />
                      Fatigue Indicators
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Hours (7 days)</span>
                      <span className="font-medium">{employee.performance.fatigue.hours_last_7_days}h</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Consecutive Days</span>
                      <span className="font-medium">{employee.performance.fatigue.consecutive_days_worked}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Overtime This Month</span>
                      <span className="font-medium">{employee.performance.fatigue.overtime_hours_this_month}h</span>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-secondary/30 border-0">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Users className="h-4 w-4 text-purple-500" />
                      Leadership Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Team Feedback</span>
                      <span className="font-medium">{employee.performance.leadership.team_feedback_avg}/5</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Initiative Incidents</span>
                      <span className="font-medium">{employee.performance.leadership.initiative_incidents}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Training Sessions Led</span>
                      <span className="font-medium">{employee.performance.leadership.training_sessions_led}</span>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-secondary/30 border-0">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Star className="h-4 w-4 text-amber-500" />
                      Customer Experience
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Avg Rating</span>
                      <span className="font-medium">{employee.performance.customer_experience.avg_customer_rating}/5</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Compliments</span>
                      <span className="font-medium text-green-600">+{employee.performance.customer_experience.compliments_received}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Upsell Rate</span>
                      <span className="font-medium">{employee.performance.customer_experience.upsell_success_rate}%</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="skills" className="mt-0 space-y-6">
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Coffee className="h-4 w-4" />
                    Operaciones Básicas
                  </h4>
                  <div className="space-y-2">
                    {coreOperationsSkills.map(skill => (
                      <SkillBar key={skill} level={employee.skills[skill]} label={skillLabels[skill]} />
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-3">Procedimientos de Tienda</h4>
                  <div className="space-y-2">
                    {storeProceduresSkills.map(skill => (
                      <SkillBar key={skill} level={employee.skills[skill]} label={skillLabels[skill]} />
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-3">Gestión</h4>
                  <div className="space-y-2">
                    {managementSkills.map(skill => (
                      <SkillBar key={skill} level={employee.skills[skill]} label={skillLabels[skill]} />
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-3">Cliente y Ventas</h4>
                  <div className="space-y-2">
                    {customerSalesSkills.map(skill => (
                      <SkillBar key={skill} level={employee.skills[skill]} label={skillLabels[skill]} />
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-3">Administrativo</h4>
                  <div className="space-y-2">
                    {administrativeSkills.map(skill => (
                      <SkillBar key={skill} level={employee.skills[skill]} label={skillLabels[skill]} />
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="preferences" className="mt-0 space-y-4">
              {employee.operational.peak_reinforcement && (
                <Card className="border-primary/30 bg-primary/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Zap className="h-4 w-4 text-primary" />
                      Peak Reinforcement Staff
                      <Badge
                        variant="secondary"
                        className={
                          employee.operational.peak_reinforcement.tier === "primary"
                            ? "bg-primary/15 text-primary"
                            : "bg-secondary text-muted-foreground"
                        }
                      >
                        {employee.operational.peak_reinforcement.tier === "primary" ? "Primario" : "Secundario"}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Programado/a principalmente para reforzar los picos de demanda. Para este perfil, los
                      turnos partidos son una estrategia preferida, no una penalización.
                    </p>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Modo preferido</span>
                      <span className="font-medium capitalize">
                        {employee.operational.peak_reinforcement.preferred_mode === "split"
                          ? "Turno partido"
                          : "Flexible"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Turnos partidos objetivo / máx.</span>
                      <span className="font-medium">
                        {employee.operational.peak_reinforcement.target_split_shifts_per_week} /{" "}
                        {employee.operational.peak_reinforcement.max_split_shifts_per_week} por semana
                      </span>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1.5">Ventanas de refuerzo</p>
                      <div className="grid grid-cols-7 gap-1 text-[10px]">
                        {Object.entries(REINFORCEMENT_WINDOWS).map(([day, windows]) => (
                          <div key={day} className="rounded bg-background/60 p-1 text-center">
                            <div className="font-medium capitalize">{day.slice(0, 3)}</div>
                            {windows.map((w, i) => (
                              <div key={i} className="mt-0.5 text-muted-foreground tabular-nums">
                                {w.start}-{w.end}
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card className="bg-secondary/30 border-0">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Weekly Hours</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Minimum</span>
                    <span className="font-medium">{employee.preferences.preferred_weekly_hours.min}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Ideal</span>
                    <span className="font-medium">{employee.preferences.preferred_weekly_hours.ideal}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Maximum</span>
                    <span className="font-medium">{employee.preferences.preferred_weekly_hours.max}h</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-secondary/30 border-0">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Preferred Shifts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 flex-wrap">
                    {employee.preferences.preferred_shift_types.map(shift => (
                      <Badge key={shift} variant="secondary" className="capitalize">
                        {shift}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-secondary/30 border-0">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Daily Availability</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-7 gap-1 text-xs">
                    {Object.entries(employee.preferences.weekly).map(([day, pref]) => (
                      <div 
                        key={day} 
                        className={`p-2 rounded text-center ${pref.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                      >
                        <div className="font-medium capitalize">{day.slice(0, 3)}</div>
                        <div className="mt-1">{pref.available ? 'Yes' : 'No'}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-secondary/30 border-0">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Work-Life Balance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max Consecutive Days</span>
                    <span className="font-medium">{employee.preferences.max_consecutive_days}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Min Hours Between Shifts</span>
                    <span className="font-medium">{employee.preferences.min_hours_between_shifts}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Prefers Consistent Schedule</span>
                    <span className="font-medium">{employee.preferences.prefers_consistent_schedule ? "Yes" : "No"}</span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="restrictions" className="mt-0 space-y-4">
              <Card className="bg-secondary/30 border-0">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Legal/Contractual Limits</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max Hours/Week</span>
                    <span className="font-medium">{employee.restrictions.max_hours_per_week}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max Hours/Day</span>
                    <span className="font-medium">{employee.restrictions.max_hours_per_day}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Min Break Duration</span>
                    <span className="font-medium">{employee.restrictions.min_break_duration} min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Required Days Off/Week</span>
                    <span className="font-medium">{employee.restrictions.required_days_off_per_week}</span>
                  </div>
                </CardContent>
              </Card>
              
              {employee.restrictions.cannot_work_shifts.length > 0 && (
                <Card className="bg-secondary/30 border-0">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Cannot Work Shifts</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2 flex-wrap">
                      {employee.restrictions.cannot_work_shifts.map(shift => (
                        <Badge key={shift} variant="destructive" className="capitalize">
                          {shift}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {employee.restrictions.recurring_unavailability.length > 0 && (
                <Card className="bg-secondary/30 border-0">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Recurring Unavailability</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {employee.restrictions.recurring_unavailability.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span className="text-muted-foreground capitalize">{item.day}</span>
                        <span className="font-medium">{item.reason}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
              
              {employee.restrictions.other_accommodations.length > 0 && (
                <Card className="bg-amber-50 border-amber-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-amber-500" />
                      Accommodations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {employee.restrictions.other_accommodations.map((acc, i) => (
                        <li key={i}>{acc}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
              
              {employee.restrictions.certifications.length > 0 && (
                <Card className="bg-secondary/30 border-0">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Certifications</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {employee.restrictions.certifications.map((cert, i) => (
                      <div key={i} className="flex justify-between text-sm items-center">
                        <span className="font-medium">{cert.name}</span>
                        <Badge 
                          variant="outline" 
                          className={cert.expires && new Date(cert.expires) < new Date(Date.now() + 30*24*60*60*1000) ? 'border-amber-500 text-amber-700' : ''}
                        >
                          {cert.expires ? `Expires: ${cert.expires}` : "No expiry"}
                        </Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

export function EmployeeList() {
  const [search, setSearch] = useState("")
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  
  const filteredEmployees = realEmployees.filter(emp => 
    `${emp.personal.first_name} ${emp.personal.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
    emp.employment.role.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-base font-semibold text-foreground">
              Employee Management
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search employees..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {filteredEmployees.map((employee) => {
              const composite = calculateRealCompositeScore(employee)
              const fatigueAlert = employee.performance.fatigue.score > 60
              
              return (
                <div
                  key={employee.id}
                  className="flex items-center gap-4 rounded-lg bg-secondary/50 p-4 hover:bg-secondary/70 transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedEmployee(employee)
                    setDialogOpen(true)
                  }}
                >
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {employee.personal.initials}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-foreground">
                        {employee.personal.first_name} {employee.personal.last_name}
                      </p>
                      <Badge 
                        variant="secondary" 
                        className={statusStyles[employee.employment.status]}
                      >
                        {statusLabels[employee.employment.status]}
                      </Badge>
                      {fatigueAlert && (
                        <Badge variant="destructive" className="text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Fatigue
                        </Badge>
                      )}
                      {employee.operational.peak_reinforcement && (
                        <Badge variant="secondary" className="text-xs bg-primary/15 text-primary">
                          <Zap className="h-3 w-3 mr-1" />
                          Refuerzo
                          {employee.operational.peak_reinforcement.tier === "secondary" ? " (2º)" : ""}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {roleLabels[employee.employment.role]}
                    </p>
                  </div>
                  
                  <div className="hidden md:flex items-center gap-6">
                    <div className="text-center">
                      <div className="text-sm font-medium">{employee.performance.reliability.score}%</div>
                      <div className="text-xs text-muted-foreground">Reliability</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium">{employee.performance.customer_experience.score}%</div>
                      <div className="text-xs text-muted-foreground">CX Score</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium">{composite}</div>
                      <div className="text-xs text-muted-foreground">Composite</div>
                    </div>
                  </div>
                  
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
      
      <EmployeeDetailDialog 
        employee={selectedEmployee} 
        open={dialogOpen} 
        onOpenChange={setDialogOpen}
      />
    </>
  )
}
