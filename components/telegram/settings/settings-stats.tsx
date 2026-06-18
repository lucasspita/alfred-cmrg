"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Bot, Users, Bell, Activity } from "lucide-react"
import { sampleTelegramUsers, sampleNotificationRules, sampleActivityLogs } from "@/lib/telegram-sample-data"

export function TelegramSettingsStats() {
  const authorizedUsers = sampleTelegramUsers.filter(u => u.isAuthorized).length
  const pendingUsers = sampleTelegramUsers.filter(u => !u.isAuthorized).length
  const activeRules = sampleNotificationRules.filter(r => r.isActive).length
  const todayLogs = sampleActivityLogs.filter(
    l => l.timestamp > new Date(Date.now() - 24 * 60 * 60 * 1000)
  ).length

  const stats = [
    {
      label: "Bot Status",
      value: "Online",
      icon: Bot,
      color: "text-green-600",
      bgColor: "bg-green-50",
      subtext: "Connected & Active",
    },
    {
      label: "Authorized Users",
      value: authorizedUsers.toString(),
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      subtext: `${pendingUsers} pending`,
    },
    {
      label: "Active Rules",
      value: activeRules.toString(),
      icon: Bell,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
      subtext: `${sampleNotificationRules.length} total`,
    },
    {
      label: "Today's Actions",
      value: todayLogs.toString(),
      icon: Activity,
      color: "text-primary",
      bgColor: "bg-primary/10",
      subtext: "Commands processed",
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
