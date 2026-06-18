"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { CalendarDays } from "lucide-react"
import { cn } from "@/lib/utils"

export interface ForecastDay {
  day_label: string
  date: string
  percent: number
  factor_count: number
  base_hours: number
  adjusted_hours: number
}

export function DemandForecast({ days }: { days: ForecastDay[] }) {
  const maxAdjusted = Math.max(1, ...days.map((d) => d.adjusted_hours))

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <CalendarDays className="h-4 w-4 text-primary" />
          Pronóstico de Demanda Semanal
        </CardTitle>
        <CardDescription>
          Demanda de personal proyectada por día (horas-persona), con el ajuste de Alfred aplicado.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {days.map((d) => {
            const heightPct = Math.round((d.adjusted_hours / maxAdjusted) * 100)
            const basePct = Math.round((d.base_hours / maxAdjusted) * 100)
            const uplifted = d.percent > 0
            return (
              <div key={d.date} className="flex flex-col items-center gap-1.5">
                <span
                  className={cn(
                    "text-[10px] font-medium tabular-nums",
                    uplifted ? "text-primary" : d.percent < 0 ? "text-chart-3" : "text-muted-foreground",
                  )}
                >
                  {d.percent >= 0 ? "+" : ""}
                  {d.percent}%
                </span>
                <div className="relative flex h-32 w-full items-end justify-center rounded-md bg-secondary/40">
                  {/* adjusted bar */}
                  <div
                    className={cn(
                      "absolute bottom-0 w-full rounded-md",
                      uplifted ? "bg-primary/25" : "bg-muted",
                    )}
                    style={{ height: `${heightPct}%` }}
                  />
                  {/* base bar overlay */}
                  <div
                    className="absolute bottom-0 w-full rounded-md bg-primary/60"
                    style={{ height: `${basePct}%` }}
                  />
                  <span className="relative z-10 mb-1 text-[10px] font-semibold tabular-nums text-foreground">
                    {Math.round(d.adjusted_hours)}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-foreground">{d.day_label.slice(0, 3)}</span>
                {d.factor_count > 0 && (
                  <span className="rounded bg-primary/15 px-1 text-[9px] font-medium text-primary">
                    {d.factor_count} factor{d.factor_count > 1 ? "es" : ""}
                  </span>
                )}
              </div>
            )
          })}
        </div>
        <div className="mt-4 flex items-center gap-4 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-primary/60" />
            Demanda base
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-primary/25" />
            Ajuste por demanda
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
