"use client"

import { useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Brain } from "lucide-react"
import { useDemandMatrix } from "@/lib/demand-matrix-store"
import { assessWeek, combinedPercentForDate, dayOfMonth } from "@/lib/alfred-demand-intelligence"
import { dateForDayInWeek } from "@/lib/types/weekly-exceptions"
import { dayDemandHours, type DemandMatrix, type DemandMultiplier } from "@/lib/types/demand-matrix"
import type { DayOfWeek } from "@/lib/types/employee"
import { AlfredDemandPanel } from "./alfred-demand-panel"
import { DemandForecast, type ForecastDay } from "./demand-forecast"
import { StaffingImpact } from "./staffing-impact"
import { MultipliersPanel } from "@/components/demand-matrix/multipliers-panel"
import { DemandHistoryPanel } from "./demand-history-panel"

const DAYS: DayOfWeek[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: "Lunes",
  tuesday: "Martes",
  wednesday: "Miércoles",
  thursday: "Jueves",
  friday: "Viernes",
  saturday: "Sábado",
  sunday: "Domingo",
}

function mondayOf(isoDate: string): string {
  const d = new Date(isoDate + "T00:00:00")
  const day = d.getDay() // 0 Sun .. 6 Sat
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d.toISOString().split("T")[0]
}

function nextMonday(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = (8 - day) % 7 || 7
  d.setDate(d.getDate() + diff)
  return d.toISOString().split("T")[0]
}

function buildForecast(weekStart: string, matrix: DemandMatrix, multipliers: DemandMultiplier[]): ForecastDay[] {
  return DAYS.map((day) => {
    const iso = dateForDayInWeek(weekStart, day)
    const percent = combinedPercentForDate(iso, multipliers)
    const factor = Math.max(0.1, 1 + percent / 100)
    const base = dayDemandHours(matrix[day] ?? [])
    return {
      day_label: DAY_LABELS[day],
      date: iso,
      percent,
      factor_count: assessFactorCount(iso, multipliers),
      base_hours: base,
      adjusted_hours: base * factor,
    }
  })
}

// Lightweight count of active factors for a date (used in the forecast chips).
function assessFactorCount(iso: string, multipliers: DemandMultiplier[]): number {
  let count = 0
  const d = dayOfMonth(iso)
  const publicPay = d >= 30 || d <= 4
  const retireePay = d >= 24 && d <= 27
  for (const m of multipliers) {
    if (m.kind === "public_payday") {
      if (publicPay || m.enabled) count++
    } else if (m.kind === "retiree_payday") {
      if (retireePay || m.enabled) count++
    } else if (m.enabled) {
      count++
    }
  }
  return count
}

export function DemandIntelligenceWorkbench() {
  const { matrix, multipliers } = useDemandMatrix()
  const [anchor, setAnchor] = useState<string>(() => nextMonday())

  const weekStart = useMemo(() => mondayOf(anchor), [anchor])
  const assessment = useMemo(() => assessWeek(weekStart, matrix, multipliers), [weekStart, matrix, multipliers])
  const forecast = useMemo(() => buildForecast(weekStart, matrix, multipliers), [weekStart, matrix, multipliers])

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-border bg-card">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Brain className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Motor de Inteligencia de Demanda</h2>
              <p className="mt-0.5 text-sm text-muted-foreground text-pretty">
                Alfred evalúa factores de negocio (cobros, feriados, promociones, clima) y ajusta los objetivos de
                personal automáticamente.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="week-anchor" className="text-xs text-muted-foreground">
              Semana a evaluar
            </label>
            <Input
              id="week-anchor"
              type="date"
              value={anchor}
              onChange={(e) => setAnchor(e.target.value || nextMonday())}
              className="w-44"
            />
          </div>
        </CardContent>
      </Card>

      {/* Forecast Dashboard */}
      <DemandForecast days={forecast} />

      {/* Active factors + explanations + recommendations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <AlfredDemandPanel assessment={assessment} />
        <MultipliersPanel />
      </div>

      {/* Staffing impact analysis */}
      <StaffingImpact assessment={assessment} />

      {/* History */}
      <DemandHistoryPanel />
    </div>
  )
}
