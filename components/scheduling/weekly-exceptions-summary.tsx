"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { UserX, Plane, Stethoscope, Ban, TrendingUp, Clock, Sparkles, ShieldAlert } from "lucide-react"
import { useWeeklyExceptions } from "@/lib/weekly-exceptions-store"
import { realEmployees } from "@/lib/real-employees-data"
import {
  dateInRange,
  SPECIAL_DEMAND_LABELS,
  type WeeklyException,
} from "@/lib/types/weekly-exceptions"

const EMPLOYEE_NAME: Record<string, string> = Object.fromEntries(
  realEmployees.map((e) => [e.id, `${e.personal.first_name} ${e.personal.last_name}`]),
)

function nameOf(ex: WeeklyException): string {
  return EMPLOYEE_NAME[ex.employee_id || ""] || "Empleado"
}

/**
 * Pre-generation validation summary. Shows which exceptions are active for the
 * selected week so Lucas can review them before generating the schedule.
 */
export function WeeklyExceptionsSummary({ weekStart }: { weekStart: string }) {
  const { exceptions } = useWeeklyExceptions()

  // The week runs Monday (weekStart) through Sunday (weekStart + 6 days)
  const weekEnd = useMemo(() => {
    const d = new Date(weekStart + "T00:00:00")
    d.setDate(d.getDate() + 6)
    return d.toISOString().split("T")[0]
  }, [weekStart])

  const active = useMemo(
    () =>
      exceptions.filter((ex) => {
        // Exception is active if its range overlaps the target week
        return ex.start_date <= weekEnd && ex.end_date >= weekStart
      }),
    [exceptions, weekStart, weekEnd],
  )

  const unavailable = active.filter((e) => e.type === "unavailable" || e.type === "limited_availability")
  const vacations = active.filter((e) => e.type === "vacation")
  const sick = active.filter((e) => e.type === "sick_leave")
  const noSplit = active.filter((e) => e.type === "no_split_shifts")
  const extra = active.filter((e) => e.type === "extra_availability")
  const demand = active.filter((e) => e.type === "special_demand")

  if (active.length === 0) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary">
            <ShieldAlert className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">
            No hay excepciones activas para esta semana. Alfred usará la disponibilidad normal.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <ShieldAlert className="h-4 w-4 text-chart-3" />
          Validación: excepciones activas esta semana
          <Badge variant="secondary" className="ml-auto">
            {active.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        <SummaryGroup
          icon={Plane}
          tone="chart-1"
          title="En vacaciones"
          items={vacations.map((e) => nameOf(e))}
        />
        <SummaryGroup
          icon={Stethoscope}
          tone="destructive"
          title="Licencia médica"
          items={sick.map((e) => nameOf(e))}
        />
        <SummaryGroup
          icon={UserX}
          tone="chart-3"
          title="No disponibles / limitados"
          items={unavailable.map(
            (e) =>
              `${nameOf(e)}${
                !e.applies_all_day && e.start_time && e.end_time ? ` (${e.start_time}–${e.end_time})` : ""
              }`,
          )}
        />
        <SummaryGroup
          icon={Ban}
          tone="chart-4"
          title="Sin turnos partidos"
          items={noSplit.map((e) => nameOf(e))}
        />
        <SummaryGroup
          icon={Sparkles}
          tone="chart-2"
          title="Disponibilidad extra"
          items={extra.map((e) => nameOf(e))}
        />
        <SummaryGroup
          icon={TrendingUp}
          tone="chart-5"
          title="Eventos de demanda"
          items={demand.map(
            (e) =>
              `${
                e.demand_kind && SPECIAL_DEMAND_LABELS[e.demand_kind]
                  ? SPECIAL_DEMAND_LABELS[e.demand_kind]
                  : "Evento"
              } (+${Math.round(((e.staffing_multiplier ?? 1.2) - 1) * 100)}%)`,
          )}
        />
      </CardContent>
    </Card>
  )
}

function SummaryGroup({
  icon: Icon,
  tone,
  title,
  items,
}: {
  icon: React.ElementType
  tone: string
  title: string
  items: string[]
}) {
  if (items.length === 0) return null
  return (
    <div className="rounded-lg border border-border bg-secondary/30 p-3">
      <div className="flex items-center gap-2">
        <Icon className={`h-4 w-4 text-${tone}`} />
        <span className="text-xs font-medium text-foreground">{title}</span>
        <Badge variant="secondary" className="ml-auto text-xs">
          {items.length}
        </Badge>
      </div>
      <ul className="mt-2 space-y-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <Clock className="mt-0.5 h-3 w-3 shrink-0 opacity-50" />
            {it}
          </li>
        ))}
      </ul>
    </div>
  )
}
