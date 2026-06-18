import DashboardLayout from "@/components/dashboard-layout"
import { EmployeeList } from "@/components/employees/employee-list"
import { EmployeeStats } from "@/components/employees/employee-stats"
import { SchedulingOptimizer } from "@/components/employees/scheduling-optimizer"

export default function EmployeesPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Stats Overview */}
        <EmployeeStats />

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Employee List - Takes 2 columns */}
          <div className="lg:col-span-2">
            <EmployeeList />
          </div>

          {/* Scheduling Optimizer */}
          <div className="lg:col-span-1">
            <SchedulingOptimizer />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
