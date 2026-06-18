import DashboardLayout from "@/components/dashboard-layout"
import { KpiCards } from "@/components/dashboard/kpi-cards"
import { SalesChart } from "@/components/dashboard/sales-chart"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { UpcomingTasks } from "@/components/dashboard/upcoming-tasks"
import { ExecutiveTaskBriefing } from "@/components/dashboard/executive-task-briefing"
import { ExecutiveBriefingCard } from "@/components/dashboard/executive-briefing-card"
import { BrandAssetWidget } from "@/components/dashboard/brand-asset-widget"
import { MarketingWidget } from "@/components/dashboard/marketing-widget"
import { CommandCenterWidget } from "@/components/dashboard/command-center-widget"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { 
  AlfredMorningBriefing, 
  AlfredRecommendations,
  AlfredActivityFeed,
  AlfredFloatingButton 
} from "@/components/alfred"

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Alfred Morning Briefing */}
        <AlfredMorningBriefing />

        {/* Executive Weekly Briefing summary */}
        <ExecutiveBriefingCard />

        {/* KPI Cards */}
        <KpiCards />

        {/* Main Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Sales Chart - Takes 2 columns */}
          <div className="lg:col-span-2">
            <SalesChart />
          </div>

          {/* Alfred Command Center quick box + Recommendations */}
          <div className="lg:col-span-1 space-y-6">
            <CommandCenterWidget />
            <AlfredRecommendations />
          </div>
        </div>

        {/* Executive Task Center briefing + Brand Asset Library */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ExecutiveTaskBriefing />
          </div>
          <div className="lg:col-span-1 space-y-6">
            <MarketingWidget />
            <BrandAssetWidget />
          </div>
        </div>

        {/* Bottom Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Upcoming Tasks */}
          <div className="lg:col-span-1">
            <UpcomingTasks />
          </div>

          {/* Alfred Activity Feed */}
          <div className="lg:col-span-1">
            <AlfredActivityFeed />
          </div>

          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <QuickActions />
          </div>
        </div>
      </div>

      {/* Alfred Floating Chat Button */}
      <AlfredFloatingButton />
    </DashboardLayout>
  )
}
