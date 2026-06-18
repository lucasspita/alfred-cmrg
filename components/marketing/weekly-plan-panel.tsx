"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Plus, CalendarRange } from "lucide-react"
import {
  type MarketingSuggestion,
  CONTENT_TYPE_LABELS,
  CONTENT_OBJECTIVE_LABELS,
  CONTENT_PRIORITY_STYLES,
  CONTENT_PRIORITY_LABELS,
} from "@/lib/types/marketing-planner"
import { generateWeeklyPlan, formatDayMonth } from "@/lib/alfred-marketing-intelligence"
import { KIND_ICONS } from "./marketing-visuals"
import { cn } from "@/lib/utils"

const KIND_LABELS: Record<MarketingSuggestion["kind"], string> = {
  content: "Idea de contenido",
  promotion: "Promoción",
  community: "Comunidad / evento",
  product_push: "Empuje de producto",
}

export function WeeklyPlanPanel({ onAdd }: { onAdd: (s: MarketingSuggestion) => void }) {
  const plan = useMemo(() => generateWeeklyPlan(), [])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
            <CalendarRange className="h-4 w-4" />
          </span>
          <div>
            <CardTitle className="text-lg">Plan semanal de Alfred</CardTitle>
            <p className="text-xs text-muted-foreground">
              Semana del {formatDayMonth(plan.week_start)} al {formatDayMonth(plan.week_end)}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p className="text-sm text-pretty">{plan.headline}</p>
        </div>

        <div className="flex flex-col gap-2">
          {plan.suggestions.map((s) => {
            const Icon = KIND_ICONS[s.kind]
            return (
              <div
                key={s.id}
                className="flex items-start gap-3 rounded-lg border border-border bg-card p-3"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-medium">{s.title}</span>
                    <Badge variant="secondary" className="text-[10px]">
                      {KIND_LABELS[s.kind]}
                    </Badge>
                    <Badge variant="outline" className={cn("text-[10px]", CONTENT_PRIORITY_STYLES[s.priority])}>
                      {CONTENT_PRIORITY_LABELS[s.priority]}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground text-pretty">{s.rationale}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {CONTENT_TYPE_LABELS[s.content_type]} · {CONTENT_OBJECTIVE_LABELS[s.objective]}
                    {s.suggested_date ? ` · ${formatDayMonth(s.suggested_date)}` : ""}
                  </p>
                </div>
                <Button size="sm" variant="ghost" className="h-7 shrink-0 gap-1 px-2" onClick={() => onAdd(s)}>
                  <Plus className="h-3.5 w-3.5" />
                  <span className="text-xs">Agregar</span>
                </Button>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
