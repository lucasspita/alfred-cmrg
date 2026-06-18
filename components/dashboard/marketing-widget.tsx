"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Megaphone, ArrowRight, CalendarClock } from "lucide-react"
import { useMarketingPlanner } from "@/lib/marketing-planner-store"
import { marketingEventsInRange, formatDayMonth } from "@/lib/alfred-marketing-intelligence"
import { useMemo } from "react"

export function MarketingWidget() {
  const { performance, content } = useMarketingPlanner()

  const upcoming = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    const in21 = new Date(Date.now() + 21 * 86400_000).toISOString().slice(0, 10)
    return marketingEventsInRange(today, in21).slice(0, 3)
  }, [])

  const nextPublish = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    return content
      .filter((c) => !!c.suggested_date && c.suggested_date >= today && c.status !== "published")
      .sort((a, b) => (a.suggested_date ?? "").localeCompare(b.suggested_date ?? ""))[0]
  }, [content])

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Megaphone className="h-4 w-4 text-primary" />
          Marketing
        </CardTitle>
        <Button asChild variant="ghost" size="sm" className="h-7 gap-1 text-xs">
          <Link href="/marketing">
            Abrir
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-secondary p-2 text-center">
            <p className="text-lg font-semibold text-foreground">{performance.ideas}</p>
            <p className="text-[11px] text-muted-foreground">Ideas</p>
          </div>
          <div className="rounded-lg bg-secondary p-2 text-center">
            <p className="text-lg font-semibold text-foreground">{performance.in_production}</p>
            <p className="text-[11px] text-muted-foreground">En producción</p>
          </div>
          <div className="rounded-lg bg-secondary p-2 text-center">
            <p className="text-lg font-semibold text-foreground">{performance.active_campaigns}</p>
            <p className="text-[11px] text-muted-foreground">Campañas</p>
          </div>
        </div>

        {nextPublish && (
          <div className="rounded-lg border border-border p-3">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Próxima publicación</p>
            <p className="mt-1 text-sm font-medium text-foreground line-clamp-1">{nextPublish.title}</p>
            <p className="text-xs text-muted-foreground">{formatDayMonth(nextPublish.suggested_date!)}</p>
          </div>
        )}

        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <CalendarClock className="h-3.5 w-3.5 text-primary" />
            Fechas próximas
          </p>
          {upcoming.length === 0 ? (
            <p className="text-xs text-muted-foreground">Sin fechas comerciales en las próximas 3 semanas.</p>
          ) : (
            upcoming.map((e) => (
              <div key={`${e.date}-${e.title}`} className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-foreground">{e.title}</span>
                <Badge variant="secondary" className="shrink-0 text-[10px]">
                  {formatDayMonth(e.date)}
                </Badge>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
