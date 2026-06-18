"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { AlertTriangle, ArrowDown, ArrowUp, Flame, Sparkles, CheckCircle2 } from "lucide-react"
import { generateWeeklySchedule, type BlockCoverage } from "@/lib/weekly-schedule-engine"
import { useDemandMatrix } from "@/lib/demand-matrix-store"
import { useWeeklyExceptions } from "@/lib/weekly-exceptions-store"
import { cn } from "@/lib/utils"

function getNextMonday(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = (8 - day) % 7 || 7
  d.setDate(d.getDate() + diff)
  return d.toISOString().slice(0, 10)
}

interface PeriodRow {
  day_label: string
  block: BlockCoverage
}

function scoreTone(score: number) {
  if (score >= 85) return { text: "text-chart-2", label: "Óptima" }
  if (score >= 65) return { text: "text-chart-4", label: "Aceptable" }
  return { text: "text-destructive", label: "Insuficiente" }
}

export function CoverageAnalysis() {
  const { matrix, multipliers } = useDemandMatrix()
  const { exceptions } = useWeeklyExceptions()

  const schedule = useMemo(
    () =>
      generateWeeklySchedule(getNextMonday(), {
        exceptions,
        demandMatrix: matrix,
        demandMultipliers: multipliers,
      }),
    [matrix, multipliers, exceptions],
  )

  const { understaffed, overstaffed, peakRows, peakMet, peakTotal } = useMemo(() => {
    const understaffed: PeriodRow[] = []
    const overstaffed: PeriodRow[] = []
    const peakRows: PeriodRow[] = []
    let peakMet = 0
    let peakTotal = 0
    schedule.days.forEach((d) => {
      d.coverage.blocks.forEach((b) => {
        if (!b.met) understaffed.push({ day_label: d.day_label, block: b })
        if (b.actual > b.target) overstaffed.push({ day_label: d.day_label, block: b })
        if (b.is_peak) {
          peakTotal += 1
          if (b.met) peakMet += 1
          peakRows.push({ day_label: d.day_label, block: b })
        }
      })
    })
    return { understaffed, overstaffed, peakRows, peakMet, peakTotal }
  }, [schedule])

  const coverage = schedule.scores.coverage
  const tone = scoreTone(coverage)
  const coverageRecs = schedule.recommendations.filter((r) => r.type === "coverage")
  const criticalCount = schedule.violations.filter((v) => v.severity === "critical").length

  return (
    <div className="space-y-4">
      {/* Score cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs font-medium text-muted-foreground">Puntaje de cobertura</p>
            <p className={cn("mt-1 text-3xl font-semibold tabular-nums", tone.text)}>{coverage}</p>
            <Progress value={coverage} className="mt-2 h-1.5" />
            <p className="mt-1.5 text-xs text-muted-foreground">{tone.label}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs font-medium text-muted-foreground">Picos cubiertos</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
              {peakMet}
              <span className="text-base text-muted-foreground">/{peakTotal}</span>
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">Bloques pico que alcanzan el objetivo</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs font-medium text-muted-foreground">Periodos sub-cubiertos</p>
            <p
              className={cn(
                "mt-1 text-3xl font-semibold tabular-nums",
                understaffed.length ? "text-destructive" : "text-chart-2",
              )}
            >
              {understaffed.length}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {criticalCount} crítico(s) bajo el mínimo
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs font-medium text-muted-foreground">Periodos sobre-cubiertos</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">{overstaffed.length}</p>
            <p className="mt-1.5 text-xs text-muted-foreground">Por encima del objetivo de demanda</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Understaffed */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ArrowDown className="h-4 w-4 text-destructive" />
              Periodos sub-cubiertos
            </CardTitle>
            <CardDescription>Bloques por debajo del objetivo de demanda.</CardDescription>
          </CardHeader>
          <CardContent>
            {understaffed.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-chart-2" />
                Todos los bloques alcanzan el objetivo.
              </p>
            ) : (
              <ul className="space-y-2">
                {understaffed.map((r, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
                  >
                    <span className="min-w-0">
                      <span className="font-medium text-foreground">{r.day_label}</span>{" "}
                      <span className="text-muted-foreground tabular-nums">
                        {r.block.start}-{r.block.end}
                      </span>
                      {r.block.is_peak && (
                        <Badge variant="secondary" className="ml-2 text-[10px]">
                          Pico
                        </Badge>
                      )}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 tabular-nums font-medium",
                        r.block.below_minimum ? "text-destructive" : "text-chart-4",
                      )}
                    >
                      {r.block.actual}/{r.block.target}
                      {r.block.below_minimum && (
                        <span className="ml-1 text-[10px] uppercase">{"< mín " + r.block.minimum}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Overstaffed */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ArrowUp className="h-4 w-4 text-chart-4" />
              Periodos sobre-cubiertos
            </CardTitle>
            <CardDescription>Bloques por encima del objetivo (posible ahorro).</CardDescription>
          </CardHeader>
          <CardContent>
            {overstaffed.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-chart-2" />
                Sin exceso de personal.
              </p>
            ) : (
              <ul className="space-y-2">
                {overstaffed.map((r, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
                  >
                    <span className="min-w-0">
                      <span className="font-medium text-foreground">{r.day_label}</span>{" "}
                      <span className="text-muted-foreground tabular-nums">
                        {r.block.start}-{r.block.end}
                      </span>
                    </span>
                    <span className="shrink-0 tabular-nums font-medium text-chart-4">
                      +{r.block.actual - r.block.target} ({r.block.actual}/{r.block.target})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Peak analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Flame className="h-4 w-4 text-primary" />
            Análisis de personal en picos
          </CardTitle>
          <CardDescription>Cobertura de cada bloque pico durante la semana.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {peakRows.map((r, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-center justify-between rounded-md border px-3 py-2 text-sm",
                  r.block.below_minimum
                    ? "border-destructive/40 bg-destructive/5"
                    : r.block.met
                      ? "border-chart-2/40 bg-chart-2/5"
                      : "border-chart-4/40 bg-chart-4/5",
                )}
              >
                <span className="min-w-0">
                  <span className="font-medium text-foreground">{r.day_label}</span>
                  <span className="block text-xs text-muted-foreground tabular-nums">
                    {r.block.start}-{r.block.end}
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 tabular-nums font-semibold",
                    r.block.below_minimum ? "text-destructive" : r.block.met ? "text-chart-2" : "text-chart-4",
                  )}
                >
                  {r.block.actual}/{r.block.target}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Alfred recommendations */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-primary" />
            Recomendaciones de Alfred
          </CardTitle>
          <CardDescription>Basadas en la cobertura de la matriz de demanda.</CardDescription>
        </CardHeader>
        <CardContent>
          {coverageRecs.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-chart-2" />
              La demanda está cubierta. No se requieren refuerzos esta semana.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {coverageRecs.map((rec, i) => (
                <li key={i} className="flex gap-2.5 text-sm text-foreground">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="leading-relaxed text-pretty">{rec.message}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
