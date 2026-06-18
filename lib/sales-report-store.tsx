"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  type ReactNode,
} from "react"
import type { UploadedReport, ExtractedSalesData } from "@/lib/types/sales-report"

// ============================================
// SALES REPORT STORE
// React context + localStorage. Single source of truth for processed sales
// reports, shared by the Reports UI, Analytics, and Marketing Intelligence so
// recommendations are driven by real uploaded data.
// ============================================

const STORAGE_KEY = "cafe-martinez-sales-reports"
const MAX_REPORTS = 12

interface SalesReportContextValue {
  reports: UploadedReport[]
  latestReport: UploadedReport | null
  /** Extracted data from the most recent completed report, if any. */
  latestExtractedData: ExtractedSalesData | null
  addReport: (report: UploadedReport) => void
  deleteReport: (reportId: string) => void
  clearReports: () => void
}

const SalesReportContext = createContext<SalesReportContextValue | null>(null)

export function SalesReportProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState<UploadedReport[]>([])
  const [hydrated, setHydrated] = useState(false)

  // Load persisted reports on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as UploadedReport[]
        if (Array.isArray(parsed)) setReports(parsed)
      }
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true)
  }, [])

  // Persist on change (after hydration to avoid clobbering stored data).
  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports))
    } catch {
      // storage may be full; non-fatal
    }
  }, [reports, hydrated])

  const addReport = useCallback((report: UploadedReport) => {
    setReports((prev) => {
      const next = [report, ...prev.filter((r) => r.id !== report.id)]
      return next.slice(0, MAX_REPORTS)
    })
  }, [])

  const deleteReport = useCallback((reportId: string) => {
    setReports((prev) => prev.filter((r) => r.id !== reportId))
  }, [])

  const clearReports = useCallback(() => setReports([]), [])

  const latestReport = useMemo(() => {
    const completed = reports.filter((r) => r.status === "completed")
    return completed[0] ?? reports[0] ?? null
  }, [reports])

  const latestExtractedData = useMemo(() => {
    const withData = reports.find((r) => r.status === "completed" && r.extractedData)
    return withData?.extractedData ?? null
  }, [reports])

  const value = useMemo(
    () => ({ reports, latestReport, latestExtractedData, addReport, deleteReport, clearReports }),
    [reports, latestReport, latestExtractedData, addReport, deleteReport, clearReports],
  )

  return <SalesReportContext.Provider value={value}>{children}</SalesReportContext.Provider>
}

export function useSalesReports(): SalesReportContextValue {
  const ctx = useContext(SalesReportContext)
  if (!ctx) {
    throw new Error("useSalesReports must be used within a SalesReportProvider")
  }
  return ctx
}
