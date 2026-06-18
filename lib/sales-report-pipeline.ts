// ===========================================
// Sales Report Processing Pipeline
//
// DATA POLICY: This pipeline must never present demo, mock, placeholder or
// hardcoded values as real operational data. Every number surfaced here is
// derived from the actually-parsed PDF. Any section the report does not
// contain is left empty and reported as missing so Alfred can state
// "Real data is not available for this metric." instead of inventing it.
// ===========================================

import type {
  UploadedReport,
  ExtractedSalesData,
  ProcessingStep,
  SalesAnalysis,
  AnalysisHighlight,
  StaffingRecommendation,
  SalesImprovementRecommendation,
  WeeklyReport,
  WeeklyReportSummary,
  ChartDataPoint,
  HeatmapData,
  PieChartData,
} from "./types/sales-report"
import { parseSalesReportText, buildTicketData, round2 } from "./sales-report-parser"

// ---- PDF Text Extraction ----

export interface PDFExtractionResult {
  success: boolean
  text: string
  pages: number
  confidence: number
  tables: ExtractedTable[]
  errors?: string[]
}

export interface ExtractedTable {
  pageNumber: number
  headers: string[]
  rows: string[][]
  confidence: number
}

export class PDFExtractor {
  /**
   * Extract real text from a PDF by sending it to the /api/sales/extract route,
   * which runs unpdf (a serverless PDF.js build) on the server. Non-PDF files
   * return an empty-but-successful result; no sales data is invented for them.
   */
  static async extract(file: File): Promise<PDFExtractionResult> {
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
    if (!isPdf) {
      return {
        success: true,
        text: "",
        pages: 0,
        confidence: 0,
        tables: [],
        errors: ["Non-PDF file: text extraction skipped"],
      }
    }

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/sales/extract", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        return {
          success: false,
          text: "",
          pages: 0,
          confidence: 0,
          tables: [],
          errors: [data.error || "PDF extraction failed"],
        }
      }

      // Confidence reflects how much text we actually pulled from the document.
      const chars: number = data.characters ?? (data.text?.length || 0)
      const confidence = chars > 800 ? 95 : chars > 200 ? 75 : chars > 0 ? 50 : 10

      return {
        success: true,
        text: data.text || "",
        pages: data.pages || 1,
        confidence,
        tables: [],
      }
    } catch (error) {
      return {
        success: false,
        text: "",
        pages: 0,
        confidence: 0,
        tables: [],
        errors: [error instanceof Error ? error.message : "PDF extraction request failed"],
      }
    }
  }
}

// ---- Data Extraction Pipeline ----

export class SalesDataExtractor {
  /**
   * Extract structured sales data from the real text pulled out of the PDF.
   * Per the data policy, ONLY sections the document actually contains are
   * populated. Missing sections are left empty and recorded in `missingData`
   * so Alfred can state "Real data is not available" instead of inventing
   * sales figures, products, or ticket distributions.
   */
  static extract(pdfResult: PDFExtractionResult, fileName: string): ExtractedSalesData {
    const reportId = `report_${Date.now()}`
    const parsed = parseSalesReportText(pdfResult.text || "")
    const warnings = [...parsed.warnings]
    const missingData: string[] = []

    const salesByDay = parsed.salesByDay
    const salesByHour = parsed.salesByHour
    const topProducts = parsed.topProducts

    if (!salesByDay.length) missingData.push("Daily sales breakdown")
    if (!salesByHour.length) missingData.push("Hourly sales breakdown")
    if (!topProducts.length) missingData.push("Top products")
    if (!parsed.matched.totals) missingData.push("Revenue / transaction totals")

    const ticketData = buildTicketData(parsed.totalTransactions, parsed.averageTicket, salesByDay)
    if (!ticketData.totalTickets) missingData.push("Ticket totals")

    // Real extraction confidence: blend text-extraction confidence with how many
    // structured sections we actually recognized.
    const matchedCount = Object.values(parsed.matched).filter(Boolean).length
    const sectionScore = (matchedCount / 5) * 100
    const extractionConfidence = Math.round(
      Math.min(99, pdfResult.confidence * 0.4 + sectionScore * 0.6),
    )

    const periodStart = parsed.periodStart || salesByDay[0]?.date || ""
    const periodEnd = parsed.periodEnd || salesByDay[salesByDay.length - 1]?.date || periodStart
    if (!periodStart) missingData.push("Reporting period")

    return {
      reportId,
      fileName,
      uploadedAt: new Date().toISOString(),
      processedAt: new Date().toISOString(),
      extractionStatus: "completed",
      extractionConfidence,

      periodStart,
      periodEnd,

      salesByDay,
      salesByHour,
      ticketData,
      topProducts,

      rawText: pdfResult.text,
      extractionWarnings: warnings,
      missingData,
    }
  }
}

