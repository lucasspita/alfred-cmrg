import DashboardLayout from "@/components/dashboard-layout"
import { ActivityLogsStats } from "@/components/telegram/logs/activity-logs-stats"
import { ActivityLogsTable } from "@/components/telegram/logs/activity-logs-table"
import { ActivityLogsPipeline } from "@/components/telegram/logs/activity-logs-pipeline"
import { TelegramNav } from "@/components/telegram/telegram-nav"

export default function TelegramLogsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header with Nav */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Activity Logs</h1>
            <p className="text-sm text-muted-foreground">
              Monitor all Telegram bot interactions and command processing.
            </p>
          </div>
          <TelegramNav />
        </div>

        {/* Stats Cards */}
        <ActivityLogsStats />

        {/* Pipeline Visualization */}
        <ActivityLogsPipeline />

        {/* Activity Logs Table */}
        <ActivityLogsTable />
      </div>
    </DashboardLayout>
  )
}
