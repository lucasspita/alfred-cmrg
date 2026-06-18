"use client"

import { useMemo, useState } from "react"
import { useCommandCenter } from "@/lib/command-center-store"
import { COMMAND_EXAMPLES } from "@/lib/alfred-command-agenda"
import {
  INTENT_LABELS,
  type CommandIntent,
  type ParsedCommand,
} from "@/lib/types/command-center"
import { INTENT_ICONS, INTENT_TONE, ConfidenceDot } from "./command-visuals"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Sparkles, CornerDownLeft, Lightbulb } from "lucide-react"
import { toast } from "@/hooks/use-toast"

const ALL_INTENTS: CommandIntent[] = [
  "task",
  "complete_task",
  "assign_task",
  "reminder",
  "event",
  "note",
  "marketing_idea",
  "supplier_followup",
  "staff_issue",
  "weekly_exception",
]

export function CommandInput() {
  const { preview, runParsed } = useCommandCenter()
  const [text, setText] = useState("")
  const [override, setOverride] = useState<CommandIntent | "auto">("auto")

  const parsed: ParsedCommand | null = useMemo(() => {
    if (text.trim().length < 3) return null
    return preview(text)
  }, [text, preview])

  const effectiveParsed: ParsedCommand | null = useMemo(() => {
    if (!parsed) return null
    if (override === "auto") return parsed
    return { ...parsed, intent: override, confidence: 1 }
  }, [parsed, override])

  function submit() {
    if (!effectiveParsed || effectiveParsed.title.trim().length === 0) return
    const { entry } = runParsed(effectiveParsed)
    toast({ title: "Alfred procesó tu comando", description: entry.result_summary })
    setText("")
    setOverride("auto")
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault()
      submit()
    }
  }

  const Icon = effectiveParsed ? INTENT_ICONS[effectiveParsed.intent] : Sparkles

  return (
    <Card className="p-4 md:p-6">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Sparkles className="h-4 w-4 text-primary" />
        Escribile a Alfred
      </div>
      <p className="mt-1 text-sm text-muted-foreground text-pretty">
        Escribí en lenguaje natural. Alfred interpreta y crea tareas, recordatorios, eventos, notas, ideas de
        marketing, seguimientos o novedades del equipo.
      </p>

      <div className="mt-4">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          rows={3}
          placeholder="Ej: Recordame llamar a Coca-Cola mañana a las 10"
          aria-label="Comando para Alfred"
          className="resize-none text-base"
        />
      </div>

      {/* Live interpretation */}
      {effectiveParsed && (
        <div className="mt-4 rounded-lg border border-border bg-muted/40 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${INTENT_TONE[effectiveParsed.intent]}`}
            >
              <Icon className="h-3.5 w-3.5" />
              {INTENT_LABELS[effectiveParsed.intent]}
            </span>
            {override === "auto" && <ConfidenceDot confidence={effectiveParsed.confidence} />}
            {effectiveParsed.date && (
              <Badge variant="secondary" className="text-[11px]">
                {effectiveParsed.date}
                {effectiveParsed.time ? ` · ${effectiveParsed.time}` : ""}
              </Badge>
            )}
            {effectiveParsed.recurrence !== "once" && (
              <Badge variant="outline" className="text-[11px] capitalize">
                {effectiveParsed.recurrence === "custom"
                  ? `cada ${effectiveParsed.interval_days} días`
                  : effectiveParsed.recurrence}
              </Badge>
            )}
            {effectiveParsed.subject && (
              <Badge variant="outline" className="text-[11px]">
                {effectiveParsed.subject}
              </Badge>
            )}
          </div>
          <p className="mt-2 text-sm text-foreground">
            <span className="font-medium">{effectiveParsed.title || "—"}</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground italic">{effectiveParsed.rationale}</p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">¿Mal interpretado?</span>
              <Select value={override} onValueChange={(v) => setOverride(v as CommandIntent | "auto")}>
                <SelectTrigger className="h-8 w-[190px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Automático (Alfred)</SelectItem>
                  {ALL_INTENTS.map((i) => (
                    <SelectItem key={i} value={i}>
                      {INTENT_LABELS[i]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={submit} disabled={!effectiveParsed.title.trim()}>
              Procesar
              <kbd className="ml-2 hidden items-center gap-1 rounded bg-primary-foreground/20 px-1.5 text-[10px] sm:inline-flex">
                <CornerDownLeft className="h-3 w-3" />
              </kbd>
            </Button>
          </div>
        </div>
      )}

      {/* Examples */}
      {!text && (
        <div className="mt-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Lightbulb className="h-3.5 w-3.5" />
            Ejemplos
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {COMMAND_EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setText(ex)}
                className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}