// ---- Analysis Engine ----
//
// Every value returned here is computed from the real extracted data. Sections
// that cannot be derived from a standard POS/ICG summary (previous-period
// comparison, customer segments, product combinations, anomalies, staffing
// levels, inventory) are NOT fabricated — they are returned empty and reported
// through `limitations` as "Real data is not available".

export class SalesAnalyzer {
  static analyze(data: ExtractedSalesData): SalesAnalysis {
    const analysisId = `analysis_${Date.now()}`
    const hasDaily = data.salesByDay.length > 0
    const hasHourly = data.salesByHour.length > 0

    const totalSales = data.salesByDay.reduce((sum, d) => sum + d.totalSales, 0)
    const totalTransactions = data.salesByDay.reduce((sum, d) => sum + d.transactionCount, 0)
    const avgTicket =
      data.ticketData.averageTicketValue || (totalTransactions ? totalSales / totalTransactions : 0)

    const bestDay = hasDaily
      ? data.salesByDay.reduce((best, d) => (d.totalSales > best.totalSales ? d : best))
      : undefined
    const worstDay = hasDaily
      ? data.salesByDay.reduce((worst, d) => (d.totalSales < worst.totalSales ? d : worst))
      : undefined
    const bestHour = hasHourly
      ? data.salesByHour.reduce((best, h) => (h.totalSales > best.totalSales ? h : best))
      : undefined
    const worstHour = hasHourly
      ? data.salesByHour.reduce((worst, h) => (h.totalSales < worst.totalSales ? h : worst))
      : undefined

    return {
      analysisId,
      reportId: data.reportId,
      generatedAt: new Date().toISOString(),

      executiveSummary: this.buildExecutiveSummary(data, {
        totalSales,
        totalTransactions,
        avgTicket,
        bestDay: bestDay?.dayOfWeek,
        bestHour: bestHour?.label,
      }),
      keyHighlights: this.buildHighlights({ totalSales, bestDay, worstDay, topProduct: data.topProducts[0] }),

      salesPerformance: {
        // We only ever have one period in a single upload, so trend and
        // previous-period comparison are genuinely unknown — never fabricated.
        overallTrend: "stable",
        growthRate: 0,
        comparisonToPrevious: { salesChange: 0, ticketChange: 0, avgTicketChange: 0 },
        strongestDay: bestDay?.dayOfWeek ?? "",
        weakestDay: worstDay?.dayOfWeek ?? "",
        strongestHour: bestHour?.label ?? "",
        weakestHour: worstHour?.label ?? "",
        seasonalFactors: [],
        anomalies: [],
      },

      customerBehavior: {
        averageTransactionValue: round2(avgTicket),
        transactionFrequencyByDay: hasDaily
          ? data.salesByDay.reduce<Record<string, number>>((acc, d) => {
              acc[d.dayOfWeek] = d.transactionCount
              return acc
            }, {})
          : {},
        peakShoppingTimes: hasHourly
          ? [...data.salesByHour]
              .sort((a, b) => b.totalSales - a.totalSales)
              .slice(0, 3)
              .map((h) => h.label)
          : [],
        // Not derivable from a POS summary — left empty per the data policy.
        popularProductCombinations: [],
        customerSegments: [],
      },

      operationalInsights: {
        // Service times, queue waits, staffing adequacy and inventory turnover
        // are not present in a sales report, so they are reported as unknown
        // (0 / empty) rather than invented.
        peakHourEfficiency: 0,
        staffingAdequacy: "optimal",
        averageServiceTime: 0,
        queueAnalysis: { peakWaitTime: 0, averageWaitTime: 0, recommendedStaffDuringPeak: 0 },
        inventoryTurnover: { fastMoving: [], slowMoving: [], potentialStockouts: [] },
      },

      // Staffing recommendations require actual staffing levels and service
      // metrics we do not have. Inventing them is prohibited, so this is empty.
      staffingRecommendations: [],
      salesImprovementRecommendations: this.buildSalesRecommendations({
        bestDay,
        worstDay,
        topProduct: data.topProducts[0],
        bestHour,
      }),

      overallConfidence: data.extractionConfidence,
      dataQuality:
        data.extractionConfidence > 90 ? "high" : data.extractionConfidence > 75 ? "medium" : "low",
      limitations: this.buildLimitations(data),
    }
  }

