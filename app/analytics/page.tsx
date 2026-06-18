import DashboardLayout from "@/components/dashboard-layout"
import { AnalyticsKpis } from "@/components/analytics/analytics-kpis"
import { RevenueChart } from "@/components/analytics/revenue-chart"
import { ProductPerformance } from "@/components/analytics/product-performance"
import { SalesByCategory } from "@/components/analytics/sales-by-category"
import { PeakHoursChart } from "@/components/analytics/peak-hours-chart"

export default function AnalyticsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* KPI Cards */}
        <AnalyticsKpis />

        {/* Revenue Chart - Full Width */}
        <RevenueChart />

        {/* Two Column Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          <ProductPerformance />
          <SalesByCategory />
        </div>

        {/* Peak Hours */}
        <PeakHoursChart />
      </div>
    </DashboardLayout>
  )
}
