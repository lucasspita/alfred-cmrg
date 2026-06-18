"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import {
  Download,
  FileText,
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  ShoppingBag,
  Calendar,
  Loader2,
} from "lucide-react"
import type { WeeklyReport, ChartDataPoint, PieChartData } from "@/lib/types/sales-report"

interface WeeklyReportViewerProps {
  report: WeeklyReport
}

export function WeeklyReportViewer({ report }: WeeklyReportViewerProps) {
  const [generating, setGenerating] = useState(false)

  const handleGeneratePDF = async () => {
    setGenerating(true)
    // Simulate PDF generation
    await new Promise(resolve => setTimeout(resolve, 2000))
    setGenerating(false)
    // In production, would trigger PDF download
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-foreground">Weekly Report</CardTitle>
            <p className="text-sm text-muted-foreground">
              {report.periodStart} - {report.periodEnd}
            </p>
          </div>
          <Button onClick={handleGeneratePDF} disabled={generating}>
            {generating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Export PDF
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <SummaryCard
            title="Total Revenue"
            value={formatCurrency(report.summary.totalRevenue)}
            change={report.summary.revenueChange}
            icon={<DollarSign className="h-4 w-4" />}
          />
          <SummaryCard
            title="Transactions"
            value={report.summary.totalTransactions.toLocaleString()}
            change={report.summary.transactionsChange}
            icon={<ShoppingBag className="h-4 w-4" />}
          />
          <SummaryCard
            title="Avg Ticket"
            value={formatCurrency(report.summary.averageTicket)}
            change={report.summary.avgTicketChange}
            icon={<FileText className="h-4 w-4" />}
          />
          <SummaryCard
            title="Best Day"
            value={report.summary.bestDay}
            subtitle={report.summary.bestHour}
            icon={<Calendar className="h-4 w-4" />}
          />
        </div>

        <Tabs defaultValue="daily" className="space-y-4">
          <TabsList>
            <TabsTrigger value="daily">Daily Sales</TabsTrigger>
            <TabsTrigger value="products">Product Mix</TabsTrigger>
            <TabsTrigger value="comparison">Comparison</TabsTrigger>
          </TabsList>

          <TabsContent value="daily">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={report.dailySalesChart}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis 
                    dataKey="label" 
                    className="text-xs fill-muted-foreground"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    className="text-xs fill-muted-foreground"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `$${(value / 1000).toFixed(1)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [formatCurrency(value), "Sales"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.2}
                    strokeWidth={2}
                    name="This Week"
                  />
                  <Area
                    type="monotone"
                    dataKey="previousValue"
                    stroke="hsl(var(--muted-foreground))"
                    fill="hsl(var(--muted-foreground))"
                    fillOpacity={0.1}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Last Week"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="products">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={report.productMixChart}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {report.productMixChart.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      formatter={(value: number) => [formatCurrency(value), "Revenue"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground mb-3">Top Products</h4>
                {report.productMixChart.map((product, index) => (
                  <div key={product.name} className="flex items-center gap-3">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: product.color }}
                    />
                    <span className="flex-1 text-sm text-muted-foreground">{product.name}</span>
                    <span className="text-sm font-medium text-foreground">
                      {formatCurrency(product.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="comparison">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.comparisonChart.labels.map((label, index) => ({
                  label,
                  current: report.comparisonChart.currentPeriod[index],
                  previous: report.comparisonChart.previousPeriod[index],
                }))}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis 
                    dataKey="label" 
                    className="text-xs fill-muted-foreground"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    className="text-xs fill-muted-foreground"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `$${(value / 1000).toFixed(1)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [formatCurrency(value)]}
                  />
                  <Legend />
                  <Bar dataKey="current" name="This Week" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="previous" name="Last Week" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
        </Tabs>

        {/* Hourly Heatmap */}
        <div>
          <h4 className="text-sm font-medium text-foreground mb-3">Hourly Sales Heatmap</h4>
          <div className="overflow-x-auto">
            <div className="min-w-[600px]">
              {/* Header Row - Hours */}
              <div className="flex">
                <div className="w-12" />
                {report.hourlyHeatmap.hours.map(hour => (
                  <div key={hour} className="flex-1 text-center text-xs text-muted-foreground py-1">
                    {hour > 12 ? `${hour - 12}p` : hour === 12 ? "12p" : `${hour}a`}
                  </div>
                ))}
              </div>
              {/* Data Rows */}
              {report.hourlyHeatmap.days.map((day, dayIndex) => (
                <div key={day} className="flex">
                  <div className="w-12 text-xs text-muted-foreground py-1 pr-2 text-right">
                    {day}
                  </div>
                  {report.hourlyHeatmap.values[dayIndex]?.map((value, hourIndex) => {
                    const maxValue = Math.max(...report.hourlyHeatmap.values.flat())
                    const intensity = value / maxValue
                    return (
                      <div
                        key={hourIndex}
                        className="flex-1 aspect-square m-0.5 rounded-sm transition-colors"
                        style={{
                          backgroundColor: `hsl(var(--primary) / ${intensity * 0.8 + 0.1})`,
                        }}
                        title={`${day} ${report.hourlyHeatmap.hours[hourIndex]}:00 - $${value.toLocaleString()}`}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 mt-2">
            <span className="text-xs text-muted-foreground">Low</span>
            <div className="flex gap-0.5">
              {[0.1, 0.3, 0.5, 0.7, 0.9].map(opacity => (
                <div
                  key={opacity}
                  className="w-4 h-4 rounded-sm"
                  style={{ backgroundColor: `hsl(var(--primary) / ${opacity})` }}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">High</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

interface SummaryCardProps {
  title: string
  value: string
  change?: number
  subtitle?: string
  icon: React.ReactNode
}

function SummaryCard({ title, value, change, subtitle, icon }: SummaryCardProps) {
  return (
    <div className="rounded-lg border border-border p-4">
      <div className="flex items-center gap-2 text-muted-foreground mb-2">
        {icon}
        <span className="text-xs font-medium">{title}</span>
      </div>
      <div className="flex items-end justify-between">
        <p className="text-xl font-bold text-foreground">{value}</p>
        {change !== undefined ? (
          <div className={`flex items-center gap-1 text-xs font-medium ${
            change > 0 ? "text-green-600" : change < 0 ? "text-red-600" : "text-muted-foreground"
          }`}>
            {change > 0 ? <TrendingUp className="h-3 w-3" /> : 
             change < 0 ? <TrendingDown className="h-3 w-3" /> : null}
            {change > 0 ? "+" : ""}{change}%
          </div>
        ) : subtitle ? (
          <span className="text-xs text-muted-foreground">{subtitle}</span>
        ) : null}
      </div>
    </div>
  )
}
