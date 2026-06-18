"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Upload, 
  FileText, 
  FileSpreadsheet, 
  Check, 
  Loader2,
  X,
  AlertCircle,
  Sparkles,
  FileCheck,
  BarChart3,
  Users,
  TrendingUp,
} from "lucide-react"
import type { UploadedReport, ProcessingStep } from "@/lib/types/sales-report"
import { SalesReportPipeline } from "@/lib/sales-report-pipeline"
import { useSalesReports } from "@/lib/sales-report-store"

interface ReportUploadWorkflowProps {
  onComplete?: (report: UploadedReport) => void
}

const processingStepLabels: Record<ProcessingStep["step"], { label: string; icon: React.ReactNode }> = {
  upload: { label: "Uploading file", icon: <Upload className="h-4 w-4" /> },
  extraction: { label: "Extracting data from PDF", icon: <FileText className="h-4 w-4" /> },
  validation: { label: "Validating data", icon: <FileCheck className="h-4 w-4" /> },
  analysis: { label: "Generating AI analysis", icon: <Sparkles className="h-4 w-4" /> },
  recommendations: { label: "Creating recommendations", icon: <TrendingUp className="h-4 w-4" /> },
  report_generation: { label: "Generating report", icon: <BarChart3 className="h-4 w-4" /> },
}

