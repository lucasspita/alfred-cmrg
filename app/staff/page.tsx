import DashboardLayout from "@/components/dashboard-layout"
import { StaffScheduleCalendar } from "@/components/staff/schedule-calendar"
import { StaffList } from "@/components/staff/staff-list"
import { ShiftSummary } from "@/components/staff/shift-summary"
import { WeeklyExceptionsManager } from "@/components/scheduling/weekly-exceptions-manager"

export default function StaffSchedulingPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Shift Summary Cards */}
        <ShiftSummary />

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Schedule Calendar - Takes 2 columns */}
          <div className="lg:col-span-2">
            <StaffScheduleCalendar />
          </div>

          {/* Staff List */}
          <div className="lg:col-span-1">
            <StaffList />
          </div>
        </div>

        {/* Weekly Exceptions Manager */}
        <WeeklyExceptionsManager />
      </div>
    </DashboardLayout>
  )
}
