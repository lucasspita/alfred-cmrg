"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  type MarketingEvent,
  type ContentIdea,
  type Campaign,
  MARKETING_EVENT_LABELS,
  MARKETING_EVENT_STYLES,
  CAMPAIGN_CATEGORY_LABELS,
  CAMPAIGN_STATUS_STYLES,
} from "@/lib/types/marketing-planner"
import { marketingEventsInRange, formatDayMonth } from "@/lib/alfred-marketing-intelligence"
import { EVENT_TYPE_ICONS, CONTENT_TYPE_ICONS } from "./marketing-visuals"
import { cn } from "@/lib/utils"

type View = "month" | "week" | "timeline"

function toISO(d: Date): string {
  return d.toISOString().slice(0, 10)
}
function parseISO(iso: string): Date {
  return new Date(iso + "T00:00:00")
}
function addDays(d: Date, n: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}
function mondayOf(d: Date): Date {
  const x = new Date(d)
  const dow = x.getDay()
  x.setDate(x.getDate() + (dow === 0 ? -6 : 1 - dow))
  return x
}

const WEEKDAY_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]
const MONTHS_ES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
]

export function MarketingCalendar({
  content,
  campaigns,
}: {
  content: ContentIdea[]
  campaigns: Campaign[]
}) {
  const [view, setView] = useState<View>("month")
  const [cursor, setCursor] = useState<Date>(() => new Date())

  const contentByDate = useMemo(() => {
    const map = new Map<string, ContentIdea[]>()
    for (const c of content) {
      if (!c.suggested_date) continue
      const arr = map.get(c.suggested_date) ?? []
      arr.push(c)
      map.set(c.suggested_date, arr)
    }
    return map
  }, [content])

  const shift = (dir: number) => {
    setCursor((c) => {
      if (view === "month") return new Date(c.getFullYear(), c.getMonth() + dir, 1)
      if (view === "week") return addDays(c, dir * 7)
      return new Date(c.getFullYear(), c.getMonth() + dir, 1)
    })
  }

  const headerLabel =
    view === "week"
      ? `Semana del ${formatDayMonth(toISO(mondayOf(cursor)))}`
      : `${MONTHS_ES[cursor.getMonth()].charAt(0).toUpperCase() + MONTHS_ES[cursor.getMonth()].slice(1)} ${cursor.getFullYear()}`

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle className="text-lg">Calendario de Marketing</CardTitle>
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            type="single"
            value={view}
            onValueChange={(v) => v && setView(v as View)}
            variant="outline"
            size="sm"
          >
            <ToggleGroupItem value="month">Mensual</ToggleGroupItem>
            <ToggleGroupItem value="week">Semanal</ToggleGroupItem>
            <ToggleGroupItem value="timeline">Campañas</ToggleGroupItem>
          </ToggleGroup>
          {view !== "timeline" && (
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => shift(-1)}>
                <ChevronLeft className="h-4 w-4" />
                <span className="sr-only">Anterior</span>
              </Button>
              <span className="min-w-32 text-center text-sm font-medium">{headerLabel}</span>
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => shift(1)}>
                <ChevronRight className="h-4 w-4" />
                <span className="sr-only">Siguiente</span>
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {view === "month" && <MonthView cursor={cursor} contentByDate={contentByDate} />}
        {view === "week" && <WeekView cursor={cursor} contentByDate={contentByDate} />}
        {view === "timeline" && <TimelineView campaigns={campaigns} />}
      </CardContent>
    </Card>
  )
}

