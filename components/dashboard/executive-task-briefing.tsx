"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlfredAvatar } from "@/components/alfred/alfred-avatar"
import { ChevronRight, CalendarDays, AlertCircle, Flame } from "lucide-react"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"

export function ExecutiveTaskBriefing() {
  const { assessment } = useExecutiveTasks()
  const top = assessment.top_recommendation

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
            <AlfredAvatar size="sm" showStatus status="online" />
            Resumen de tareas
          </CardTitle>
          <Button asChild variant="ghost" size="sm" className="gap-1">
            <Link href="/tasks">
              Centro de tareas
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          <Stat icon={CalendarDays} label="Hoy" value={assessment.due_today} tone="text-blue-600" />
          <Stat icon={AlertCircle} label="Vencidas" value={assessment.overdue} tone="text-red-600" />
          <Stat icon={Flame} label="Críticas" value={assessment.critical} tone="text-orange-600" />
        </div>

        {top ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 dark:border-amber-800 dark:bg-amber-950/20">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                Alfred prioriza
              </p>
              <Badge variant="secondary" className="text-[10px]">Prioridad #1</Badge>
            </div>
            <p className="mt-1 text-sm font-medium text-foreground">{top.title}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{top.reason}</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No hay tareas activas. Todo al día.</p>
        )}
      </CardContent>
    </Card>
  )
}

function Stat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof CalendarDays
  label: string
  value: number
  tone: string
}) {
  return (
    <div className="rounded-lg bg-secondary/50 p-2.5 text-center">
      <Icon className={`mx-auto h-4 w-4 ${tone}`} />
      <p className="mt-1 text-xl font-bold text-foreground tabular-nums">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  )
}
