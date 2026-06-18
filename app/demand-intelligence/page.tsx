import DashboardLayout from "@/components/dashboard-layout"
import { DemandIntelligenceWorkbench } from "@/components/demand-intelligence/demand-intelligence-workbench"

export const metadata = {
  title: "Demand Intelligence | Café Martínez",
  description: "Alfred evalúa factores de demanda y ajusta los objetivos de personal automáticamente.",
}

export default function DemandIntelligencePage() {
  return (
    <DashboardLayout>
      <DemandIntelligenceWorkbench />
    </DashboardLayout>
  )
}
