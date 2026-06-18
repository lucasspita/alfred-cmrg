"use client"

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react"
import type { WeeklyException } from "@/lib/types/weekly-exceptions"

// ============================================
// WEEKLY EXCEPTIONS STORE
// Client-side shared store (React context + localStorage)
// so exceptions are available on Staff, Rules and Generator pages.
// ============================================

const STORAGE_KEY = "cafe-martinez-weekly-exceptions"

interface WeeklyExceptionsContextValue {
  exceptions: WeeklyException[]
  addException: (ex: Omit<WeeklyException, "id" | "created_at">) => void
  updateException: (id: string, ex: Omit<WeeklyException, "id" | "created_at">) => void
  deleteException: (id: string) => void
  clearAll: () => void
}

const WeeklyExceptionsContext = createContext<WeeklyExceptionsContextValue | null>(null)

function createId(): string {
  return `wex_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export function WeeklyExceptionsProvider({ children }: { children: ReactNode }) {
  const [exceptions, setExceptions] = useState<WeeklyException[]>([])
  const [hydrated, setHydrated] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setExceptions(JSON.parse(raw))
    } catch {
      // ignore malformed storage
    }
    setHydrated(true)
  }, [])

  // Persist on change (after hydration to avoid clobbering)
  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(exceptions))
    } catch {
      // ignore quota errors
    }
  }, [exceptions, hydrated])

  const addException = useCallback((ex: Omit<WeeklyException, "id" | "created_at">) => {
    setExceptions((prev) => [
      ...prev,
      { ...ex, id: createId(), created_at: new Date().toISOString() },
    ])
  }, [])

  const updateException = useCallback((id: string, ex: Omit<WeeklyException, "id" | "created_at">) => {
    setExceptions((prev) =>
      prev.map((e) => (e.id === id ? { ...ex, id, created_at: e.created_at } : e)),
    )
  }, [])

  const deleteException = useCallback((id: string) => {
    setExceptions((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const clearAll = useCallback(() => setExceptions([]), [])

  return (
    <WeeklyExceptionsContext.Provider
      value={{ exceptions, addException, updateException, deleteException, clearAll }}
    >
      {children}
    </WeeklyExceptionsContext.Provider>
  )
}

export function useWeeklyExceptions() {
  const ctx = useContext(WeeklyExceptionsContext)
  if (!ctx) {
    throw new Error("useWeeklyExceptions must be used within a WeeklyExceptionsProvider")
  }
  return ctx
}
