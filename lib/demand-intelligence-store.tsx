"use client"

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react"
import type { DemandHistoryRecord } from "@/lib/types/demand-intelligence"

// ============================================
// DEMAND INTELLIGENCE HISTORY STORE
// Persists Alfred's historical demand adjustments (React context + localStorage)
// for later analysis.
// ============================================

const HISTORY_KEY = "cafe-martinez-demand-history"
const MAX_RECORDS = 60

interface DemandHistoryContextValue {
  history: DemandHistoryRecord[]
  recordAdjustment: (record: Omit<DemandHistoryRecord, "id" | "recorded_at">) => void
  clearHistory: () => void
}

const DemandHistoryContext = createContext<DemandHistoryContextValue | null>(null)

function createId(): string {
  return `dhist_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}

export function DemandHistoryProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<DemandHistoryRecord[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY)
      if (raw) setHistory(JSON.parse(raw))
    } catch {
      // ignore malformed storage
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
    } catch {
      // ignore quota errors
    }
  }, [history, hydrated])

  const recordAdjustment = useCallback((record: Omit<DemandHistoryRecord, "id" | "recorded_at">) => {
    setHistory((prev) => {
      // De-dupe: replace any existing record for the same week generated today.
      const today = new Date().toISOString().split("T")[0]
      const filtered = prev.filter(
        (r) => !(r.week_start === record.week_start && r.recorded_at.split("T")[0] === today),
      )
      const next: DemandHistoryRecord = { ...record, id: createId(), recorded_at: new Date().toISOString() }
      return [next, ...filtered].slice(0, MAX_RECORDS)
    })
  }, [])

  const clearHistory = useCallback(() => setHistory([]), [])

  return (
    <DemandHistoryContext.Provider value={{ history, recordAdjustment, clearHistory }}>
      {children}
    </DemandHistoryContext.Provider>
  )
}

export function useDemandHistory() {
  const ctx = useContext(DemandHistoryContext)
  if (!ctx) {
    throw new Error("useDemandHistory must be used within a DemandHistoryProvider")
  }
  return ctx
}