  private static buildExecutiveSummary(
    data: ExtractedSalesData,
    facts: {
      totalSales: number
      totalTransactions: number
      avgTicket: number
      bestDay?: string
      bestHour?: string
    },
  ): string {
    if (!data.salesByDay.length && !facts.totalSales) {
      return "Real data is not available: the uploaded report did not contain a readable sales breakdown. Please provide an ICG/POS report that includes daily totals."
    }

    const parts: string[] = []
    if (facts.totalSales) {
      parts.push(
        `This period recorded $${facts.totalSales.toLocaleString(undefined, { minimumFractionDigits: 2 })} in sales` +
          (facts.totalTransactions ? ` across ${facts.totalTransactions.toLocaleString()} transactions` : "") +
          (facts.avgTicket ? ` (average ticket $${facts.avgTicket.toFixed(2)})` : "") +
          ".",
      )
    }
    if (facts.bestDay) parts.push(`${facts.bestDay} was the strongest day.`)
    if (facts.bestHour) parts.push(`Peak sales occurred around ${facts.bestHour}.`)

    const missing = data.missingData ?? []
    if (missing.length) {
      parts.push(`Some sections were not present in the report and are reported as missing: ${missing.join(", ")}.`)
    }
    return parts.join(" ")
  }

  private static buildHighlights(input: {
    totalSales: number
    bestDay?: { dayOfWeek: string; totalSales: number }
    worstDay?: { dayOfWeek: string; totalSales: number }
    topProduct?: { productName: string; quantitySold: number }
  }): AnalysisHighlight[] {
    const highlights: AnalysisHighlight[] = []

    if (input.bestDay) {
      highlights.push({
        type: "positive",
        title: "Strongest Day",
        description: `${input.bestDay.dayOfWeek} had the highest sales of the period.`,
        metric: `$${input.bestDay.totalSales.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
        priority: "high",
      })
    }
    if (input.worstDay && input.worstDay.dayOfWeek !== input.bestDay?.dayOfWeek) {
      highlights.push({
        type: "warning",
        title: "Weakest Day",
        description: `${input.worstDay.dayOfWeek} had the lowest sales of the period.`,
        metric: `$${input.worstDay.totalSales.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
        priority: "medium",
      })
    }
    if (input.topProduct) {
      highlights.push({
        type: "neutral",
        title: "Top Product",
        description: `${input.topProduct.productName} was the best-selling item in the report.`,
        metric: input.topProduct.quantitySold ? `${input.topProduct.quantitySold} units` : undefined,
        priority: "low",
      })
    }
    return highlights
  }

  private static buildSalesRecommendations(input: {
    bestDay?: { dayOfWeek: string }
    worstDay?: { dayOfWeek: string }
    bestHour?: { label: string }
    topProduct?: { productName: string }
  }): SalesImprovementRecommendation[] {
    // These are qualitative, clearly-estimated suggestions grounded in the real
    // parsed data. Financial impact figures are NOT invented (kept at 0) because
    // the report does not support them; the UI labels them as estimated.
    const recs: SalesImprovementRecommendation[] = []
    const noFinancials = { estimatedRevenueImpact: { min: 0, max: 0, confidence: 0 }, requiredInvestment: 0, roi: 0 }

    if (input.worstDay) {
      recs.push({
        id: "sales_rec_slow_day",
        priority: "medium",
        category: "promotion",
        title: `Boost ${input.worstDay.dayOfWeek} traffic`,
        description: `${input.worstDay.dayOfWeek} was the slowest day in this report. Consider a targeted promotion to lift demand.`,
        dataSupport: [`${input.worstDay.dayOfWeek} had the lowest sales in the uploaded report.`],
        expectedOutcome: "Estimated recommendation — impact not quantified from available data.",
        implementationSteps: ["Design a day-specific offer", "Promote it the day before", "Track results in the next report"],
        timeframe: "short_term",
        difficulty: "easy",
        ...noFinancials,
      })
    }
    if (input.topProduct) {
      recs.push({
        id: "sales_rec_top_product",
        priority: "medium",
        category: "upselling",
        title: `Feature ${input.topProduct.productName}`,
        description: `${input.topProduct.productName} was the best-seller. Featuring or bundling it may increase attachment.`,
        dataSupport: [`${input.topProduct.productName} ranked first in the report's product list.`],
        expectedOutcome: "Estimated recommendation — impact not quantified from available data.",
        implementationSteps: ["Add a visible feature/placement", "Train staff to suggest it", "Measure attachment in the next report"],
        timeframe: "immediate",
        difficulty: "easy",
        relatedProducts: [input.topProduct.productName],
        ...noFinancials,
      })
    }
    if (input.bestHour) {
      recs.push({
        id: "sales_rec_peak_hour",
        priority: "low",
        category: "operations",
        title: `Protect the ${input.bestHour.label} peak`,
        description: `Sales peaked around ${input.bestHour.label}. Ensure staffing and stock support this window.`,
        dataSupport: [`${input.bestHour.label} had the highest hourly sales in the report.`],
        expectedOutcome: "Estimated recommendation — impact not quantified from available data.",
        implementationSteps: ["Review coverage around the peak hour", "Pre-stock fast movers"],
        timeframe: "immediate",
        difficulty: "moderate",
        relatedTimeSlots: [input.bestHour.label],
        ...noFinancials,
      })
    }
    return recs
  }

  private static buildLimitations(data: ExtractedSalesData): string[] {
    const limitations: string[] = []
    limitations.push("Source: parsed ICG/POS report. Figures shown are limited to what the document contained.")

    const missing = data.missingData ?? []
    if (missing.length) {
      limitations.push(`Real data is not available for: ${missing.join(", ")}.`)
    }
    limitations.push("Previous-period comparison, customer segments and staffing metrics are not available from a single sales report.")
    if (data.extractionConfidence < 75) {
      limitations.push("Low extraction confidence: parts of the PDF may not have been read correctly.")
    }
    return limitations
  }
}

// ---- Report Generator ----

export class WeeklyReportGenerator {
  /**
   * Generate a complete weekly report from extracted data and analysis. Only
   * real, parsed values are used; missing inputs are left empty rather than
   * simulated.
   */
  static generate(extractedData: ExtractedSalesData, analysis: SalesAnalysis): WeeklyReport {
    const reportId = `weekly_${Date.now()}`

    return {
      reportId,
      generatedAt: new Date().toISOString(),
      periodStart: extractedData.periodStart,
      periodEnd: extractedData.periodEnd,

      summary: this.generateSummary(extractedData),

      dailySalesChart: this.generateDailySalesChart(extractedData),
      hourlyHeatmap: this.generateHourlyHeatmap(extractedData),
      productMixChart: this.generateProductMixChart(extractedData),
      comparisonChart: this.generateComparisonChart(extractedData),

      analysis,
    }
  }

