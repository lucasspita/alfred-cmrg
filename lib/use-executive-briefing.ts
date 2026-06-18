"use client"

import { useMemo } from "react"
import { useExecutiveTasks } from "./executive-tasks-store"
import { useWeeklyExceptions } from "./weekly-exceptions-store"
import { useDemandMatrix } from "./demand-matrix-store"
import { realEmployees } from "./real-employees-data"
import { buildBriefing } from "./alfred-executive-briefing"
import type { BriefingInput, BriefingPeriod, ExecutiveBriefing } from "./types/executive-briefing"

// ============================================
// useExecutiveBriefing
// Composes every Alfred data source (tasks, exceptions, demand matrix)
// into a single BriefingInput and produces the requested briefing.
// This is the central hub hook shared by the dashboard card and the
// full briefing page.
// ============================================

function buildEmployeeNames(): Record<string, string> {
  const map: Record<string, string> = {}
  for (const e of realEmployees) {
    map[e.id] = `${e.personal.first_name} ${e.personal.last_name}`
  }
  return map
}

export function useBriefingInput(): BriefingInput {
  const { tasks, assessment } = useExecutiveTasks()
  const { exceptions } = useWeeklyExceptions()
  const { matrix, multipliers } = useDemandMatrix()

  return useMemo(
    () => ({
      tasks,
      assessment,
      exceptions,
      matrix,
      multipliers,
      employeeNames: buildEmployeeNames(),
    }),
    [tasks, assessment, exceptions, matrix, multipliers],
  )
}

/** Build a single briefing for the given period (anchored on today by default). */
export function useExecutiveBriefing(period: BriefingPeriod, anchorISO?: string): ExecutiveBriefing {
  const input = useBriefingInput()
  return useMemo(() => buildBriefing(period, input, anchorISO), [period, input, anchorISO])
}

/** Build all three briefings at once (used by the full page). */
export function useAllBriefings(anchorISO?: string): Record<BriefingPeriod, ExecutiveBriefing> {
  const input = useBriefingInput()
  return useMemo(
    () => ({
      daily: buildBriefing("daily", input, anchorISO),
      weekly: buildBriefing("weekly", input, anchorISO),
      monthly: buildBriefing("monthly", input, anchorISO),
    }),
    [input, anchorISO],
  )
}
