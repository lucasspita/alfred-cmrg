"use client"

import { Card, CardContent } from "@/components/ui/card"
import { MessageCircle, CheckCircle2, XCircle, Clock } from "lucide-react"
import { sampleActivityLogs } from "@/lib/telegram-sample-data"

export function ActivityLogsStats() {
  const todayLogs = sampleActivityLogs.filter(
    l => l.timestamp > new Date(Date.now() - 24 * 60 * 60 * 1000)
  )
  const successfulLogs = todayLogs.filter(l => l.success)
  const failedLogs = todayLogs.filter(l => !l.success)
  const avgDuration = todayLogs.length > 0
    ? Math.round(todayLogs.reduce((sum, l) => sum + l.duration, 0) / todayLogs.length)
    : 0

  const stats = [
    {
      label: "Total Commands",
      value: todayLogs.length.toString(),
      icon: MessageCircle,
      color: "text-primary",
      bgColor: "bg-primary/10",
      subtext: "Last 24 hours",
    },
    {
      label: "Successful",
      value: successfulLogs.length.toString(),
      icon: CheckCircle2,
      color: "text-green-600",
      bgColor: "bg-green-50",
      subtext: `${todayLogs.length > 0 ? Math.round((successfulLogs.length / todayLogs.length) * 100) : 0}% success rate`,
    },
    {
      label: "Failed",
      value: failedLogs.length.toString(),
      icon: XCircle,
      color: "text-red-600",
      bgColor: "bg-red-50",
      subtext: failedLogs.length > 0 ? "Requires attention" : "All good",
    },
    {
      label: "Avg. Response",
      value: `${avgDuration}ms`,
      icon: Clock,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      subtext: avgDuration < 200 ? "Excellent" : avgDuration < 500 ? "Good" : "Needs improvement",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-lg font-semibold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.subtext}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
