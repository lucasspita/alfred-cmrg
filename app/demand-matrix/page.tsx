import DashboardLayout from "@/components/dashboard-layout"
import { DemandMatrixWorkbench } from "@/components/demand-matrix/demand-matrix-workbench"

export const metadata = {
  title: "Demand Matrix | Café Martínez",
  description: "Define objetivos de personal por día, franja horaria y eventos especiales.",
}

export default function DemandMatrixPage() {
  return (
    <DashboardLayout>
      <DemandMatrixWorkbench />
    </DashboardLayout>
  )
}
