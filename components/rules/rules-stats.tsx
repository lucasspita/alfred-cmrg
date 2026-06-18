"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, AlertTriangle, Settings2, ClipboardList } from "lucide-react"
import { defaultHardConstraints, defaultSoftPreferences, defaultOperationalTasks } from "@/lib/default-store-rules"

export function RulesStats() {
  const activeHardConstraints = defaultHardConstraints.filter(c => c.isActive).length
  const activeSoftPreferences = defaultSoftPreferences.filter(p => p.isActive).length
  const activeTasks = defaultOperationalTasks.filter(t => t.isActive).length

  const stats = [
    {
      title: "Hard Constraints",
      value: activeHardConstraints,
      total: defaultHardConstraints.length,
      icon: Shield,
      description: "Must be satisfied",
      color: "text-red-600",
    },
    {
      title: "Soft Preferences",
      value: activeSoftPreferences,
      total: defaultSoftPreferences.length,
      icon: Settings2,
      description: "Optimized when possible",
      color: "text-amber-600",
    },
    {
      title: "Operational Tasks",
      value: activeTasks,
      total: defaultOperationalTasks.length,
      icon: ClipboardList,
      description: "Recurring tasks",
      color: "text-blue-600",
    },
    {
      title: "Violations Today",
      value: 0,
      icon: AlertTriangle,
      description: "No violations",
      color: "text-green-600",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <Icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stat.value}
                {stat.total !== undefined && (
                  <span className="text-sm font-normal text-muted-foreground">
                    /{stat.total}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
