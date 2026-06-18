"use client"

import { useState } from "react"
import DashboardLayout from "@/components/dashboard-layout"
import { ReportsList } from "@/components/reports/reports-list"
import { ReportUploadWorkflow } from "@/components/reports/report-upload-workflow"
import { ReportSummary } from "@/components/reports/report-summary"
import { AnalysisResults } from "@/components/reports/analysis-results"
import { WeeklyReportViewer } from "@/components/reports/weekly-report-viewer"
import type { UploadedReport } from "@/lib/types/sales-report"

export default function ReportsPage() {
  const [processedReport, setProcessedReport] = useState<UploadedReport | null>(null)

  const handleReportComplete = (report: UploadedReport) => {
    setProcessedReport(report)
  }

  const handleClearReport = () => {
    setProcessedReport(null)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Report Summary */}
        <ReportSummary />

        {!processedReport ? (
          /* Initial State - Upload and List */
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Reports List - Takes 2 columns */}
            <div className="lg:col-span-2">
              <ReportsList onView={handleReportComplete} />
            </div>

            {/* Upload Section */}
            <div className="lg:col-span-1">
              <ReportUploadWorkflow onComplete={handleReportComplete} />
            </div>
          </div>
        ) : (
          /* Processed Report View */
          <div className="space-y-6">
            {/* Back Button */}
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                Analysis Results: {processedReport.fileName}
              </h2>
              <button
                onClick={handleClearReport}
                className="text-sm text-primary hover:underline"
              >
                Upload Another Report
              </button>
            </div>

            {/* Weekly Report Viewer */}
            {processedReport.weeklyReport && (
              <WeeklyReportViewer report={processedReport.weeklyReport} />
            )}

            {/* AI Analysis Results */}
            {processedReport.analysis && (
              <AnalysisResults analysis={processedReport.analysis} />
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
