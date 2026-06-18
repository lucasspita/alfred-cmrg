"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { History, Trash2 } from "lucide-react"
import { useDemandHistory } from "@/lib/demand-intelligence-store"
import { cn } from "@/lib/utils"

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("es-AR", { day: "2-digit", month: "short", year: "numeric" })
  } catch {
    return iso
  }
}

export function DemandHistoryPanel() {
  const { history, clearHistory } = useDemandHistory()

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-4 w-4 text-primary" />
              Historial de Ajustes de Demanda
            </CardTitle>
            <CardDescription className="mt-1">
              Ajustes aplicados por Alfred en horarios generados, para análisis futuro.
            </CardDescription>
          </div>
          {history.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearHistory}>
              <Trash2 className="mr-1 h-3.5 w-3.5" />
              Limpiar
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <p className="rounded-lg bg-secondary/40 p-4 text-center text-sm text-muted-foreground">
            Aún no hay ajustes registrados. Genera un horario para guardar el análisis de demanda de esa semana.
          </p>
        ) : (
          <div className="space-y-2">
            {history.map((r) => (
              <div key={r.id} className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">Semana del {formatDate(r.week_start)}</p>
                    <p className="text-[11px] text-muted-foreground">Registrado {formatDate(r.recorded_at)}</p>
                  </div>
                  <Badge
                    variant="secondary"
                    className={cn(
                      "tabular-nums",
                      r.combined_percent > 0
                        ? "bg-primary/15 text-primary"
                        : r.combined_percent < 0
                          ? "bg-chart-3/15 text-chart-3"
                          : "",
                    )}
                  >
                    {r.combined_percent >= 0 ? "+" : ""}
                    {r.combined_percent}%
                  </Badge>
                </div>
                {r.active_factors.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {r.active_factors.map((f) => (
                      <Badge key={f.kind} variant="outline" className="text-[10px]">
                        {f.label}
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                  <span>~{r.extra_person_hours} h-persona extra</span>
                  {typeof r.coverage_score === "number" && <span>Cobertura: {r.coverage_score}/100</span>}
                  {typeof r.overall_score === "number" && <span>General: {r.overall_score}/100</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
