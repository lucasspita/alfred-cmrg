"use client"

import { useCommandCenter } from "@/lib/command-center-store"
import { ACTION_LABELS, INTENT_LABELS } from "@/lib/types/command-center"
import { INTENT_ICONS, INTENT_TONE } from "./command-visuals"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { History, Trash2 } from "lucide-react"

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "recién"
  if (mins < 60) return `hace ${mins} min`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `hace ${hrs} h`
  const days = Math.floor(hrs / 24)
  return `hace ${days} día(s)`
}

export function CommandHistory() {
  const { history, clearHistory } = useCommandCenter()

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4 text-muted-foreground" />
            Historial de comandos
          </CardTitle>
          {history.length > 0 && (
            <Button
              size="sm"
              variant="ghost"
              className="h-8 gap-1 text-muted-foreground"
              onClick={clearHistory}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Limpiar
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Todavía no hay comandos. Escribile algo a Alfred arriba.
          </p>
        ) : (
          <ul className="space-y-3">
            {history.slice(0, 30).map((h) => {
              const Icon = INTENT_ICONS[h.intent]
              return (
                <li key={h.id} className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${INTENT_TONE[h.intent]}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-foreground text-pretty">
                      <span className="text-muted-foreground">&ldquo;</span>
                      {h.raw}
                      <span className="text-muted-foreground">&rdquo;</span>
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary" className="text-[10px]">
                        {INTENT_LABELS[h.intent]}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{ACTION_LABELS[h.action]}</span>
                      <span className="text-xs text-muted-foreground">· {timeAgo(h.created_at)}</span>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
