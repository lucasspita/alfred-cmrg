"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useCommandCenter } from "@/lib/command-center-store"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import { buildDailyAgenda } from "@/lib/alfred-command-agenda"
import { INTENT_LABELS } from "@/lib/types/command-center"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Terminal, Send, ArrowRight } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export function CommandCenterWidget() {
  const { runCommand, preview, reminders, events } = useCommandCenter()
  const { tasks } = useExecutiveTasks()
  const [text, setText] = useState("")
  const today = new Date().toISOString().slice(0, 10)

  const agendaCount = useMemo(
    () => buildDailyAgenda(today, { tasks, reminders, events }).length,
    [today, tasks, reminders, events],
  )

  const previewIntent = text.trim().length >= 3 ? preview(text).intent : null

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (text.trim().length < 3) return
    const { entry } = runCommand(text)
    toast({ title: "Alfred procesó tu comando", description: entry.result_summary })
    setText("")
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Terminal className="h-4 w-4 text-primary" />
            Centro de Comando
          </CardTitle>
          <Link
            href="/command-center"
            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Abrir
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <form onSubmit={submit} className="flex items-center gap-2">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Decile algo a Alfred…"
            aria-label="Comando rápido para Alfred"
          />
          <Button type="submit" size="icon" aria-label="Enviar comando" disabled={text.trim().length < 3}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
        {previewIntent && (
          <p className="text-xs text-muted-foreground">
            Alfred lo creará como{" "}
            <Badge variant="secondary" className="text-[10px]">
              {INTENT_LABELS[previewIntent]}
            </Badge>
          </p>
        )}
        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2">
          <span className="text-sm text-muted-foreground">Agenda de hoy</span>
          <span className="text-sm font-semibold text-foreground">{agendaCount} ítem(s)</span>
        </div>
      </CardContent>
    </Card>
  )
}
