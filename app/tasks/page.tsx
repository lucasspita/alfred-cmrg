import DashboardLayout from "@/components/dashboard-layout"
import { TaskCenterWorkbench } from "@/components/executive-tasks/task-center-workbench"

export default function TasksPage() {
  return (
    <DashboardLayout>
      <TaskCenterWorkbench />
    </DashboardLayout>
  )
}
