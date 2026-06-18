"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TrendingUp, RotateCcw } from "lucide-react"
import { useDemandMatrix } from "@/lib/demand-matrix-store"
import { combinedMultiplierFactor } from "@/lib/types/demand-matrix"
import { cn } from "@/lib/utils"

export function MultipliersPanel() {
  const { multipliers, setMultiplierEnabled, setMultiplierPercent, resetMultipliers } = useDemandMatrix()
  const factor = combinedMultiplierFactor(multipliers)
  const totalUplift = Math.round((factor - 1) * 100)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" />
              Multiplicadores de demanda
            </CardTitle>
            <CardDescription className="mt-1">
              Modificadores especiales que escalan los objetivos de personal.
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={resetMultipliers}>
            <RotateCcw className="h-3.5 w-3.5 mr-1" />
            Restablecer
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div
          className={cn(
            "flex items-center justify-between rounded-lg border p-3",
            totalUplift > 0
              ? "border-primary/30 bg-primary/5"
              : totalUplift < 0
                ? "border-chart-3/40 bg-chart-3/5"
                : "border-border bg-secondary/30",
          )}
        >
          <span className="text-sm font-medium text-foreground">Efecto combinado activo</span>
          <span
            className={cn(
              "text-lg font-semibold tabular-nums",
              totalUplift > 0 ? "text-primary" : totalUplift < 0 ? "text-chart-3" : "text-muted-foreground",
            )}
          >
            {totalUplift > 0 ? "+" : ""}
            {totalUplift}%
          </span>
        </div>

        <div className="space-y-2.5">
          {multipliers.map((m) => (
            <div
              key={m.id}
              className={cn(
                "rounded-lg border p-3 transition-colors",
                m.enabled ? "border-primary/30 bg-primary/5" : "border-border",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground truncate">{m.label}</span>
                    <Badge variant="secondary" className="text-[10px] tabular-nums shrink-0">
                      {m.percent > 0 ? "+" : ""}
                      {m.percent}%
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{m.description}</p>
                </div>
                <Switch checked={m.enabled} onCheckedChange={(v) => setMultiplierEnabled(m.id, v)} />
              </div>

              {m.adjustable && m.enabled && (
                <div className="mt-3 flex items-center gap-3">
                  <Slider
                    min={m.min_percent ?? 0}
                    max={m.max_percent ?? 50}
                    step={5}
                    value={[m.percent]}
                    onValueChange={([v]) => setMultiplierPercent(m.id, v)}
                    className="flex-1"
                  />
                  <span className="w-12 text-right text-xs font-medium tabular-nums text-foreground">
                    {m.percent > 0 ? "+" : ""}
                    {m.percent}%
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
