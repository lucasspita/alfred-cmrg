import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2 } from "lucide-react"
import type { BriefingSection } from "@/lib/types/executive-briefing"
import { BRIEFING_ICONS, SEVERITY_STYLES } from "./briefing-visuals"

// ============================================
// BRIEFING SECTION CARD
// Renders one section of a briefing (e.g. "Tareas que vencen hoy").
// ============================================

export function BriefingSectionCard({ section }: { section: BriefingSection }) {
  const Icon = BRIEFING_ICONS[section.icon]
  const hasItems = section.items.length > 0

  return (
    <Card className="border-border bg-card break-inside-avoid">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10">
              <Icon className="h-4 w-4 text-primary" />
            </span>
            {section.title}
          </CardTitle>
          {hasItems && (
            <Badge variant="secondary" className="tabular-nums">
              {section.items.length}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {hasItems ? (
          <ul className="flex flex-col gap-2.5">
            {section.items.map((item) => {
              const sev = SEVERITY_STYLES[item.severity]
              return (
                <li key={item.id} className="flex items-start gap-3 rounded-lg border border-border bg-background/60 p-3">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${sev.dot}`} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium leading-snug text-foreground text-pretty">{item.title}</p>
                      {item.time && (
                        <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">{item.time}</span>
                      )}
                    </div>
                    {item.detail && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground text-pretty">{item.detail}</p>}
                    {item.meta && (
                      <Badge variant="outline" className={`mt-1.5 text-[10px] font-medium ${sev.badge}`}>
                        {item.meta}
                      </Badge>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-background/40 p-3 text-xs text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            {section.empty}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
