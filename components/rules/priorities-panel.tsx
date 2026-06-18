"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Target, RotateCcw, Save, Info } from "lucide-react"
import { defaultStoreRules } from "@/lib/default-store-rules"
import type { SchedulingPriorities } from "@/lib/types/scheduling-schema"

const priorityDescriptions = {
  roleCoverage: {
    name: "Role Coverage",
    description: "Ensure all required roles (cashier, barista, supervisor) are filled for each shift",
    impact: "Critical for operations - shifts cannot run without required roles",
    color: "bg-red-500",
  },
  customerExperience: {
    name: "Customer Experience",
    description: "Assign employees with highest customer service scores during peak hours",
    impact: "Affects customer satisfaction and sales during high-traffic periods",
    color: "bg-amber-500",
  },
  employeeWellbeing: {
    name: "Employee Wellbeing",
    description: "Respect preferences, manage fatigue, and ensure work-life balance",
    impact: "Reduces turnover and improves job satisfaction",
    color: "bg-green-500",
  },
  hourBalancing: {
    name: "Hour Balancing",
    description: "Distribute hours fairly among employees with similar availability",
    impact: "Ensures equitable scheduling and reduces complaints",
    color: "bg-blue-500",
  },
  operationalEfficiency: {
    name: "Operational Efficiency",
    description: "Minimize overtime costs and optimize labor budget",
    impact: "Reduces costs while maintaining service levels",
    color: "bg-purple-500",
  },
}

export function PrioritiesPanel() {
  const [priorities, setPriorities] = useState<SchedulingPriorities>(
    defaultStoreRules.schedulingPriorities
  )
  const [hasChanges, setHasChanges] = useState(false)

  const total = Object.values(priorities).reduce((sum, val) => sum + val, 0)
  const isValid = total === 100

  const updatePriority = (key: keyof SchedulingPriorities, value: number) => {
    setPriorities(prev => ({ ...prev, [key]: value }))
    setHasChanges(true)
  }

  const resetToDefaults = () => {
    setPriorities(defaultStoreRules.schedulingPriorities)
    setHasChanges(true)
  }

  const normalizeWeights = () => {
    const currentTotal = Object.values(priorities).reduce((sum, val) => sum + val, 0)
    if (currentTotal === 0) {
      setPriorities({
        roleCoverage: 20,
        customerExperience: 20,
        employeeWellbeing: 20,
        hourBalancing: 20,
        operationalEfficiency: 20,
      })
    } else {
      const factor = 100 / currentTotal
      setPriorities({
        roleCoverage: Math.round(priorities.roleCoverage * factor),
        customerExperience: Math.round(priorities.customerExperience * factor),
        employeeWellbeing: Math.round(priorities.employeeWellbeing * factor),
        hourBalancing: Math.round(priorities.hourBalancing * factor),
        operationalEfficiency: Math.round(priorities.operationalEfficiency * factor),
      })
    }
    setHasChanges(true)
  }

  const handleSave = () => {
    // In production, this would save to the database
    setHasChanges(false)
  }

  const priorityOrder = [
    "roleCoverage",
    "customerExperience", 
    "employeeWellbeing",
    "hourBalancing",
    "operationalEfficiency",
  ] as const

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                Scheduling Priorities
              </CardTitle>
              <CardDescription>
                Configure the relative importance of each optimization goal. Weights must sum to 100%.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={resetToDefaults}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
              <Button variant="outline" size="sm" onClick={normalizeWeights}>
                Normalize
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Total indicator */}
          <div className="mb-6 rounded-lg border p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Total Weight</span>
              <Badge variant={isValid ? "default" : "destructive"}>
                {total}%
              </Badge>
            </div>
            <Progress value={total} className="h-2" />
            {!isValid && (
              <p className="mt-2 text-sm text-destructive">
                Weights must sum to exactly 100%. Current total: {total}%
              </p>
            )}
          </div>

          {/* Priority sliders */}
          <div className="space-y-6">
            {priorityOrder.map((key, index) => {
              const info = priorityDescriptions[key]
              const value = priorities[key]
              
              return (
                <div key={key} className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          Priority {index + 1}
                        </Badge>
                        <h4 className="font-medium">{info.name}</h4>
                        <span className="ml-auto font-mono text-sm font-bold">
                          {value}%
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {info.description}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className={`h-3 w-3 rounded-full ${info.color}`} />
                    <Slider
                      value={[value]}
                      onValueChange={([newValue]) => updatePriority(key, newValue)}
                      min={0}
                      max={100}
                      step={5}
                      className="flex-1"
                    />
                  </div>
                  
                  <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-2 text-xs text-muted-foreground">
                    <Info className="h-3 w-3 mt-0.5 shrink-0" />
                    <span>{info.impact}</span>
                  </div>
                  
                  {index < priorityOrder.length - 1 && <Separator className="my-4" />}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Visual breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Priority Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-8 overflow-hidden rounded-lg">
            {priorityOrder.map((key) => {
              const info = priorityDescriptions[key]
              const value = priorities[key]
              if (value === 0) return null
              
              return (
                <div
                  key={key}
                  className={`${info.color} flex items-center justify-center text-xs font-medium text-white transition-all`}
                  style={{ width: `${value}%` }}
                  title={`${info.name}: ${value}%`}
                >
                  {value >= 15 && `${value}%`}
                </div>
              )
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {priorityOrder.map((key) => {
              const info = priorityDescriptions[key]
              return (
                <div key={key} className="flex items-center gap-2 text-xs">
                  <div className={`h-3 w-3 rounded-full ${info.color}`} />
                  <span>{info.name}</span>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Presets */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Quick Presets</CardTitle>
          <CardDescription>Apply common priority configurations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-3">
            <Button
              variant="outline"
              className="h-auto flex-col items-start p-4 text-left"
              onClick={() => {
                setPriorities({
                  roleCoverage: 35,
                  customerExperience: 30,
                  employeeWellbeing: 15,
                  hourBalancing: 10,
                  operationalEfficiency: 10,
                })
                setHasChanges(true)
              }}
            >
              <span className="font-medium">Customer Focus</span>
              <span className="text-xs text-muted-foreground">
                Prioritize coverage and customer experience
              </span>
            </Button>
            <Button
              variant="outline"
              className="h-auto flex-col items-start p-4 text-left"
              onClick={() => {
                setPriorities({
                  roleCoverage: 25,
                  customerExperience: 15,
                  employeeWellbeing: 35,
                  hourBalancing: 15,
                  operationalEfficiency: 10,
                })
                setHasChanges(true)
              }}
            >
              <span className="font-medium">Employee First</span>
              <span className="text-xs text-muted-foreground">
                Prioritize wellbeing and fair hours
              </span>
            </Button>
            <Button
              variant="outline"
              className="h-auto flex-col items-start p-4 text-left"
              onClick={() => {
                setPriorities({
                  roleCoverage: 30,
                  customerExperience: 20,
                  employeeWellbeing: 15,
                  hourBalancing: 10,
                  operationalEfficiency: 25,
                })
                setHasChanges(true)
              }}
            >
              <span className="font-medium">Cost Optimized</span>
              <span className="text-xs text-muted-foreground">
                Balance coverage with efficiency
              </span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      {hasChanges && isValid && (
        <div className="flex justify-end">
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </div>
      )}
    </div>
  )
}