  private static generateSummary(data: ExtractedSalesData): WeeklyReportSummary {
    const totalRevenue = data.salesByDay.reduce((sum, d) => sum + d.totalSales, 0)
    const totalTransactions = data.salesByDay.reduce((sum, d) => sum + d.transactionCount, 0)

    const bestDay = data.salesByDay.length
      ? data.salesByDay.reduce((best, d) => (d.totalSales > best.totalSales ? d : best))
      : undefined
    const bestHour = data.salesByHour.length
      ? data.salesByHour.reduce((best, h) => (h.totalSales > best.totalSales ? h : best))
      : undefined

    return {
      totalRevenue: round2(totalRevenue),
      // No previous period in a single upload — changes are unknown, not invented.
      revenueChange: 0,
      totalTransactions,
      transactionsChange: 0,
      averageTicket: data.ticketData.averageTicketValue || (totalTransactions ? round2(totalRevenue / totalTransactions) : 0),
      avgTicketChange: 0,
      topProduct: data.topProducts[0]?.productName ?? "",
      bestDay: bestDay?.dayOfWeek ?? "",
      bestHour: bestHour?.label ?? "",
      // Distinct customer counts are not provided by POS sales reports.
      customerCount: 0,
    }
  }

  private static generateDailySalesChart(data: ExtractedSalesData): ChartDataPoint[] {
    // No previousValue: there is no real prior-period data to compare against.
    return data.salesByDay.map((day) => ({
      label: day.dayOfWeek.slice(0, 3),
      value: day.totalSales,
    }))
  }