export function ReportUploadWorkflow({ onComplete }: ReportUploadWorkflowProps) {
  const { addReport } = useSalesReports()
  const [isDragging, setIsDragging] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [processing, setProcessing] = useState(false)
  const [currentStep, setCurrentStep] = useState<ProcessingStep | null>(null)
  const [progress, setProgress] = useState(0)
  const [report, setReport] = useState<UploadedReport | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const file = e.dataTransfer.files[0]
    if (file && (file.type === "application/pdf" || file.name.endsWith(".xlsx"))) {
      setUploadedFile(file)
      setError(null)
    } else {
      setError("Please upload a PDF or Excel file")
    }
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setUploadedFile(file)
      setError(null)
    }
  }, [])

  const handleProcess = async () => {
    if (!uploadedFile) return
    
    setProcessing(true)
    setError(null)
    
    const pipeline = new SalesReportPipeline(uploadedFile, (step) => {
      setCurrentStep(step)
    })
    
    // Simulate progress updates
    const progressInterval = setInterval(() => {
      const currentReport = pipeline.getReport()
      setProgress(currentReport.processingProgress)
    }, 100)
    
    try {
      const result = await pipeline.process(uploadedFile)
      setReport(result)

      if (result.status === "completed") {
        addReport(result)
        if (onComplete) onComplete(result)
      } else {
        setError(result.errors?.[0]?.message || "The report could not be processed")
      }
    } catch (err) {
      setError("An error occurred during processing")
    } finally {
      clearInterval(progressInterval)
      setProcessing(false)
    }
  }

  const handleReset = () => {
    setUploadedFile(null)
    setProcessing(false)
    setCurrentStep(null)
    setProgress(0)
    setReport(null)
    setError(null)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-foreground">Upload Sales Report</CardTitle>
        <p className="text-sm text-muted-foreground">
          Upload a PDF sales report to extract data and generate AI analysis
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {!uploadedFile && !report && (
          <>
            {/* Drop Zone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`rounded-lg border-2 border-dashed p-8 text-center transition-colors cursor-pointer ${
                isDragging 
                  ? "border-primary bg-primary/5" 
                  : "border-border bg-secondary/30 hover:border-primary/50"
              }`}
            >
              <Upload className={`mx-auto h-10 w-10 ${isDragging ? "text-primary" : "text-muted-foreground"}`} />
              <p className="mt-3 text-sm font-medium text-foreground">
                Drop your sales report here
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                or click to browse files
              </p>
              <input
                type="file"
                accept=".pdf,.xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload">
                <Button variant="outline" size="sm" className="mt-4" asChild>
                  <span>Select Files</span>
                </Button>
              </label>
            </div>

            {/* Supported Formats */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Supported Formats
              </p>
              <div className="flex items-center gap-3 rounded-lg bg-secondary/50 p-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-card">
                  <FileText className="h-4 w-4 text-red-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">PDF Sales Reports</p>
                  <p className="text-xs text-muted-foreground">POS exports, daily summaries</p>
                </div>
                <Check className="h-4 w-4 text-green-600" />
              </div>
              <div className="flex items-center gap-3 rounded-lg bg-secondary/50 p-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-card">
                  <FileSpreadsheet className="h-4 w-4 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Excel Files</p>
                  <p className="text-xs text-muted-foreground">.xlsx, .xls spreadsheets</p>
                </div>
                <Check className="h-4 w-4 text-green-600" />
              </div>
            </div>

            {/* What We Extract */}
            <div className="space-y-2 pt-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                We Extract & Analyze
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Sales by day
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Sales by hour
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Ticket count
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Average ticket
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Top products
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  AI recommendations
                </div>
              </div>
            </div>
          </>
        )}

        {uploadedFile && !processing && !report && (
          <>
            {/* Selected File */}
            <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/30 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                <FileText className="h-5 w-5 text-red-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{uploadedFile.name}</p>
                <p className="text-xs text-muted-foreground">{formatFileSize(uploadedFile.size)}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleReset}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Process Button */}
            <Button onClick={handleProcess} className="w-full">
              <Sparkles className="mr-2 h-4 w-4" />
              Process & Analyze Report
            </Button>
          </>
        )}

        {processing && (
          <>
            {/* Processing Progress */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/30 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Loader2 className="h-5 w-5 text-primary animate-spin" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Processing Report</p>
                  <p className="text-xs text-muted-foreground">{uploadedFile?.name}</p>
                </div>
                <span className="text-sm font-medium text-primary">{progress}%</span>
              </div>

              <Progress value={progress} className="h-2" />

              {/* Processing Steps */}
              <div className="space-y-2">
                {Object.entries(processingStepLabels).map(([step, { label, icon }]) => {
                  const stepData = currentStep?.step === step ? currentStep : 
                    report?.processingSteps.find(s => s.step === step)
                  const status = stepData?.status || "pending"
                  
                  return (
                    <div
                      key={step}
                      className={`flex items-center gap-3 rounded-lg p-2 text-sm transition-colors ${
                        status === "in_progress" 
                          ? "bg-primary/10 text-primary" 
                          : status === "completed"
                            ? "bg-green-50 text-green-700"
                            : "text-muted-foreground"
                      }`}
                    >
                      <div className="flex h-6 w-6 items-center justify-center">
                        {status === "in_progress" ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : status === "completed" ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          icon
                        )}
                      </div>
                      <span className="flex-1">{label}</span>
                      {status === "completed" && stepData?.message && (
                        <span className="text-xs">{stepData.message}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}

        {report?.status === "completed" && (
          <>
            {/* Success State */}
            <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <p className="mt-3 text-sm font-medium text-green-900">Report Processed Successfully</p>
              <p className="text-xs text-green-700 mt-1">
                Extracted {report.extractedData?.salesByDay.length} days of data
              </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-secondary/50 p-3 text-center">
                <p className="text-lg font-bold text-foreground">
                  {report.analysis?.staffingRecommendations.length || 0}
                </p>
                <p className="text-xs text-muted-foreground">Staffing Tips</p>
              </div>
              <div className="rounded-lg bg-secondary/50 p-3 text-center">
                <p className="text-lg font-bold text-foreground">
                  {report.analysis?.salesImprovementRecommendations.length || 0}
                </p>
                <p className="text-xs text-muted-foreground">Sales Tips</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={handleReset}>
                Upload Another
              </Button>
              <Button className="flex-1">
                View Full Report
              </Button>
            </div>
          </>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
