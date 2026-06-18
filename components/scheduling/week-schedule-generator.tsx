"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  CalendarRange,
  Play,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Coffee,
  CreditCard,
  Users,
  ShieldCheck,
  Sunrise,
  Sunset,
  ChevronDown,
  Info,
  Package,
  Flame,
} from "lucide-react"
import { generateWeeklySchedule, type WeeklySchedule, type ShiftAssignment } from "@/lib/weekly-schedule-engine"
import { useWeeklyExceptions } from "@/lib/weekly-exceptions-store"
import { useDemandMatrix } from "@/lib/demand-matrix-store"
import { useDemandHistory } from "@/lib/demand-intelligence-store"
import { WeeklyExceptionsSummary } from "@/components/scheduling/weekly-exceptions-summary"
import { AlfredDemandPanel } from "@/components/demand-intelligence/alfred-demand-panel"
import { cn } from "@/lib/utils"

const STATION_META: Record<
  ShiftAssignment["station"],
  { label: string; icon: React.ElementType; className: string }
> = {
  cash_register: { label: "Caja", icon: CreditCard, className: "bg-chart-1/15 text-chart-1 border-chart-1/30" },
  coffee_station: { label: "Café", icon: Coffee, className: "bg-chart-2/15 text-chart-2 border-chart-2/30" },
  floor_service: { label: "Piso", icon: Users, className: "bg-chart-4/15 text-chart-4 border-chart-4/30" },
  supervision: { label: "Supervisión", icon: ShieldCheck, className: "bg-chart-5/15 text-chart-5 border-chart-5/30" },
}

function getNextMonday(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = (8 - day) % 7 || 7
  d.setDate(d.getDate() + diff)
  return d.toISOString().split("T")[0]
}

function scoreColor(score: number): string {
  if (score >= 85) return "text-chart-2"
  if (score >= 65) return "text-chart-3"
  return "text-destructive"
}