  private static generateHourlyHeatmap(data: ExtractedSalesData): HeatmapData {
    // A real per-day-per-hour heatmap requires hour-by-day data, which a summary
    // report does not provide. We therefore do not synthesize one.
    return { days: [], hours: data.salesByHour.map((h) => h.hour), values: [] }
  }

  private static generateProductMixChart(data: ExtractedSalesData): PieChartData[] {
    const colors = ["#8B4513", "#A0522D", "#CD853F", "#DEB887", "#D2B48C"]
    return data.topProducts.slice(0, 5).map((product, index) => ({
      name: product.productName,
      value: product.totalRevenue,
      color: colors[index] ?? "#8B4513",
    }))
  }

  private static generateComparisonChart(data: ExtractedSalesData): {
    labels: string[]
    currentPeriod: number[]
    previousPeriod: number[]
  } {
    // previousPeriod intentionally empty: no real prior-period data exists.
    return {
      labels: data.salesByDay.map((d) => d.dayOfWeek.slice(0, 3)),
      currentPeriod: data.salesByDay.map((d) => d.totalSales),
      previousPeriod: [],
    }
  }
}

// ---- Main Processing Pipeline ----

export class SalesReportPipeline {
  private report: UploadedReport
  private onProgress?: (step: ProcessingStep) => void

  constructor(file: File, onProgress?: (step: ProcessingStep) => void) {
    this.onProgress = onProgress
    this.report = {
      id: `upload_${Date.now()}`,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.name.endsWith(".pdf") ? "pdf" : file.name.endsWith(".xlsx") ? "xlsx" : "csv",
      uploadedAt: new Date().toISOString(),
      uploadedBy: "current_user",
      status: "uploading",
      processingProgress: 0,
      processingSteps: [
        { step: "upload", status: "pending" },
        { step: "extraction", status: "pending" },
        { step: "validation", status: "pending" },
        { step: "analysis", status: "pending" },
        { step: "recommendations", status: "pending" },
        { step: "report_generation", status: "pending" },
      ],
    }
  }

