"use client"

import { useMemo } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BarChart3, Upload } from "lucide-react"
import { useSalesReports } from "@/lib/sales-report-store"
import { buildSalesInsights } from "@/lib/sales-marketing-bridge"
import { cn } from "@/lib/utils"

const TONE_STYLES: Record<string, string> = {
  positive: "text-primary",
  neutral: "text-foreground",
  warning: "text-destructive",
}

export function SalesInsightsPanel() {
  const { latestExtractedData, latestReport } = useSalesReports()
  const insights = useMemo(() => buildSalesInsights(latestExtractedData), [latestExtractedData])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
            <BarChart3 className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <CardTitle className="text-lg">Insights de ventas</CardTitle>
            <p className="truncate text-xs text-muted-foreground">
              {latestReport
                ? `Del reporte: ${latestReport.fileName}`
                : "Subí un reporte de ventas ICG"}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {insights.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <p className="text-sm text-muted-foreground text-pretty">
              Todavía no hay datos de ventas. Subí un reporte para que Alfred base sus
              recomendaciones en tus ventas reales.
            </p>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/reports">
                <Upload className="h-4 w-4" />
                Subir reporte
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {insights.map((insight) => (
              <div key={insight.label} className="rounded-lg border border-border bg-card p-2.5">
                <p className="text-[11px] text-muted-foreground">{insight.label}</p>
                <p className={cn("text-base font-bold leading-tight", TONE_STYLES[insight.tone])}>
                  {insight.value}
                </p>
                <p className="text-[11px] text-muted-foreground">{insight.detail}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
