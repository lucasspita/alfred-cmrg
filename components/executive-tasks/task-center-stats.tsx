"use client"

import { Card, CardContent } from "@/components/ui/card"
import { CalendarDays, AlertCircle, Flame, UserCheck } from "lucide-react"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"

export function TaskCenterStats() {
  const { assessment } = useExecutiveTasks()

  const stats = [
    {
      title: "Vencen hoy",
      value: assessment.due_today,
      icon: CalendarDays,
      color: "text-blue-600 bg-blue-100",
    },
    {
      title: "Vencidas",
      value: assessment.overdue,
      icon: AlertCircle,
      color: "text-red-600 bg-red-100",
    },
    {
      title: "Críticas",
      value: assessment.critical,
      icon: Flame,
      color: "text-orange-600 bg-orange-100",
    },
    {
      title: "Asignadas a Lucas",
      value: assessment.assigned_to_lucas,
      icon: UserCheck,
      color: "text-teal-600 bg-teal-100",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="bg-card border-border">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground tabular-nums">{stat.value}</h3>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
