"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger 
} from "@/components/ui/collapsible"
import { 
  Settings2, 
  Play, 
  ChevronDown,
  Users,
  Clock,
  Star,
  Shield,
  TrendingUp,
  Scale,
  Zap,
  AlertTriangle,
  CheckCircle
} from "lucide-react"
import { realEmployees } from "@/lib/real-employees-data"
import { sampleShiftRequirements, defaultOptimizationWeights } from "@/lib/sample-data"
import { createSchedulingEngine } from "@/lib/scheduling-engine"
import { ScheduleOptimizationWeights, ScheduleScore } from "@/lib/types/employee"

export function SchedulingOptimizer() {
  const [weights, setWeights] = useState<ScheduleOptimizationWeights>(defaultOptimizationWeights)
  const [isConfigOpen, setIsConfigOpen] = useState(false)
  const [scheduleScore, setScheduleScore] = useState<ScheduleScore | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  
  const weightLabels: Record<keyof ScheduleOptimizationWeights, { label: string, icon: React.ElementType }> = {
    peak_coverage: { label: "Peak Coverage", icon: Clock },
    employee_wellbeing: { label: "Employee Wellbeing", icon: Users },
    customer_experience: { label: "Customer Experience", icon: Star },
    role_coverage: { label: "Role Coverage", icon: Shield },
    leadership_presence: { label: "Leadership Presence", icon: TrendingUp },
    skill_coverage: { label: "Skill Coverage", icon: Zap },
    fairness: { label: "Fairness", icon: Scale },
  }
  
  const updateWeight = (key: keyof ScheduleOptimizationWeights, value: number) => {
    const newWeights = { ...weights, [key]: value / 100 }
    
    // Normalize so weights sum to 1.0
    const total = Object.values(newWeights).reduce((sum, w) => sum + w, 0)
    const normalized = Object.fromEntries(
      Object.entries(newWeights).map(([k, v]) => [k, v / total])
    ) as ScheduleOptimizationWeights
    
    setWeights(normalized)
  }
  
  const runOptimizer = () => {
    setIsRunning(true)
    
    // Simulate processing time
    setTimeout(() => {
      const engine = createSchedulingEngine(realEmployees, weights)
      const result = engine.generateSchedule(sampleShiftRequirements)
      setScheduleScore(result.score)
      setIsRunning(false)
    }, 1500)
  }
  
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600"
    if (score >= 70) return "text-amber-600"
    return "text-red-600"
  }
  
  const getScoreBg = (score: number) => {
    if (score >= 90) return "bg-green-500"
    if (score >= 70) return "bg-amber-500"
    return "bg-red-500"
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-foreground">
            Schedule Optimizer
          </CardTitle>
          <Settings2 className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Configure optimization priorities and generate optimal schedules
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Weight Configuration */}
        <Collapsible open={isConfigOpen} onOpenChange={setIsConfigOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full justify-between">
              <span className="flex items-center gap-2">
                <Settings2 className="h-4 w-4" />
                Configure Weights
              </span>
              <ChevronDown className={`h-4 w-4 transition-transform ${isConfigOpen ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-4 space-y-4">
            {Object.entries(weightLabels).map(([key, { label, icon: Icon }]) => (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    {label}
                  </span>
                  <span className="text-sm font-medium">
                    {Math.round(weights[key as keyof ScheduleOptimizationWeights] * 100)}%
                  </span>
                </div>
                <Slider
                  value={[weights[key as keyof ScheduleOptimizationWeights] * 100]}
                  onValueChange={(value) => updateWeight(key as keyof ScheduleOptimizationWeights, value[0])}
                  max={50}
                  min={1}
                  step={1}
                  className="w-full"
                />
              </div>
            ))}
            
            <div className="pt-2 border-t">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total Weight</span>
                <span className="font-medium">
                  {Math.round(Object.values(weights).reduce((sum, w) => sum + w, 0) * 100)}%
                </span>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
        
        {/* Run Button */}
        <Button 
          className="w-full" 
          onClick={runOptimizer}
          disabled={isRunning}
        >
          {isRunning ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              Optimizing...
            </>
          ) : (
            <>
              <Play className="h-4 w-4 mr-2" />
              Run Optimizer
            </>
          )}
        </Button>
        
        {/* Results */}
        {scheduleScore && (
          <div className="space-y-4 pt-4 border-t">
            <div className="text-center">
              <div className={`text-4xl font-bold ${getScoreColor(scheduleScore.total)}`}>
                {scheduleScore.total}
              </div>
              <p className="text-sm text-muted-foreground">Overall Schedule Score</p>
            </div>
            
            <div className="space-y-3">
              {Object.entries(scheduleScore.breakdown).map(([key, score]) => (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground capitalize">
                      {key.replace(/_/g, ' ')}
                    </span>
                    <span className={`font-medium ${getScoreColor(score)}`}>{score}%</span>
                  </div>
                  <Progress value={score} className="h-1.5" />
                </div>
              ))}
            </div>
            
            {/* Warnings */}
            {scheduleScore.warnings.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium flex items-center gap-1 text-amber-600">
                  <AlertTriangle className="h-3 w-3" />
                  Warnings ({scheduleScore.warnings.length})
                </p>
                <div className="space-y-1">
                  {scheduleScore.warnings.slice(0, 3).map((warning, i) => (
                    <p key={i} className="text-xs text-muted-foreground bg-amber-50 p-2 rounded">
                      {warning}
                    </p>
                  ))}
                </div>
              </div>
            )}
            
            {/* Violations */}
            {scheduleScore.violations.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium flex items-center gap-1 text-red-600">
                  <AlertTriangle className="h-3 w-3" />
                  Violations ({scheduleScore.violations.length})
                </p>
                <div className="space-y-1">
                  {scheduleScore.violations.map((violation, i) => (
                    <p key={i} className="text-xs text-muted-foreground bg-red-50 p-2 rounded">
                      {violation}
                    </p>
                  ))}
                </div>
              </div>
            )}
            
            {scheduleScore.warnings.length === 0 && scheduleScore.violations.length === 0 && (
              <div className="flex items-center gap-2 text-green-600 text-sm bg-green-50 p-3 rounded">
                <CheckCircle className="h-4 w-4" />
                All constraints satisfied
              </div>
            )}
          </div>
        )}
        
        {/* Quick Stats */}
        <div className="pt-4 border-t space-y-3">
          <p className="text-xs font-medium text-muted-foreground">Quick Stats</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-secondary/50 rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-foreground">
                {realEmployees.filter(e => e.employment.status === 'active').length}
              </div>
              <p className="text-xs text-muted-foreground">Active Staff</p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-foreground">
                {sampleShiftRequirements.length}
              </div>
              <p className="text-xs text-muted-foreground">Shifts Today</p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-amber-600">
                {realEmployees.filter(e => e.performance.fatigue.score > 60).length}
              </div>
              <p className="text-xs text-muted-foreground">Fatigue Alerts</p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-green-600">
                {Math.round(
                  realEmployees
                    .filter(e => e.employment.status === 'active')
                    .reduce((sum, e) => sum + e.performance.reliability.score, 0) / 
                  realEmployees.filter(e => e.employment.status === 'active').length
                )}%
              </div>
              <p className="text-xs text-muted-foreground">Avg Reliability</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
