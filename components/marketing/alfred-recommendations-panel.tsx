"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sparkles, Plus } from "lucide-react"
import {
  type ContentIdea,
  type MarketingSuggestion,
  CONTENT_TYPE_LABELS,
  CONTENT_PRIORITY_STYLES,
  CONTENT_PRIORITY_LABELS,
} from "@/lib/types/marketing-planner"
import { buildMarketingSuggestions, formatDayMonth } from "@/lib/alfred-marketing-intelligence"
import { buildSalesMarketingSuggestions } from "@/lib/sales-marketing-bridge"
import { useSalesReports } from "@/lib/sales-report-store"
import { KIND_ICONS } from "./marketing-visuals"
import { cn } from "@/lib/utils"

export function AlfredRecommendationsPanel({
  content,
  onAdd,
}: {
  content: ContentIdea[]
  onAdd: (s: MarketingSuggestion) => void
}) {
  const { latestExtractedData } = useSalesReports()
  const suggestions = useMemo(() => {
    // Sales-derived recommendations take priority, followed by the calendar /
    // event-based suggestions, de-duplicated by title.
    const salesBased = buildSalesMarketingSuggestions(latestExtractedData)
    const eventBased = buildMarketingSuggestions(content)
    const seen = new Set<string>()
    return [...salesBased, ...eventBased].filter((s) => {
      const key = s.title.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [content, latestExtractedData])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <CardTitle className="text-lg">Alfred recomienda</CardTitle>
            <p className="text-xs text-muted-foreground">
              {suggestions.length} oportunidad(es)
              {latestExtractedData ? " · basadas en tus ventas" : " · según el calendario"}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {suggestions.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Ya tenés planificado todo lo que Alfred sugiere. ¡Excelente!
          </p>
        ) : (
          <ScrollArea className="h-[360px] pr-3">
            <div className="flex flex-col gap-2">
              {suggestions.map((s) => {
                const Icon = KIND_ICONS[s.kind]
                return (
                  <div key={s.id} className="flex items-start gap-2 rounded-lg border border-border bg-card p-2.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded bg-muted text-muted-foreground">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-tight text-pretty">{s.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{s.rationale}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        <Badge variant="secondary" className="text-[10px]">
                          {CONTENT_TYPE_LABELS[s.content_type]}
                        </Badge>
                        <Badge variant="outline" className={cn("text-[10px]", CONTENT_PRIORITY_STYLES[s.priority])}>
                          {CONTENT_PRIORITY_LABELS[s.priority]}
                        </Badge>
                        {s.suggested_date && (
                          <span className="text-[10px] text-muted-foreground">{formatDayMonth(s.suggested_date)}</span>
                        )}
                      </div>
                    </div>
                    <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => onAdd(s)}>
                      <Plus className="h-4 w-4" />
                      <span className="sr-only">Agregar a ideas</span>
                    </Button>
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