function EventChip({ ev }: { ev: MarketingEvent }) {
  const Icon = EVENT_TYPE_ICONS[ev.type]
  return (
    <span
      className={cn(
        "flex items-center gap-1 truncate rounded px-1.5 py-0.5 text-[10px] font-medium",
        MARKETING_EVENT_STYLES[ev.type],
      )}
      title={`${ev.title} — ${ev.note}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span className="truncate">{ev.title}</span>
    </span>
  )
}

function ContentChip({ idea }: { idea: ContentIdea }) {
  const Icon = CONTENT_TYPE_ICONS[idea.content_type]
  return (
    <span
      className="flex items-center gap-1 truncate rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary"
      title={idea.title}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span className="truncate">{idea.title}</span>
    </span>
  )
}

function MonthView({ cursor, contentByDate }: { cursor: Date; contentByDate: Map<string, ContentIdea[]> }) {
  const monthStart = startOfMonth(cursor)
  const gridStart = mondayOf(monthStart)
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i))
  const rangeStart = toISO(days[0])
  const rangeEnd = toISO(days[days.length - 1])
  const events = useMemo(() => {
    const map = new Map<string, MarketingEvent[]>()
    for (const ev of marketingEventsInRange(rangeStart, rangeEnd)) {
      // Spread multi-day events across covered days within range.
      const start = ev.date < rangeStart ? rangeStart : ev.date
      const end = ev.end_date && ev.end_date > rangeEnd ? rangeEnd : ev.end_date ?? ev.date
      let d = start
      while (d <= end) {
        const arr = map.get(d) ?? []
        arr.push(ev)
        map.set(d, arr)
        d = toISO(addDays(parseISO(d), 1))
      }
    }
    return map
  }, [rangeStart, rangeEnd])

  const todayISO = toISO(new Date())

  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[640px] grid-cols-7 gap-px rounded-lg bg-border">
        {WEEKDAY_LABELS.map((w) => (
          <div key={w} className="bg-muted py-2 text-center text-xs font-semibold text-muted-foreground">
            {w}
          </div>
        ))}
        {days.map((day) => {
          const iso = toISO(day)
          const inMonth = day.getMonth() === cursor.getMonth()
          const dayEvents = events.get(iso) ?? []
          const dayContent = contentByDate.get(iso) ?? []
          return (
            <div
              key={iso}
              className={cn(
                "min-h-24 bg-card p-1.5",
                !inMonth && "bg-muted/40 text-muted-foreground",
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full text-xs",
                    iso === todayISO && "bg-primary font-semibold text-primary-foreground",
                  )}
                >
                  {day.getDate()}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                {dayEvents.slice(0, 2).map((ev, i) => (
                  <EventChip key={`${ev.title}-${i}`} ev={ev} />
                ))}
                {dayContent.slice(0, 2).map((c) => (
                  <ContentChip key={c.id} idea={c} />
                ))}
                {dayEvents.length + dayContent.length > 4 && (
                  <span className="text-[10px] text-muted-foreground">
                    +{dayEvents.length + dayContent.length - 4} más
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function WeekView({ cursor, contentByDate }: { cursor: Date; contentByDate: Map<string, ContentIdea[]> }) {
  const start = mondayOf(cursor)
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const rangeStart = toISO(days[0])
  const rangeEnd = toISO(days[6])
  const events = useMemo(() => {
    const map = new Map<string, MarketingEvent[]>()
    for (const ev of marketingEventsInRange(rangeStart, rangeEnd)) {
      const s = ev.date < rangeStart ? rangeStart : ev.date
      const e = ev.end_date && ev.end_date > rangeEnd ? rangeEnd : ev.end_date ?? ev.date
      let d = s
      while (d <= e) {
        const arr = map.get(d) ?? []
        arr.push(ev)
        map.set(d, arr)
        d = toISO(addDays(parseISO(d), 1))
      }
    }
    return map
  }, [rangeStart, rangeEnd])
  const todayISO = toISO(new Date())

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
      {days.map((day, i) => {
        const iso = toISO(day)
        const dayEvents = events.get(iso) ?? []
        const dayContent = contentByDate.get(iso) ?? []
        return (
          <div key={iso} className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{WEEKDAY_LABELS[i]}</span>
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full text-sm",
                  iso === todayISO && "bg-primary font-semibold text-primary-foreground",
                )}
              >
                {day.getDate()}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              {dayEvents.map((ev, idx) => (
                <EventChip key={`${ev.title}-${idx}`} ev={ev} />
              ))}
              {dayContent.map((c) => (
                <ContentChip key={c.id} idea={c} />
              ))}
              {dayEvents.length === 0 && dayContent.length === 0 && (
                <span className="text-[10px] text-muted-foreground">Sin actividad</span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function TimelineView({ campaigns }: { campaigns: Campaign[] }) {
  const sorted = useMemo(
    () => [...campaigns].sort((a, b) => a.start_date.localeCompare(b.start_date)),
    [campaigns],
  )
  if (sorted.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No hay campañas para mostrar en la línea de tiempo.</p>
  }

  const min = sorted.reduce((m, c) => (c.start_date < m ? c.start_date : m), sorted[0].start_date)
  const max = sorted.reduce((m, c) => (c.end_date > m ? c.end_date : m), sorted[0].end_date)
  const minT = parseISO(min).getTime()
  const maxT = parseISO(max).getTime()
  const span = Math.max(1, maxT - minT)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{formatDayMonth(min)}</span>
        <span>{formatDayMonth(max)}</span>
      </div>
      {sorted.map((c) => {
        const s = parseISO(c.start_date).getTime()
        const e = parseISO(c.end_date).getTime()
        const left = ((s - minT) / span) * 100
        const width = Math.max(4, ((e - s) / span) * 100)
        return (
          <div key={c.id} className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{c.name}</span>
              <Badge variant="outline" className={cn("text-[11px]", CAMPAIGN_STATUS_STYLES[c.status])}>
                {CAMPAIGN_CATEGORY_LABELS[c.category]}
              </Badge>
            </div>
            <div className="relative h-7 w-full rounded-md bg-muted">
              <div
                className="absolute top-0 flex h-full items-center justify-center rounded-md bg-primary px-2 text-[10px] font-medium text-primary-foreground"
                style={{ left: `${left}%`, width: `${width}%` }}
                title={`${formatDayMonth(c.start_date)} → ${formatDayMonth(c.end_date)}`}
              >
                <span className="truncate">
                  {formatDayMonth(c.start_date)} → {formatDayMonth(c.end_date)}
                </span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
