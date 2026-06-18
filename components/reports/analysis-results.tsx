"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  CheckCircle,
  Info,
  AlertCircle,
  ChevronRight,
  Users,
  DollarSign,
  Clock,
  Target,
} from "lucide-react"
import type { SalesAnalysis, AnalysisHighlight, StaffingRecommendation, SalesImprovementRecommendation } from "@/lib/types/sales-report"

interface AnalysisResultsProps {
  analysis: SalesAnalysis
}

export function AnalysisResults({ analysis }: AnalysisResultsProps) {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-foreground">AI Analysis Results</CardTitle>
            <p className="text-sm text-muted-foreground">
              Generated insights and recommendations
            </p>
          </div>
          <Badge variant="secondary" className="text-xs">
            {analysis.dataQuality === "high" ? "High" : analysis.dataQuality === "medium" ? "Medium" : "Low"} Confidence
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="summary" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="highlights">Highlights</TabsTrigger>
            <TabsTrigger value="staffing">Staffing</TabsTrigger>
            <TabsTrigger value="sales">Sales Tips</TabsTrigger>
          </TabsList>

          <TabsContent value="summary" className="space-y-4">
            <div className="rounded-lg bg-secondary/30 p-4">
              <h4 className="text-sm font-medium text-foreground mb-2">Executive Summary</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {analysis.executiveSummary}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-border p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <TrendingUp className="h-4 w-4" />
                  Best Day
                </div>
                <p className="text-lg font-semibold text-foreground">
                  {analysis.salesPerformance.strongestDay || "Real data is not available"}
                </p>
              </div>
              <div className="rounded-lg border border-border p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <Clock className="h-4 w-4" />
                  Peak Hour
                </div>
                <p className="text-lg font-semibold text-foreground">
                  {analysis.salesPerformance.strongestHour || "Real data is not available"}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-border p-4">
              <h4 className="text-sm font-medium text-foreground mb-3">Performance vs. Previous Period</h4>
              <p className="text-sm text-muted-foreground">
                Real data is not available: a single report has no prior period to compare against. Upload an
                earlier report to enable period-over-period comparison.
              </p>
            </div>

            {analysis.limitations.length > 0 && (
              <div className="rounded-lg border border-border p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Info className="h-4 w-4 text-muted-foreground" />
                  <h4 className="text-sm font-medium text-foreground">Data Sources &amp; Missing Information</h4>
                </div>
                <ul className="space-y-1">
                  {analysis.limitations.map((limitation, index) => (
                    <li key={index} className="text-xs text-muted-foreground leading-relaxed">
                      {limitation}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>

          <TabsContent value="highlights" className="space-y-3">
            {analysis.keyHighlights.length > 0 ? (
              analysis.keyHighlights.map((highlight, index) => (
                <HighlightCard key={index} highlight={highlight} />
              ))
            ) : (
              <EmptyState message="Real data is not available: the report did not contain enough detail to generate highlights." />
            )}
          </TabsContent>

          <TabsContent value="staffing" className="space-y-3">
            {analysis.staffingRecommendations.length > 0 ? (
              analysis.staffingRecommendations.map((rec) => (
                <StaffingRecommendationCard key={rec.id} recommendation={rec} />
              ))
            ) : (
              <EmptyState message="Real data is not available: staffing recommendations require actual staffing levels and service metrics, which are not included in a sales report." />
            )}
          </TabsContent>

          <TabsContent value="sales" className="space-y-3">
            {analysis.salesImprovementRecommendations.length > 0 ? (
              analysis.salesImprovementRecommendations.map((rec) => (
                <SalesRecommendationCard key={rec.id} recommendation={rec} />
              ))
            ) : (
              <EmptyState message="Real data is not available: no sales improvement suggestions could be derived from this report." />
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-dashed border-border p-4">
      <Info className="mt-0.5 h-5 w-5 text-muted-foreground" />
      <p className="text-sm text-muted-foreground leading-relaxed">{message}</p>
    </div>
  )
}

function HighlightCard({ highlight }: { highlight: AnalysisHighlight }) {
  const getIcon = () => {
    switch (highlight.type) {
      case "positive":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "negative":
        return <AlertCircle className="h-5 w-5 text-red-600" />
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-amber-600" />
      default:
        return <Info className="h-5 w-5 text-blue-600" />
    }
  }

  const getBgColor = () => {
    switch (highlight.type) {
      case "positive":
        return "bg-green-50 border-green-200"
      case "negative":
        return "bg-red-50 border-red-200"
      case "warning":
        return "bg-amber-50 border-amber-200"
      default:
        return "bg-blue-50 border-blue-200"
    }
  }

  return (
    <div className={`rounded-lg border p-4 ${getBgColor()}`}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{getIcon()}</div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-foreground">{highlight.title}</h4>
            {highlight.change !== undefined && (
              <div className={`flex items-center gap-1 text-sm font-medium ${
                highlight.change > 0 ? "text-green-600" : highlight.change < 0 ? "text-red-600" : "text-muted-foreground"
              }`}>
                {highlight.change > 0 ? <TrendingUp className="h-4 w-4" /> : 
                 highlight.change < 0 ? <TrendingDown className="h-4 w-4" /> : 
                 <Minus className="h-4 w-4" />}
                {highlight.change > 0 ? "+" : ""}{highlight.change}%
              </div>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">{highlight.description}</p>
          {highlight.metric && (
            <p className="text-lg font-bold text-foreground mt-2">{highlight.metric}</p>
          )}
        </div>
      </div>
    </div>
  )
}

function StaffingRecommendationCard({ recommendation }: { recommendation: StaffingRecommendation }) {
  const getPriorityColor = () => {
    switch (recommendation.priority) {
      case "critical":
        return "bg-red-100 text-red-700"
      case "high":
        return "bg-amber-100 text-amber-700"
      case "medium":
        return "bg-blue-100 text-blue-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getTypeIcon = () => {
    switch (recommendation.type) {
      case "increase_staff":
        return <Users className="h-4 w-4 text-green-600" />
      case "decrease_staff":
        return <Users className="h-4 w-4 text-red-600" />
      case "shift_timing":
        return <Clock className="h-4 w-4 text-blue-600" />
      case "skill_requirement":
        return <Target className="h-4 w-4 text-purple-600" />
      default:
        return <Users className="h-4 w-4 text-muted-foreground" />
    }
  }

  return (
    <div className="rounded-lg border border-border p-4 hover:border-primary/50 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5">{getTypeIcon()}</div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-sm font-medium text-foreground">{recommendation.title}</h4>
              <Badge variant="secondary" className={`text-xs ${getPriorityColor()}`}>
                {recommendation.priority}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{recommendation.description}</p>
            
            {recommendation.affectedDays && (
              <div className="flex flex-wrap gap-1 mt-2">
                {recommendation.affectedDays.map(day => (
                  <Badge key={day} variant="outline" className="text-xs">
                    {day.slice(0, 3)}
                  </Badge>
                ))}
                {recommendation.affectedHours && (
                  <Badge variant="outline" className="text-xs">
                    {recommendation.affectedHours[0]}:00 - {recommendation.affectedHours[recommendation.affectedHours.length - 1]}:00
                  </Badge>
                )}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 mt-3 text-xs">
              <div className="text-center p-2 rounded bg-secondary/50">
                <div className={`font-medium ${recommendation.estimatedImpact.customerExperience > 0 ? "text-green-600" : "text-red-600"}`}>
                  {recommendation.estimatedImpact.customerExperience > 0 ? "+" : ""}{recommendation.estimatedImpact.customerExperience}%
                </div>
                <div className="text-muted-foreground">CX Impact</div>
              </div>
              <div className="text-center p-2 rounded bg-secondary/50">
                <div className={`font-medium ${recommendation.estimatedImpact.laborCost > 0 ? "text-green-600" : "text-red-600"}`}>
                  {recommendation.estimatedImpact.laborCost > 0 ? "+" : ""}{recommendation.estimatedImpact.laborCost}%
                </div>
                <div className="text-muted-foreground">Labor Cost</div>
              </div>
              <div className="text-center p-2 rounded bg-secondary/50">
                <div className={`font-medium ${recommendation.estimatedImpact.salesPotential > 0 ? "text-green-600" : "text-red-600"}`}>
                  {recommendation.estimatedImpact.salesPotential > 0 ? "+" : ""}{recommendation.estimatedImpact.salesPotential}%
                </div>
                <div className="text-muted-foreground">Sales</div>
              </div>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function SalesRecommendationCard({ recommendation }: { recommendation: SalesImprovementRecommendation }) {
  const getPriorityColor = () => {
    switch (recommendation.priority) {
      case "critical":
        return "bg-red-100 text-red-700"
      case "high":
        return "bg-amber-100 text-amber-700"
      case "medium":
        return "bg-blue-100 text-blue-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getCategoryIcon = () => {
    switch (recommendation.category) {
      case "promotion":
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case "upselling":
        return <DollarSign className="h-4 w-4 text-blue-600" />
      case "product":
        return <Target className="h-4 w-4 text-purple-600" />
      case "pricing":
        return <DollarSign className="h-4 w-4 text-amber-600" />
      case "customer_experience":
        return <Users className="h-4 w-4 text-pink-600" />
      default:
        return <TrendingUp className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getDifficultyColor = () => {
    switch (recommendation.difficulty) {
      case "easy":
        return "text-green-600"
      case "moderate":
        return "text-amber-600"
      case "challenging":
        return "text-red-600"
      default:
        return "text-muted-foreground"
    }
  }

  return (
    <div className="rounded-lg border border-border p-4 hover:border-primary/50 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5">{getCategoryIcon()}</div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-sm font-medium text-foreground">{recommendation.title}</h4>
              <Badge variant="secondary" className={`text-xs ${getPriorityColor()}`}>
                {recommendation.priority}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{recommendation.description}</p>

            {recommendation.dataSupport.length > 0 && (
              <ul className="mt-2 space-y-0.5">
                {recommendation.dataSupport.map((point, index) => (
                  <li key={index} className="text-xs text-muted-foreground">
                    • {point}
                  </li>
                ))}
              </ul>
            )}

            <div className="flex items-center gap-4 mt-3 text-xs">
              {recommendation.estimatedRevenueImpact.max > 0 ? (
                <div>
                  <span className="text-muted-foreground">Revenue Impact: </span>
                  <span className="font-medium text-green-600">
                    ${recommendation.estimatedRevenueImpact.min.toLocaleString()} - ${recommendation.estimatedRevenueImpact.max.toLocaleString()}/mo
                  </span>
                </div>
              ) : (
                <Badge variant="outline" className="text-xs">
                  Estimated recommendation
                </Badge>
              )}
              {recommendation.roi > 0 && (
                <div>
                  <span className="text-muted-foreground">ROI: </span>
                  <span className="font-medium text-foreground">{recommendation.roi}%</span>
                </div>
              )}
              <div>
                <span className="text-muted-foreground">Difficulty: </span>
                <span className={`font-medium ${getDifficultyColor()}`}>
                  {recommendation.difficulty.charAt(0).toUpperCase() + recommendation.difficulty.slice(1)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1 mt-2">
              <Badge variant="outline" className="text-xs">
                {recommendation.timeframe.replace("_", " ")}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {recommendation.category.replace("_", " ")}
              </Badge>
              {recommendation.relatedProducts?.slice(0, 2).map(product => (
                <Badge key={product} variant="secondary" className="text-xs">
                  {product}
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
