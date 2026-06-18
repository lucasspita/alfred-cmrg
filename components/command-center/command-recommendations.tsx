"use client"

import { useMemo } from "react"
import { useCommandCenter } from "@/lib/command-center-store"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import { commandRecommendations } from "@/lib/alfred-command-agenda"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlfredAvatar } from "@/components/alfred/alfred-avatar"
import { AlertTriangle, Info, AlertOctagon } from "lucide-react"

const SEVERITY_STYLE = {
  info: { icon: Info, cls: "text-muted-foreground", ring: "border-border bg-muted/40" },
  warning: { icon: AlertTriangle, cls: "text-accent-foreground", ring: "border-accent/30 bg-accent/10" },
  critical: { icon: AlertOctagon, cls: "text-destructive", ring: "border-destructive/30 bg-destructive/10" },
} as const

export function CommandRecommendations() {
  const { reminders, events, followUps } = useCommandCenter()
  const { tasks } = useExecutiveTasks()
  const today = new Date().toISOString().slice(0, 10)

  const recs = useMemo(
    () => commandRecommendations({ tasks, reminders, events, followUps, today }),
    [tasks, reminders, events, followUps, today],
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <AlfredAvatar size="sm" />
          Alfred recomienda
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {recs.map((r) => {
          const s = SEVERITY_STYLE[r.severity]
          const Icon = s.icon
          return (
            <div key={r.id} className={`flex items-start gap-2 rounded-lg border p-3 ${s.ring}`}>
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${s.cls}`} />
              <p className="text-sm text-foreground text-pretty">{r.text}</p>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
