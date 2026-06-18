"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BarChart3, Flame, Clock } from "lucide-react"
import type { DemandAssessment } from "@/lib/types/demand-intelligence"
import type { DayOfWeek } from "@/lib/types/employee"
import { cn } from "@/lib/utils"

const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: "Lunes",
  tuesday: "Martes",
  wednesday: "Miércoles",
  thursday: "Jueves",
  friday: "Viernes",
  saturday: "Sábado",
  sunday: "Domingo",
}

export function StaffingImpact({ assessment }: { assessment: DemandAssessment }) {
  const impacts = assessment.block_impacts
  const totalExtra = impacts.reduce((acc, b) => acc + b.extra_staff, 0)

  // Group impacts by day for a readable layout
  const byDay = new Map<DayOfWeek, typeof impacts>()
  for (const b of impacts) {
    const arr = byDay.get(b.day) ?? []
    arr.push(b)
    byDay.set(b.day, arr)
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <BarChart3 className="h-4 w-4 text-primary" />
          Análisis de Impacto en Dotación
        </CardTitle>
        <CardDescription>
          Cómo cambian los objetivos de personal por bloque cuando se aplican los factores de demanda.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat label="Bloques afectados" value={`${impacts.length}`} />
          <Stat label="Empleados-bloque extra" value={`+${totalExtra}`} accent />
          <Stat label="Horas-persona extra" value={`~${assessment.extra_person_hours}`} accent icon={Clock} />
        </div>

        {impacts.length === 0 ? (
          <p className="rounded-lg bg-secondary/40 p-4 text-center text-sm text-muted-foreground">
            Sin factores activos: los objetivos de dotación se mantienen en la línea base de la Matriz de Demanda.
          </p>
        ) : (
          <div className="space-y-3">
            {Array.from(byDay.entries()).map(([day, blocks]) => (
              <div key={day} className="rounded-lg border border-border">
                <div className="border-b border-border bg-secondary/30 px-3 py-1.5 text-xs font-semibold text-foreground">
                  {DAY_LABELS[day]}
                </div>
                <div className="divide-y divide-border">
                  {blocks.map((b, i) => (
                    <div key={i} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                      <span className="flex items-center gap-1.5 text-foreground">
                        {b.is_peak && <Flame className="h-3 w-3 text-chart-2" aria-hidden />}
                        {b.start}–{b.end}
                      </span>
                      <span className="flex items-center gap-2 tabular-nums">
                        <span className="text-muted-foreground">{b.baseline_target}</span>
                        <span className="text-muted-foreground/60">→</span>
                        <span className="font-semibold text-foreground">{b.adjusted_target}</span>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px]",
                            b.is_peak
                              ? "border-chart-2/40 bg-chart-2/10 text-chart-2"
                              : "border-primary/30 bg-primary/10 text-primary",
                          )}
                        >
                          +{b.extra_staff}
                        </Badge>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function Stat({
  label,
  value,
  accent,
  icon: Icon,
}: {
  label: string
  value: string
  accent?: boolean
  icon?: React.ElementType
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </p>
      <p className={cn("mt-1 text-xl font-bold tabular-nums", accent ? "text-primary" : "text-foreground")}>{value}</p>
    </div>
  )
}
