"use client"

import { useCommandCenter } from "@/lib/command-center-store"
import {
  FOLLOWUP_KIND_LABELS,
  type FollowUpStatus,
} from "@/lib/types/command-center"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { StickyNote, Truck, Users, Wrench, X } from "lucide-react"

const FOLLOWUP_ICON = {
  supplier: Truck,
  staff: Users,
  operational: Wrench,
} as const

const STATUS_LABEL: Record<FollowUpStatus, string> = {
  open: "Abierto",
  in_progress: "En curso",
  resolved: "Resuelto",
}

export function NotesFollowUps() {
  const { notes, followUps, deleteNote, setFollowUpStatus } = useCommandCenter()

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Follow-ups */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Seguimientos</CardTitle>
        </CardHeader>
        <CardContent>
          {followUps.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Sin seguimientos abiertos.
            </p>
          ) : (
            <ul className="space-y-2">
              {followUps.map((f) => {
                const Icon = FOLLOWUP_ICON[f.kind]
                return (
                  <li key={f.id} className="flex items-start gap-3 rounded-lg border border-border p-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground text-pretty">{f.title}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge variant="secondary" className="text-[10px]">
                          {FOLLOWUP_KIND_LABELS[f.kind]}
                        </Badge>
                        {f.due_date && (
                          <span className="text-xs text-muted-foreground">{f.due_date}</span>
                        )}
                      </div>
                    </div>
                    <Select
                      value={f.status}
                      onValueChange={(v) => setFollowUpStatus(f.id, v as FollowUpStatus)}
                    >
                      <SelectTrigger className="h-7 w-[110px] shrink-0 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(["open", "in_progress", "resolved"] as FollowUpStatus[]).map((s) => (
                          <SelectItem key={s} value={s}>
                            {STATUS_LABEL[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <StickyNote className="h-4 w-4 text-muted-foreground" />
            Notas
          </CardTitle>
        </CardHeader>
        <CardContent>
          {notes.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Sin notas guardadas.</p>
          ) : (
            <ul className="space-y-2">
              {notes.map((n) => (
                <li key={n.id} className="flex items-start gap-2 rounded-lg border border-border p-3">
                  <p className="min-w-0 flex-1 text-sm text-foreground text-pretty">{n.text}</p>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 shrink-0 text-muted-foreground"
                    aria-label="Eliminar nota"
                    onClick={() => deleteNote(n.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