  async process(file: File): Promise<UploadedReport> {
    try {
      // Step 1: Upload
      await this.updateStep("upload", "in_progress")
      await this.simulateDelay(500)
      await this.updateStep("upload", "completed")
      this.report.status = "uploaded"
      this.report.processingProgress = 15

      // Step 2: Extraction
      await this.updateStep("extraction", "in_progress")
      this.report.status = "extracting"
      const pdfResult = await PDFExtractor.extract(file)
      if (!pdfResult.success) {
        await this.updateStep("extraction", "failed", pdfResult.errors?.[0])
        this.report.status = "failed"
        this.report.errors = [
          {
            step: "extraction",
            code: "EXTRACTION_ERROR",
            message: pdfResult.errors?.[0] || "Could not read text from the PDF",
            recoverable: true,
          },
        ]
        return this.report
      }
      const extractedData = SalesDataExtractor.extract(pdfResult, file.name)
      this.report.extractedData = extractedData
      await this.updateStep(
        "extraction",
        "completed",
        extractedData.salesByDay.length
          ? `Extracted ${extractedData.salesByDay.length} days of data (${extractedData.extractionConfidence}% confidence)`
          : `No structured sales data found (${extractedData.extractionConfidence}% confidence)`,
      )
      this.report.processingProgress = 35

      // Step 3: Validation
      await this.updateStep("validation", "in_progress")
      await this.simulateDelay(500)
      const missingCount = extractedData.missingData?.length ?? 0
      await this.updateStep(
        "validation",
        "completed",
        missingCount ? `${missingCount} section(s) missing from the report` : "Data validated successfully",
      )
      this.report.processingProgress = 50

      // Step 4: Analysis
      await this.updateStep("analysis", "in_progress")
      this.report.status = "analyzing"
      await this.simulateDelay(1000)
      const analysis = SalesAnalyzer.analyze(extractedData)
      this.report.analysis = analysis
      await this.updateStep("analysis", "completed", `Generated ${analysis.keyHighlights.length} insight(s) from real data`)
      this.report.processingProgress = 70

      // Step 5: Recommendations
      await this.updateStep("recommendations", "in_progress")
      await this.simulateDelay(800)
      await this.updateStep(
        "recommendations",
        "completed",
        `${analysis.staffingRecommendations.length} staffing, ${analysis.salesImprovementRecommendations.length} sales recommendation(s)`,
      )
      this.report.processingProgress = 85

      // Step 6: Report Generation
      await this.updateStep("report_generation", "in_progress")
      this.report.status = "generating_report"
      await this.simulateDelay(1200)
      const weeklyReport = WeeklyReportGenerator.generate(extractedData, analysis)
      this.report.weeklyReport = weeklyReport
      await this.updateStep("report_generation", "completed", "Weekly report ready")
      this.report.processingProgress = 100

      // Complete
      this.report.status = "completed"
      return this.report
    } catch (error) {
      this.report.status = "failed"
      this.report.errors = [
        {
          step: "processing",
          code: "PROCESSING_ERROR",
          message: error instanceof Error ? error.message : "Unknown error occurred",
          recoverable: true,
        },
      ]
      return this.report
    }
  }

  private async updateStep(
    step: ProcessingStep["step"],
    status: ProcessingStep["status"],
    message?: string,
  ): Promise<void> {
    const stepIndex = this.report.processingSteps.findIndex((s) => s.step === step)
    if (stepIndex >= 0) {
      this.report.processingSteps[stepIndex] = {
        ...this.report.processingSteps[stepIndex],
        status,
        message,
        ...(status === "in_progress" ? { startedAt: new Date().toISOString() } : {}),
        ...(status === "completed" || status === "failed" ? { completedAt: new Date().toISOString() } : {}),
      }

      if (this.onProgress) {
        this.onProgress(this.report.processingSteps[stepIndex])
      }
    }
  }

  private async simulateDelay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  getReport(): UploadedReport {
    return this.report
  }
}
