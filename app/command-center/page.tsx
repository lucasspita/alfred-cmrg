import DashboardLayout from "@/components/dashboard-layout"
import { CommandCenterWorkbench } from "@/components/command-center/command-center-workbench"

export const metadata = {
  title: "Centro de Comando de Alfred | Café Martínez",
  description:
    "Interfaz de lenguaje natural para crear tareas, recordatorios, eventos, notas e ideas con Alfred.",
}

export default function CommandCenterPage() {
  return (
    <DashboardLayout>
      <CommandCenterWorkbench />
    </DashboardLayout>
  )
}
