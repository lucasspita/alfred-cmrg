"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Newspaper, ArrowRight, ListChecks, ShieldAlert, Megaphone } from "lucide-react"
import { useExecutiveBriefing } from "@/lib/use-executive-briefing"
import { STATUS_STYLES, SEVERITY_STYLES } from "@/components/briefing/briefing-visuals"
import type { BriefingItem } from "@/lib/types/executive-briefing"

// ============================================
// EXECUTIVE BRIEFING CARD (Dashboard)
// Compact weekly summary panel that surfaces Alfred's briefing on the
// dashboard home and links to the full Informe Ejecutivo hub.
// ============================================

function MiniList({ items, icon: Icon, label, accent }: { items: BriefingItem[]; icon: typeof ListChecks; label: string; accent: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-3">
      <div className="mb-2 flex items-center gap-2">
        <Icon className={`h-4 w-4 ${accent}`} />
        <p className="text-xs font-semibold text-foreground">{label}</p>
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground">Sin elementos.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {items.slice(0, 3).map((item) => (
            <li key={item.id} className="flex items-start gap-2">
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${SEVERITY_STYLES[item.severity].dot}`} aria-hidden />
              <span className="text-xs leading-snug text-muted-foreground text-pretty">{item.title}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function ExecutiveBriefingCard() {
  const briefing = useExecutiveBriefing("weekly")
  const status = STATUS_STYLES[briefing.status]

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <Newspaper className="h-4 w-4 text-primary" />
            </span>
            Informe Ejecutivo Semanal
          </CardTitle>
          <Badge variant="outline" className={status.badge}>
            {status.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-muted-foreground">{briefing.period_label}</p>
          <p className="mt-1 text-sm font-medium text-foreground text-pretty">{briefing.headline}</p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <MiniList items={briefing.top_priorities} icon={ListChecks} label="Prioridades" accent="text-primary" />
          <MiniList items={briefing.operational_risks} icon={ShieldAlert} label="Riesgos" accent="text-destructive" />
          <MiniList items={briefing.marketing_opportunities} icon={Megaphone} label="Marketing" accent="text-emerald-600 dark:text-emerald-500" />
        </div>

        <Button asChild variant="secondary" className="w-full gap-2">
          <Link href="/briefing">
            Ver informe completo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}
