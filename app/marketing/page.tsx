import DashboardLayout from "@/components/dashboard-layout"
import { MarketingWorkbench } from "@/components/marketing/marketing-workbench"

export const metadata = {
  title: "Planificador de Marketing | Café Martínez",
  description:
    "Calendario de contenido, campañas y sugerencias de Alfred para redes sociales y promociones de Café Martínez.",
}

export default function MarketingPage() {
  return (
    <DashboardLayout>
      <MarketingWorkbench />
    </DashboardLayout>
  )
}
