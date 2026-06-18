import DashboardLayout from "@/components/dashboard-layout"
import { CalendarView } from "@/components/calendar/calendar-view"
import { UpcomingEvents } from "@/components/calendar/upcoming-events"
import { CalendarStats } from "@/components/calendar/calendar-stats"
import { CalendarSettingsNav } from "@/components/calendar/settings/calendar-nav"
import { GoogleSyncStatus } from "@/components/calendar/google-sync-status"

export default function CalendarPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Personal Calendar</h1>
            <p className="text-sm text-muted-foreground">
              Manage your events and sync with Google Calendar.
            </p>
          </div>
          <CalendarSettingsNav />
        </div>

        {/* Google Sync Status */}
        <GoogleSyncStatus />

        {/* Stats Cards */}
        <CalendarStats />

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Calendar - Takes 2 columns */}
          <div className="lg:col-span-2">
            <CalendarView />
          </div>

          {/* Upcoming Events */}
          <div className="lg:col-span-1">
            <UpcomingEvents />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