export function WeekScheduleGenerator() {
  const { exceptions } = useWeeklyExceptions()
  const { matrix, multipliers } = useDemandMatrix()
  const { recordAdjustment } = useDemandHistory()
  const [schedule, setSchedule] = useState<WeeklySchedule | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [lucasWeekend, setLucasWeekend] = useState(false)
  const [expandedAssignment, setExpandedAssignment] = useState<string | null>(null)

  const weekStart = getNextMonday()

  const handleGenerate = () => {
    setIsGenerating(true)
    setTimeout(() => {
      const result = generateWeeklySchedule(weekStart, {
        lucasWorksWeekend: lucasWeekend,
        exceptions,
        demandMatrix: matrix,
        demandMultipliers: multipliers,
      })
      setSchedule(result)
      const di = result.demand_intelligence
      recordAdjustment({
        week_start: result.week_start,
        active_factors: di.active_factors,
        combined_percent: di.combined_percent,
        extra_person_hours: di.extra_person_hours,
        coverage_score: result.scores.coverage,
        overall_score: result.scores.overall,
      })
      setIsGenerating(false)
    }, 900)
  }

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <Card className="bg-card border-border">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <CalendarRange className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Motor de Programación de Alfred</h2>
              <p className="mt-0.5 text-sm text-muted-foreground text-pretty">
                Genera el horario semanal aplicando reglas operativas, no turnos estáticos.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch id="lucas-weekend" checked={lucasWeekend} onCheckedChange={setLucasWeekend} />
              <label htmlFor="lucas-weekend" className="text-xs text-muted-foreground">
                Lucas cubre fin de semana
              </label>
            </div>
            <Button onClick={handleGenerate} disabled={isGenerating} className="shrink-0">
              {isGenerating ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-b-transparent" />
                  Generando...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Generar Semana
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Active weekly exceptions that will be applied as hard constraints */}
      <WeeklyExceptionsSummary weekStart={weekStart} />

      {!schedule && !isGenerating && (
        <Card className="border-dashed border-border bg-card">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
              <CalendarRange className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">Sin horario generado</p>
            <p className="max-w-sm text-sm text-muted-foreground text-pretty">
              Presiona &quot;Generar Semana&quot; para que Alfred construya el horario óptimo evaluando disponibilidad,
              capacidades, picos de demanda y bienestar del equipo.
            </p>
          </CardContent>
        </Card>
      )}

      {schedule && (
        <>
          {/* Scores */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ScoreCard label="Puntaje General" value={schedule.scores.overall} primary />
            <ScoreCard label="Cobertura" value={schedule.scores.coverage} />
            <ScoreCard label="Fatiga" value={schedule.scores.fatigue} />
            <ScoreCard label="Equidad" value={schedule.scores.fairness} />
          </div>

          {/* Alfred demand intelligence assessment for this week */}
          <AlfredDemandPanel assessment={schedule.demand_intelligence} />

          {/* Weekly grid */}
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {schedule.days.map((day) => (
                <Card key={day.day} className="bg-card border-border">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-sm font-semibold text-foreground">{day.day_label}</CardTitle>
                        {day.is_stock_count_day && (
                          <Badge variant="outline" className="gap-1 border-chart-3/40 bg-chart-3/10 text-chart-3">
                            <Package className="h-3 w-3" />
                            Conteo de stock
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CoverageDot ok={day.coverage.has_cashier} label="Caja" icon={CreditCard} />
                        <CoverageDot ok={day.coverage.has_coffee_station} label="Café" icon={Coffee} />
                        <CoverageDot ok={day.coverage.has_floor_service} label="Piso" icon={Users} />
                        <CoverageDot ok={day.coverage.has_opening_leader} label="Apertura" icon={Sunrise} />
                        <CoverageDot ok={day.coverage.has_closing_leader} label="Cierre" icon={Sunset} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span
                        className={cn(
                          "font-medium",
                          day.coverage.peak_actual >= day.coverage.peak_target
                            ? "text-chart-2"
                            : day.coverage.peak_actual >= 4
                              ? "text-chart-3"
                              : "text-destructive"
                        )}
                      >
                        {day.coverage.peak_actual}/{day.coverage.peak_target}
                      </span>
                      empleados en pico
                      <span className="text-muted-foreground/60">·</span>
                      <span className="font-medium text-foreground">
                        {day.coverage.blocks_met}/{day.coverage.blocks_total}
                      </span>
                      bloques cubiertos
                    </div>
                    {/* Time-block coverage strip (primary objective) */}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {day.coverage.blocks.map((b) => (
                        <div
                          key={`${b.start}-${b.end}`}
                          title={`${b.label} ${b.start}–${b.end}: ${b.actual}/${b.target}${b.is_peak ? " (pico)" : ""}`}
                          className={cn(
                            "flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium tabular-nums",
                            b.met
                              ? b.is_peak
                                ? "border-chart-2/40 bg-chart-2/10 text-chart-2"
                                : "border-border bg-secondary/50 text-muted-foreground"
                              : b.is_peak
                                ? "border-destructive/50 bg-destructive/10 text-destructive"
                                : "border-chart-3/40 bg-chart-3/10 text-chart-3"
                          )}
                        >
                          {b.is_peak && <Flame className="h-2.5 w-2.5" aria-hidden />}
                          <span>{b.start}</span>
                          <span className="opacity-70">
                            {b.actual}/{b.target}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {day.assignments.map((a, i) => {
                      const key = `${day.day}-${a.employee_id}-${i}`
                      const station = STATION_META[a.station]
                      const StationIcon = station.icon
                      const isOpen = expandedAssignment === key
                      return (
                        <Collapsible
                          key={key}
                          open={isOpen}
                          onOpenChange={(o) => setExpandedAssignment(o ? key : null)}
                        >
                          <div className="rounded-lg border border-border bg-secondary/30">
                            <CollapsibleTrigger className="flex w-full items-center gap-3 p-3 text-left">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                {a.initials}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="truncate text-sm font-medium text-foreground">
                                    {a.employee_name}
                                  </span>
                                  {a.is_opening_leader && (
                                    <Sunrise className="h-3.5 w-3.5 shrink-0 text-chart-3" aria-label="Líder de apertura" />
                                  )}
                                  {a.is_closing_leader && (
                                    <Sunset className="h-3.5 w-3.5 shrink-0 text-chart-5" aria-label="Líder de cierre" />
                                  )}
                                </div>
                                <span className="text-xs text-muted-foreground">{a.role}</span>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <Badge variant="outline" className={cn("gap-1 text-xs", station.className)}>
                                  <StationIcon className="h-3 w-3" />
                                  {station.label}
                                </Badge>
                                <span className="hidden text-xs tabular-nums text-muted-foreground sm:inline">
                                  {a.start_time}–{a.end_time}
                                </span>
                                <ChevronDown
                                  className={cn(
                                    "h-4 w-4 text-muted-foreground transition-transform",
                                    isOpen && "rotate-180"
                                  )}
                                />
                              </div>
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                              <div className="border-t border-border px-3 py-2.5">
                                <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-foreground">
                                  <Info className="h-3 w-3 text-primary" />
                                  Por qué Alfred lo asignó
                                </p>
                                <ul className="space-y-1">
                                  {a.reasons.map((r, ri) => (
                                    <li key={ri} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                                      {r}
                                    </li>
                                  ))}
                                  <li className="flex items-start gap-1.5 text-xs text-muted-foreground sm:hidden">
                                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                                    Turno {a.start_time}–{a.end_time} ({a.hours}h)
                                  </li>
                                </ul>
                              </div>
                            </CollapsibleContent>
                          </div>
                        </Collapsible>
                      )
                    })}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Sidebar: violations, recs, hours */}
            <div className="space-y-4">
              {/* Violations */}
              <Card className="bg-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <AlertTriangle className="h-4 w-4 text-chart-3" />
                    Violaciones de Reglas
                    <Badge variant="secondary" className="ml-auto">
                      {schedule.violations.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {schedule.violations.length === 0 ? (
                    <div className="flex items-center gap-2 rounded-lg bg-chart-2/10 p-3 text-sm text-chart-2">
                      <CheckCircle2 className="h-4 w-4" />
                      Todas las reglas cumplidas
                    </div>
                  ) : (
                    schedule.violations.map((v, i) => (
                      <div
                        key={i}
                        className={cn(
                          "flex items-start gap-2 rounded-lg p-2.5 text-xs",
                          v.severity === "critical"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-chart-3/10 text-chart-3"
                        )}
                      >
                        {v.severity === "critical" ? (
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        )}
                        <span>{v.message}</span>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card className="bg-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Lightbulb className="h-4 w-4 text-chart-3" />
                    Recomendaciones
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {schedule.recommendations.map((r, i) => (
                    <div key={i} className="flex items-start gap-2 rounded-lg bg-secondary/40 p-2.5 text-xs text-muted-foreground">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-chart-3" />
                      <span className="text-pretty">{r.message}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Hours distribution */}
              <Card className="bg-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    Horas por Empleado
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {schedule.employee_hours
                    .filter((eh) => eh.hours > 0)
                    .sort((a, b) => b.hours - a.hours)
                    .map((eh) => {
                      const pct = Math.min((eh.hours / eh.max) * 100, 100)
                      const status =
                        eh.hours > eh.max ? "over" : eh.hours < eh.min ? "under" : "ok"
                      return (
                        <div key={eh.employee_id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="truncate text-foreground">{eh.name}</span>
                            <span
                              className={cn(
                                "tabular-nums font-medium",
                                status === "over"
                                  ? "text-destructive"
                                  : status === "under"
                                    ? "text-chart-3"
                                    : "text-muted-foreground"
                              )}
                            >
                              {eh.hours}h / {eh.ideal}h
                            </span>
                          </div>
                          <Progress value={pct} className="h-1.5" />
                        </div>
                      )
                    })}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function ScoreCard({ label, value, primary }: { label: string; value: number; primary?: boolean }) {
  return (
    <Card className={cn("bg-card border-border", primary && "ring-1 ring-primary/20")}>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="mt-1 flex items-end gap-1">
          <span className={cn("text-3xl font-bold tabular-nums", scoreColor(value))}>{value}</span>
          <span className="mb-1 text-xs text-muted-foreground">/100</span>
        </div>
        <Progress value={value} className="mt-2 h-1.5" />
      </CardContent>
    </Card>
  )
}

function CoverageDot({
  ok,
  label,
  icon: Icon,
}: {
  ok: boolean
  label: string
  icon: React.ElementType
}) {
  return (
    <div
      className={cn(
        "flex h-6 w-6 items-center justify-center rounded-md border",
        ok ? "border-chart-2/30 bg-chart-2/10 text-chart-2" : "border-destructive/30 bg-destructive/10 text-destructive"
      )}
      title={`${label}: ${ok ? "cubierto" : "sin cubrir"}`}
    >
      <Icon className="h-3 w-3" />
      <span className="sr-only">{`${label}: ${ok ? "cubierto" : "sin cubrir"}`}</span>
    </div>
  )
}
