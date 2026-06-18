import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ListChecks, ShieldAlert, Megaphone, Lightbulb, CheckCircle2 } from "lucide-react"
import type { ExecutiveBriefing, BriefingItem, AlfredRecommendation } from "@/lib/types/executive-briefing"
import { SEVERITY_STYLES } from "./briefing-visuals"

// ============================================
// ALFRED RECOMMENDATIONS
// Top priorities, operational risks, marketing opportunities and
// recommended actions — the decision layer of the briefing.
// ============================================

function ItemList({ items, empty }: { items: BriefingItem[]; empty: string }) {
  if (items.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-background/40 p-3 text-xs text-muted-foreground">
        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        {empty}
      </div>
    )
  }
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => {
        const sev = SEVERITY_STYLES[item.severity]
        return (
          <li key={item.id} className="flex items-start gap-3 rounded-lg border border-border bg-background/60 p-3">
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${sev.dot}`} aria-hidden />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium leading-snug text-foreground text-pretty">{item.title}</p>
                {item.meta && (
                  <span className="shrink-0 text-[10px] font-semibold tabular-nums text-muted-foreground">{item.meta}</span>
                )}
              </div>
              {item.detail && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground text-pretty">{item.detail}</p>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function BriefingRecommendations({ briefing }: { briefing: ExecutiveBriefing }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="border-border bg-card break-inside-avoid">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10">
              <ListChecks className="h-4 w-4 text-primary" />
            </span>
            Top 5 prioridades
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <ItemList items={briefing.top_priorities} empty="Sin prioridades pendientes." />
        </CardContent>
      </Card>

      <Card className="border-border bg-card break-inside-avoid">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-destructive/10">
              <ShieldAlert className="h-4 w-4 text-destructive" />
            </span>
            Riesgos operativos
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <ItemList items={briefing.operational_risks} empty="Sin riesgos operativos detectados." />
        </CardContent>
      </Card>

      <Card className="border-border bg-card break-inside-avoid">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500/10">
              <Megaphone className="h-4 w-4 text-emerald-600 dark:text-emerald-500" />
            </span>
            Oportunidades de marketing
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <ItemList items={briefing.marketing_opportunities} empty="Sin oportunidades destacadas." />
        </CardContent>
      </Card>

      <Card className="border-border bg-card break-inside-avoid">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10">
              <Lightbulb className="h-4 w-4 text-primary" />
            </span>
            Acciones recomendadas
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {briefing.recommended_actions.length === 0 ? (
            <div className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-background/40 p-3 text-xs text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Sin acciones adicionales.
            </div>
          ) : (
            <ol className="flex flex-col gap-2.5">
              {briefing.recommended_actions.map((rec: AlfredRecommendation, i) => (
                <li key={i} className="flex items-start gap-3 rounded-lg border border-border bg-background/60 p-3">
                  <Badge variant="secondary" className="mt-0.5 h-5 w-5 shrink-0 justify-center rounded-full p-0 text-[10px] tabular-nums">
                    {i + 1}
                  </Badge>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug text-foreground text-pretty">{rec.text}</p>
                    {rec.rationale && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground text-pretty">{rec.rationale}</p>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
