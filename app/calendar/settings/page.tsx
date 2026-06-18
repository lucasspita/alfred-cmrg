import DashboardLayout from "@/components/dashboard-layout"
import { CalendarSettingsNav } from "@/components/calendar/settings/calendar-nav"
import { GoogleConnectionPanel } from "@/components/calendar/settings/google-connection-panel"
import { CalendarSelectionPanel } from "@/components/calendar/settings/calendar-selection-panel"
import { SyncSettingsPanel } from "@/components/calendar/settings/sync-settings-panel"
import { SyncHistoryPanel } from "@/components/calendar/settings/sync-history-panel"

export default function CalendarSettingsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Calendar Settings</h1>
            <p className="text-sm text-muted-foreground">
              Connect Google Calendar, configure sync, and manage calendar preferences.
            </p>
          </div>
          <CalendarSettingsNav />
        </div>

        {/* Google Connection */}
        <GoogleConnectionPanel />

        {/* Settings Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Calendar Selection */}
          <CalendarSelectionPanel />

          {/* Sync Settings */}
          <SyncSettingsPanel />
        </div>

        {/* Sync History */}
        <SyncHistoryPanel />
      </div>
    </DashboardLayout>
  )
}
