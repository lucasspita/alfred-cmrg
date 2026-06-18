"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Brain, TrendingUp, AlertTriangle, ListChecks, Sparkles, Zap, CloudRain } from "lucide-react"
import type { DemandAssessment } from "@/lib/types/demand-intelligence"
import type { MultiplierKind } from "@/lib/types/demand-matrix"
import { cn } from "@/lib/utils"

const KIND_ICON: Partial<Record<MultiplierKind, React.ElementType>> = {
  public_payday: Zap,
  retiree_payday: Zap,
  holiday: Sparkles,
  long_weekend: Sparkles,
  promotion: TrendingUp,
  local_event: TrendingUp,
  bad_weather: CloudRain,
}

export function AlfredDemandPanel({
  assessment,
  compact = false,
}: {
  assessment: DemandAssessment
  compact?: boolean
}) {
  const hasFactors = assessment.active_factors.length > 0
  const pct = assessment.combined_percent

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Brain className="h-4 w-4 text-primary" />
          Inteligencia de Demanda de Alfred
          <Badge
            variant="secondary"
            className={cn(
              "ml-auto tabular-nums",
              pct > 0 ? "bg-primary/15 text-primary" : pct < 0 ? "bg-chart-3/15 text-chart-3" : "",
            )}
          >
            {pct >= 0 ? "+" : ""}
            {pct}% demanda
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Active factors */}
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" />
            Factores de demanda activos
          </p>
          {hasFactors ? (
            <div className="flex flex-wrap gap-1.5">
              {assessment.active_factors.map((f) => {
                const Icon = KIND_ICON[f.kind] ?? TrendingUp
                return (
                  <Badge
                    key={f.kind}
                    variant="outline"
                    className="gap-1 border-border bg-card text-xs"
                    title={f.reason}
                  >
                    <Icon className="h-3 w-3 text-primary" />
                    {f.label}
                    <span className="tabular-nums text-muted-foreground">
                      {f.percent >= 0 ? "+" : ""}
                      {f.percent}%
                    </span>
                    {f.source === "auto" && (
                      <span className="rounded bg-primary/15 px-1 text-[9px] font-medium text-primary">AUTO</span>
                    )}
                  </Badge>
                )
              })}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Sin factores especiales — dotación estándar.</p>
          )}
        </div>

        {/* Alfred explanations */}
        <div>
          <p className="mb-1.5 text-xs font-medium text-muted-foreground">Explicación de Alfred</p>
          <ul className="space-y-1">
            {assessment.explanations.map((e, i) => (
              <li key={i} className="flex items-start gap-1.5 text-xs text-foreground/90">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                <span className="text-pretty">{e}</span>
              </li>
            ))}
          </ul>
        </div>

        {!compact && assessment.high_risk_periods.length > 0 && (
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <AlertTriangle className="h-3.5 w-3.5 text-chart-3" />
              Períodos de alto riesgo
            </p>
            <div className="space-y-1">
              {assessment.high_risk_periods.map((h, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-md border border-border bg-card px-2.5 py-1.5 text-xs"
                >
                  <span className="text-foreground">
                    {h.day_label} {h.start}–{h.end}
                  </span>
                  <span className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px]",
                        h.severity === "high"
                          ? "border-destructive/40 bg-destructive/10 text-destructive"
                          : "border-chart-3/40 bg-chart-3/10 text-chart-3",
                      )}
                    >
                      +{h.extra_staff} empleado(s)
                    </Badge>
                    <span className="tabular-nums text-muted-foreground">obj. {h.adjusted_target}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!compact && assessment.recommended_actions.length > 0 && (
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <ListChecks className="h-3.5 w-3.5 text-chart-2" />
              Acciones recomendadas
            </p>
            <ul className="space-y-1">
              {assessment.recommended_actions.map((a, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-chart-2" />
                  <span className="text-pretty">{a}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
