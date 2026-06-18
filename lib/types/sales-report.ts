// ===========================================
// Sales Report Types & Data Extraction Models
// ===========================================

// ---- Raw Extracted Data ----

export interface ExtractedSalesData {
  reportId: string
  fileName: string
  uploadedAt: string
  processedAt: string
  extractionStatus: "pending" | "processing" | "completed" | "failed"
  extractionConfidence: number // 0-100
  
  // Core metrics
  periodStart: string
  periodEnd: string
  salesByDay: DailySales[]
  salesByHour: HourlySales[]
  ticketData: TicketData
  topProducts: ProductSales[]
  
  // Additional extracted info
  paymentMethods?: PaymentMethodBreakdown[]
  categoryBreakdown?: CategorySales[]
  rawText?: string // Full extracted text for reference
  extractionWarnings?: string[]
  // Sections the report did NOT contain. Per the data policy, these are left
  // empty rather than fabricated, and surfaced to the user as missing.
  missingData?: string[]
}

export interface DailySales {
  date: string
  dayOfWeek: string
  totalSales: number
  transactionCount: number
  averageTicket: number
  netSales: number
  discounts: number
  refunds: number
  peakHour?: string
  peakHourSales?: number
}

export interface HourlySales {
  hour: number // 0-23
  label: string // "6:00 AM", "7:00 AM", etc.
  totalSales: number
  transactionCount: number
  averageTicket: number
  averageWaitTime?: number // minutes
}

export interface TicketData {
  totalTickets: number
  averageTicketValue: number
  medianTicketValue: number
  minTicketValue: number
  maxTicketValue: number
  ticketDistribution: TicketDistributionBucket[]
}

export interface TicketDistributionBucket {
  range: string // "$0-$5", "$5-$10", etc.
  min: number
  max: number
  count: number
  percentage: number
}

export interface ProductSales {
  rank: number
  productId: string
  productName: string
  category: string
  quantitySold: number
  totalRevenue: number
  averagePrice: number
  percentageOfTotal: number
  trend?: "up" | "down" | "stable"
  trendPercentage?: number
}

export interface PaymentMethodBreakdown {
  method: "cash" | "credit_card" | "debit_card" | "mobile_payment" | "gift_card" | "other"
  transactionCount: number
  totalAmount: number
  percentage: number
}

export interface CategorySales {
  category: string
  totalSales: number
  transactionCount: number
  percentageOfTotal: number
  topProduct: string
  growth?: number
}

// ---- AI Analysis ----

export interface SalesAnalysis {
  analysisId: string
  reportId: string
  generatedAt: string
  
  // Executive summary
  executiveSummary: string
  keyHighlights: AnalysisHighlight[]
  
  // Detailed analysis sections
  salesPerformance: SalesPerformanceAnalysis
  customerBehavior: CustomerBehaviorAnalysis
  operationalInsights: OperationalInsightsAnalysis
  
  // Recommendations
  staffingRecommendations: StaffingRecommendation[]
  salesImprovementRecommendations: SalesImprovementRecommendation[]
  
  // Confidence and metadata
  overallConfidence: number
  dataQuality: "high" | "medium" | "low"
  limitations: string[]
}

export interface AnalysisHighlight {
  type: "positive" | "negative" | "neutral" | "warning"
  title: string
  description: string
  metric?: string
  change?: number
  priority: "high" | "medium" | "low"
}

export interface SalesPerformanceAnalysis {
  overallTrend: "growing" | "declining" | "stable"
  growthRate: number
  comparisonToPrevious: {
    salesChange: number
    ticketChange: number
    avgTicketChange: number
  }
  strongestDay: string
  weakestDay: string
  strongestHour: string
  weakestHour: string
  seasonalFactors: string[]
  anomalies: SalesAnomaly[]
}

export interface SalesAnomaly {
  type: "spike" | "drop" | "unusual_pattern"
  date: string
  hour?: number
  expectedValue: number
  actualValue: number
  deviation: number
  possibleCauses: string[]
}

export interface CustomerBehaviorAnalysis {
  averageTransactionValue: number
  transactionFrequencyByDay: Record<string, number>
  peakShoppingTimes: string[]
  popularProductCombinations: ProductCombination[]
  customerSegments: CustomerSegment[]
}

export interface ProductCombination {
  products: string[]
  frequency: number
  averageTicketWithCombo: number
}

export interface CustomerSegment {
  name: string
  description: string
  percentage: number
  averageSpend: number
  preferredProducts: string[]
  preferredTimes: string[]
}

