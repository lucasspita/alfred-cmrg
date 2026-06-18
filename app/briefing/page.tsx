import DashboardLayout from "@/components/dashboard-layout"
import { ExecutiveBriefingHub } from "@/components/briefing/executive-briefing-hub"

export const metadata = {
  title: "Informe Ejecutivo | Café Martínez",
  description: "El informe ejecutivo de Alfred: prioridades, riesgos y oportunidades diarias, semanales y mensuales.",
}

export default function BriefingPage() {
  return (
    <DashboardLayout>
      <ExecutiveBriefingHub />
    </DashboardLayout>
  )
}
