import DashboardLayout from "@/components/dashboard-layout"
import { WeekScheduleGenerator } from "@/components/scheduling/week-schedule-generator"

export default function ScheduleGeneratorPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Generador de Horario Semanal</h1>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            Alfred construye el horario evaluando reglas de personal y de negocio en lugar de turnos fijos.
          </p>
        </div>
        <WeekScheduleGenerator />
      </div>
    </DashboardLayout>
  )
}