export interface OperationalInsightsAnalysis {
  peakHourEfficiency: number // 0-100
  staffingAdequacy: "understaffed" | "optimal" | "overstaffed"
  averageServiceTime: number // minutes
  queueAnalysis: {
    peakWaitTime: number
    averageWaitTime: number
    recommendedStaffDuringPeak: number
  }
  inventoryTurnover: {
    fastMoving: string[]
    slowMoving: string[]
    potentialStockouts: string[]
  }
}

// ---- Staffing Recommendations ----

export interface StaffingRecommendation {
  id: string
  priority: "critical" | "high" | "medium" | "low"
  type: "increase_staff" | "decrease_staff" | "shift_timing" | "skill_requirement" | "schedule_change"
  title: string
  description: string
  
  // Specific details
  affectedDays?: string[]
  affectedHours?: number[]
  currentStaffing: number
  recommendedStaffing: number
  
  // Impact estimates
  estimatedImpact: {
    customerExperience: number // -100 to +100
    laborCost: number // -100 to +100
    salesPotential: number // -100 to +100
  }
  
  // Implementation
  implementationSteps: string[]
  requiredSkills?: string[]
  estimatedCostImpact: number // monthly $ change
}

// ---- Sales Improvement Recommendations ----

export interface SalesImprovementRecommendation {
  id: string
  priority: "critical" | "high" | "medium" | "low"
  category: "product" | "pricing" | "promotion" | "operations" | "customer_experience" | "upselling"
  title: string
  description: string
  
  // Rationale
  dataSupport: string[]
  expectedOutcome: string
  
  // Implementation
  implementationSteps: string[]
  timeframe: "immediate" | "short_term" | "medium_term" | "long_term"
  difficulty: "easy" | "moderate" | "challenging"
  
  // Impact estimates
  estimatedRevenueImpact: {
    min: number
    max: number
    confidence: number
  }
  requiredInvestment: number
  roi: number
  
  // Related metrics
  relatedProducts?: string[]
  relatedTimeSlots?: string[]
}

// ---- Weekly Report Generation ----

export interface WeeklyReport {
  reportId: string
  generatedAt: string
  periodStart: string
  periodEnd: string
  
  // Summary metrics
  summary: WeeklyReportSummary
  
  // Charts data
  dailySalesChart: ChartDataPoint[]
  hourlyHeatmap: HeatmapData
  productMixChart: PieChartData[]
  comparisonChart: ComparisonChartData
  
  // Analysis sections
  analysis: SalesAnalysis
  
  // PDF generation metadata
  pdfUrl?: string
  pdfGeneratedAt?: string
}

export interface WeeklyReportSummary {
  totalRevenue: number
  revenueChange: number
  totalTransactions: number
  transactionsChange: number
  averageTicket: number
  avgTicketChange: number
  topProduct: string
  bestDay: string
  bestHour: string
  customerCount: number
}

export interface ChartDataPoint {
  label: string
  value: number
  previousValue?: number
}

export interface HeatmapData {
  days: string[]
  hours: number[]
  values: number[][] // [day][hour] = sales value
}

export interface PieChartData {
  name: string
  value: number
  color: string
}

export interface ComparisonChartData {
  labels: string[]
  currentPeriod: number[]
  previousPeriod: number[]
}

// ---- Upload & Processing State ----

export interface UploadedReport {
  id: string
  fileName: string
  fileSize: number
  fileType: "pdf" | "xlsx" | "csv"
  uploadedAt: string
  uploadedBy: string
  
  // Processing state
  status: UploadStatus
  processingProgress: number // 0-100
  processingSteps: ProcessingStep[]
  
  // Results
  extractedData?: ExtractedSalesData
  analysis?: SalesAnalysis
  weeklyReport?: WeeklyReport
  
  // Errors
  errors?: ProcessingError[]
}

export type UploadStatus = 
  | "uploading"
  | "uploaded" 
  | "extracting"
  | "analyzing"
  | "generating_report"
  | "completed"
  | "failed"

export interface ProcessingStep {
  step: "upload" | "extraction" | "validation" | "analysis" | "recommendations" | "report_generation"
  status: "pending" | "in_progress" | "completed" | "failed"
  startedAt?: string
  completedAt?: string
  message?: string
  details?: Record<string, unknown>
}

export interface ProcessingError {
  step: string
  code: string
  message: string
  details?: string
  recoverable: boolean
}

// ---- Report Template Configuration ----

export interface ReportTemplate {
  id: string
  name: string
  description: string
  sections: ReportSection[]
  styling: ReportStyling
}

export interface ReportSection {
  id: string
  type: "summary" | "chart" | "table" | "text" | "recommendations"
  title: string
  enabled: boolean
  order: number
  config: Record<string, unknown>
}

export interface ReportStyling {
  primaryColor: string
  secondaryColor: string
  fontFamily: string
  logoUrl?: string
  headerText: string
  footerText: string
}
