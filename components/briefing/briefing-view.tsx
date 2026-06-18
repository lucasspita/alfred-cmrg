import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { ExecutiveBriefing } from "@/lib/types/executive-briefing"
import { BriefingSectionCard } from "./briefing-section-card"
import { BriefingRecommendations } from "./briefing-recommendations"
import { STATUS_STYLES, METRIC_TONE } from "./briefing-visuals"

// ============================================
// BRIEFING VIEW
// Full render of one ExecutiveBriefing: headline + status, metrics,
// Alfred recommendations, and all detail sections.
// ============================================

export function BriefingView({ briefing }: { briefing: ExecutiveBriefing }) {
  const status = STATUS_STYLES[briefing.status]

  return (
    <div className="space-y-6">
      {/* Headline + status */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-foreground">{briefing.period_label}</h2>
            <Badge variant="outline" className={status.badge}>
              {status.label}
            </Badge>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground text-pretty">{briefing.headline}</p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {briefing.metrics.map((m) => (
          <Card key={m.label} className="border-border bg-card">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{m.label}</p>
              <p className={`mt-1 text-2xl font-bold tabular-nums ${METRIC_TONE[m.tone ?? "neutral"]}`}>{m.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Alfred recommendations */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Recomendaciones de Alfred</h3>
        <BriefingRecommendations briefing={briefing} />
      </div>

      {/* Detail sections */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Detalle</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {briefing.sections.map((s) => (
            <BriefingSectionCard key={s.key} section={s} />
          ))}
        </div>
      </div>
    </div>
  )
}
