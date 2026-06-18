"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, UserCheck, Clock, AlertTriangle } from "lucide-react"
import { realEmployees, calculateRealCompositeScore } from "@/lib/real-employees-data"

export function EmployeeStats() {
  const activeEmployees = realEmployees.filter(e => e.employment.status === "active")
  const onLeave = realEmployees.filter(e => e.employment.status === "on_leave")
  const training = realEmployees.filter(e => e.employment.status === "training")
  
  const avgReliability = Math.round(
    activeEmployees.reduce((sum, e) => sum + e.performance.reliability.score, 0) / activeEmployees.length
  )
  
  const highFatigue = activeEmployees.filter(e => e.performance.fatigue.score > 60)
  
  const avgComposite = Math.round(
    activeEmployees.reduce((sum, e) => sum + calculateRealCompositeScore(e), 0) / activeEmployees.length
  )

  const stats = [
    {
      title: "Active Staff",
      value: activeEmployees.length.toString(),
      subtitle: `${onLeave.length} on leave, ${training.length} training`,
      icon: Users,
      trend: `${realEmployees.length} total`,
    },
    {
      title: "Avg Reliability",
      value: `${avgReliability}%`,
      subtitle: "Based on punctuality & attendance",
      icon: UserCheck,
      trend: avgReliability >= 90 ? "Excellent" : avgReliability >= 80 ? "Good" : "Needs attention",
    },
    {
      title: "Fatigue Alerts",
      value: highFatigue.length.toString(),
      subtitle: "Employees with fatigue > 60%",
      icon: Clock,
      trend: highFatigue.length === 0 ? "All good" : "Review schedules",
    },
    {
      title: "Team Score",
      value: avgComposite.toString(),
      subtitle: "Composite performance score",
      icon: AlertTriangle,
      trend: avgComposite >= 80 ? "Strong team" : "Room for growth",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stat.value}</div>
            <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
            <p className="text-xs text-primary mt-1">{stat.trend}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
