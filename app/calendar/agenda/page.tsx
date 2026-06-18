import DashboardLayout from "@/components/dashboard-layout"
import { CalendarSettingsNav } from "@/components/calendar/settings/calendar-nav"
import { AgendaStats } from "@/components/calendar/agenda/agenda-stats"
import { DailyAgendaView } from "@/components/calendar/agenda/daily-agenda-view"
import { WeeklyAgendaView } from "@/components/calendar/agenda/weekly-agenda-view"

export default function AgendaPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Agenda</h1>
            <p className="text-sm text-muted-foreground">
              View your daily and weekly schedule at a glance.
            </p>
          </div>
          <CalendarSettingsNav />
        </div>

        {/* Stats */}
        <AgendaStats />

        {/* Views */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <DailyAgendaView />
          </div>
          <div className="lg:col-span-2">
            <WeeklyAgendaView />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
