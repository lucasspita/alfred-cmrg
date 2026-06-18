"use client"

import { useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { FileText, Upload, Sparkles, TrendingUp } from "lucide-react"
import { useSalesReports } from "@/lib/sales-report-store"

export function ReportSummary() {
  const { reports } = useSalesReports()

  const summaryData = useMemo(() => {
    const completed = reports.filter((r) => r.status === "completed")
    const pdfs = reports.filter((r) => r.fileType === "pdf")
    const analyses = completed.filter((r) => r.analysis)
    const confidences = completed
      .map((r) => r.extractedData?.extractionConfidence ?? 0)
      .filter((c) => c > 0)
    const avgAccuracy = confidences.length
      ? Math.round(confidences.reduce((sum, c) => sum + c, 0) / confidences.length)
      : 0

    return [
      {
        title: "Reports Processed",
        value: String(completed.length),
        subtitle: "Completed analyses",
        icon: FileText,
        color: "text-blue-600",
        bgColor: "bg-blue-100",
      },
      {
        title: "PDFs Uploaded",
        value: String(pdfs.length),
        subtitle: "Sales reports",
        icon: Upload,
        color: "text-green-600",
        bgColor: "bg-green-100",
      },
      {
        title: "AI Analyses",
        value: String(analyses.length),
        subtitle: "Recommendations generated",
        icon: Sparkles,
        color: "text-amber-600",
        bgColor: "bg-amber-100",
      },
      {
        title: "Avg Accuracy",
        value: avgAccuracy ? `${avgAccuracy}%` : "—",
        subtitle: "Data extraction",
        icon: TrendingUp,
        color: "text-blue-600",
        bgColor: "bg-blue-100",
      },
    ]
  }, [reports])

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {summaryData.map((item) => (
        <Card key={item.title} className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${item.bgColor}`}>
                <item.icon className={`h-6 w-6 ${item.color}`} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground">{item.value}</h3>
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.subtitle}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
