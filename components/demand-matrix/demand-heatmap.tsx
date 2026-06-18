"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { useDemandMatrix } from "@/lib/demand-matrix-store"
import {
  DEMAND_DAY_TYPES,
  DEMAND_DAY_LABELS,
  combinedMultiplierFactor,
  timeToMinutes,
  type DemandBlock,
} from "@/lib/types/demand-matrix"
import { cn } from "@/lib/utils"

// Hours shown across the top (store hours 07:00 - 22:00)
const HOURS = Array.from({ length: 15 }, (_, i) => 7 + i) // 7..21 (each = hour starting)

function blockAtHour(blocks: DemandBlock[], hour: number): DemandBlock | null {
  const m = hour * 60
  return blocks.find((b) => timeToMinutes(b.start) <= m && timeToMinutes(b.end) > m) ?? null
}

function intensityClass(target: number, isPeak: boolean): string {
  if (target <= 0) return "bg-muted/20 text-muted-foreground/40"
  if (target <= 2) return "bg-chart-2/20 text-foreground"
  if (target === 3) return "bg-chart-2/40 text-foreground"
  if (target === 4) return cn("bg-primary/50 text-foreground", isPeak && "bg-primary/60")
  return "bg-primary text-primary-foreground" // 5+
}

export function DemandHeatmap() {
  const { matrix, multipliers } = useDemandMatrix()
  const factor = combinedMultiplierFactor(multipliers)
  const scaled = factor > 1

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Mapa de calor de demanda</CardTitle>
        <CardDescription>
          Personal objetivo por día y hora{scaled ? " (con multiplicadores activos aplicados)" : ""}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="min-w-[760px]">
            {/* Hour header */}
            <div className="flex items-center gap-1 pl-24">
              {HOURS.map((h) => (
                <div key={h} className="flex-1 text-center text-[10px] text-muted-foreground tabular-nums">
                  {String(h).padStart(2, "0")}
                </div>
              ))}
            </div>

            {/* Rows */}
            <div className="mt-1 space-y-1">
              {DEMAND_DAY_TYPES.map((day) => {
                const blocks = matrix[day]
                return (
                  <div key={day} className="flex items-center gap-1">
                    <div className="w-24 shrink-0 truncate pr-2 text-xs font-medium text-foreground">
                      {DEMAND_DAY_LABELS[day]}
                    </div>
                    {HOURS.map((h) => {
                      const b = blockAtHour(blocks, h)
                      const baseTarget = b?.target ?? 0
                      const target = b && scaled ? Math.max(baseTarget, Math.round(baseTarget * factor)) : baseTarget
                      return (
                        <div
                          key={h}
                          title={
                            b
                              ? `${DEMAND_DAY_LABELS[day]} ${b.start}-${b.end} · objetivo ${target}${
                                  b.is_peak ? " · pico" : ""
                                }`
                              : `${DEMAND_DAY_LABELS[day]} ${String(h).padStart(2, "0")}:00 · cerrado`
                          }
                          className={cn(
                            "flex h-8 flex-1 items-center justify-center rounded text-[11px] font-medium tabular-nums",
                            intensityClass(target, !!b?.is_peak),
                            b?.is_peak && "ring-1 ring-inset ring-primary/70",
                          )}
                        >
                          {target > 0 ? target : ""}
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>

            {/* Legend */}
            <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">Intensidad:</span>
              {[
                { label: "1-2", cls: "bg-chart-2/20" },
                { label: "3", cls: "bg-chart-2/40" },
                { label: "4", cls: "bg-primary/50" },
                { label: "5+", cls: "bg-primary" },
              ].map((l) => (
                <span key={l.label} className="flex items-center gap-1.5">
                  <span className={cn("h-3 w-3 rounded", l.cls)} />
                  {l.label}
                </span>
              ))}
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded ring-1 ring-inset ring-primary/70" />
                Pico
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
