"use client"

import { useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Printer, Sun, CalendarRange, CalendarDays } from "lucide-react"
import { AlfredAvatar } from "@/components/alfred"
import { useAllBriefings } from "@/lib/use-executive-briefing"
import type { BriefingPeriod } from "@/lib/types/executive-briefing"
import { BriefingView } from "./briefing-view"
import { PrintableReport } from "./printable-report"

// ============================================
// EXECUTIVE BRIEFING HUB
// The central hub of Alfred: daily / weekly / monthly executive
// briefings with recommendations + a printable executive report.
// ============================================

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

const TABS: { value: BriefingPeriod; label: string; icon: typeof Sun }[] = [
  { value: "daily", label: "Diario", icon: Sun },
  { value: "weekly", label: "Semanal", icon: CalendarRange },
  { value: "monthly", label: "Mensual", icon: CalendarDays },
]

export function ExecutiveBriefingHub() {
  const [anchor, setAnchor] = useState<string>(() => todayISO())
  const [period, setPeriod] = useState<BriefingPeriod>("weekly")
  const briefings = useAllBriefings(anchor)
  const active = briefings[period]

  const subtitle = useMemo(() => {
    const hour = new Date().getHours()
    const greeting = hour < 12 ? "Buenos días" : hour < 18 ? "Buenas tardes" : "Buenas noches"
    return `${greeting}, Lucas. Aquí está tu informe ejecutivo.`
  }, [])

  return (
    <div className="space-y-6">
      {/* Header (hidden when printing) */}
      <Card className="border-border bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 print:hidden">
        <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <AlfredAvatar size="lg" showStatus status="online" />
            <div>
              <h1 className="text-lg font-semibold text-foreground">Informe Ejecutivo de Alfred</h1>
              <p className="mt-0.5 text-sm text-muted-foreground text-pretty">{subtitle}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="briefing-anchor" className="text-xs text-muted-foreground">
                Fecha de referencia
              </label>
              <Input
                id="briefing-anchor"
                type="date"
                value={anchor}
                onChange={(e) => setAnchor(e.target.value || todayISO())}
                className="w-44 bg-background"
              />
            </div>
            <Button onClick={() => window.print()} className="gap-2">
              <Printer className="h-4 w-4" />
              Imprimir informe
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Interactive briefing (hidden when printing) */}
      <Tabs value={period} onValueChange={(v) => setPeriod(v as BriefingPeriod)} className="print:hidden">
        <TabsList className="grid w-full grid-cols-3 sm:w-auto sm:inline-flex">
          {TABS.map((t) => {
            const Icon = t.icon
            return (
              <TabsTrigger key={t.value} value={t.value} className="gap-2">
                <Icon className="h-4 w-4" />
                {t.label}
              </TabsTrigger>
            )
          })}
        </TabsList>

        {TABS.map((t) => (
          <TabsContent key={t.value} value={t.value} className="mt-6">
            <BriefingView briefing={briefings[t.value]} />
          </TabsContent>
        ))}
      </Tabs>

      {/* Printable report (only visible when printing) */}
      <div className="hidden print:block">
        <PrintableReport briefing={active} />
      </div>
    </div>
  )
}
