"use client"

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react"
import {
  type DemandMatrix,
  type DemandBlock,
  type DemandDayType,
  type DemandMultiplier,
  createDefaultDemandMatrix,
  createDefaultMultipliers,
} from "@/lib/types/demand-matrix"

// ============================================
// DEMAND MATRIX STORE
// Client-side shared store (React context + localStorage) so the demand
// matrix and active multipliers are available on the editor and the
// schedule generator.
// ============================================

const MATRIX_KEY = "cafe-martinez-demand-matrix"
const MULTIPLIERS_KEY = "cafe-martinez-demand-multipliers"

interface DemandMatrixContextValue {
  matrix: DemandMatrix
  multipliers: DemandMultiplier[]
  addBlock: (day: DemandDayType, block: Omit<DemandBlock, "id">) => void
  updateBlock: (day: DemandDayType, id: string, block: Omit<DemandBlock, "id">) => void
  deleteBlock: (day: DemandDayType, id: string) => void
  setMultiplierEnabled: (id: string, enabled: boolean) => void
  setMultiplierPercent: (id: string, percent: number) => void
  resetMatrix: () => void
  resetMultipliers: () => void
}

const DemandMatrixContext = createContext<DemandMatrixContextValue | null>(null)

function createBlockId(): string {
  return `dblk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}

export function DemandMatrixProvider({ children }: { children: ReactNode }) {
  const [matrix, setMatrix] = useState<DemandMatrix>(() => createDefaultDemandMatrix())
  const [multipliers, setMultipliers] = useState<DemandMultiplier[]>(() => createDefaultMultipliers())
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const rawMatrix = localStorage.getItem(MATRIX_KEY)
      if (rawMatrix) setMatrix(JSON.parse(rawMatrix))
      const rawMult = localStorage.getItem(MULTIPLIERS_KEY)
      if (rawMult) {
        // Merge persisted enabled/percent state onto fresh defaults (keeps labels/ranges current)
        const persisted: DemandMultiplier[] = JSON.parse(rawMult)
        setMultipliers((defaults) =>
          defaults.map((d) => {
            const p = persisted.find((x) => x.id === d.id)
            return p ? { ...d, enabled: p.enabled, percent: p.percent } : d
          }),
        )
      }
    } catch {
      // ignore malformed storage
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(MATRIX_KEY, JSON.stringify(matrix))
    } catch {
      // ignore quota errors
    }
  }, [matrix, hydrated])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(MULTIPLIERS_KEY, JSON.stringify(multipliers))
    } catch {
      // ignore quota errors
    }
  }, [multipliers, hydrated])

  const addBlock = useCallback((day: DemandDayType, block: Omit<DemandBlock, "id">) => {
    setMatrix((prev) => ({
      ...prev,
      [day]: [...prev[day], { ...block, id: createBlockId() }].sort((a, b) => a.start.localeCompare(b.start)),
    }))
  }, [])

  const updateBlock = useCallback((day: DemandDayType, id: string, block: Omit<DemandBlock, "id">) => {
    setMatrix((prev) => ({
      ...prev,
      [day]: prev[day]
        .map((b) => (b.id === id ? { ...block, id } : b))
        .sort((a, b) => a.start.localeCompare(b.start)),
    }))
  }, [])

  const deleteBlock = useCallback((day: DemandDayType, id: string) => {
    setMatrix((prev) => ({ ...prev, [day]: prev[day].filter((b) => b.id !== id) }))
  }, [])

  const setMultiplierEnabled = useCallback((id: string, enabled: boolean) => {
    setMultipliers((prev) => prev.map((m) => (m.id === id ? { ...m, enabled } : m)))
  }, [])

  const setMultiplierPercent = useCallback((id: string, percent: number) => {
    setMultipliers((prev) => prev.map((m) => (m.id === id ? { ...m, percent } : m)))
  }, [])

  const resetMatrix = useCallback(() => setMatrix(createDefaultDemandMatrix()), [])
  const resetMultipliers = useCallback(() => setMultipliers(createDefaultMultipliers()), [])

  return (
    <DemandMatrixContext.Provider
      value={{
        matrix,
        multipliers,
        addBlock,
        updateBlock,
        deleteBlock,
        setMultiplierEnabled,
        setMultiplierPercent,
        resetMatrix,
        resetMultipliers,
      }}
    >
      {children}
    </DemandMatrixContext.Provider>
  )
}

export function useDemandMatrix() {
  const ctx = useContext(DemandMatrixContext)
  if (!ctx) {
    throw new Error("useDemandMatrix must be used within a DemandMatrixProvider")
  }
  return ctx
}
