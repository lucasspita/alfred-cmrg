"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreVertical, Pencil, Trash2, Calendar, ImageIcon, Send } from "lucide-react"
import {
  type ContentIdea,
  CONTENT_TYPE_LABELS,
  CONTENT_OBJECTIVE_LABELS,
  CONTENT_STATUS_LABELS,
  CONTENT_STATUS_STYLES,
  CONTENT_PRIORITY_LABELS,
  CONTENT_PRIORITY_STYLES,
  CAMPAIGN_CATEGORY_LABELS,
  CONTENT_STATUSES,
} from "@/lib/types/marketing-planner"
import { CONTENT_TYPE_ICONS } from "./marketing-visuals"
import { cn } from "@/lib/utils"

function formatDate(iso: string | null): string {
  if (!iso) return "Sin fecha"
  const d = new Date(iso + "T00:00:00")
  return d.toLocaleDateString("es-AR", { day: "numeric", month: "short" })
}

export function ContentCard({
  idea,
  assetCount,
  onEdit,
  onDelete,
  onStatusChange,
  onPushToTasks,
}: {
  idea: ContentIdea
  assetCount: number
  onEdit: (idea: ContentIdea) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: ContentIdea["status"]) => void
  onPushToTasks: (idea: ContentIdea) => void
}) {
  const Icon = CONTENT_TYPE_ICONS[idea.content_type]
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h3 className="text-pretty text-sm font-semibold leading-tight">{idea.title}</h3>
            <p className="text-xs text-muted-foreground">
              {CONTENT_TYPE_LABELS[idea.content_type]} · {CONTENT_OBJECTIVE_LABELS[idea.objective]}
            </p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">Acciones</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(idea)}>
              <Pencil className="mr-2 h-4 w-4" /> Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onPushToTasks(idea)}>
              <Send className="mr-2 h-4 w-4" /> Enviar al Task Center
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {CONTENT_STATUSES.map((s) => (
              <DropdownMenuItem key={s} disabled={s === idea.status} onClick={() => onStatusChange(idea.id, s)}>
                Marcar: {CONTENT_STATUS_LABELS[s]}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => onDelete(idea.id)}>
              <Trash2 className="mr-2 h-4 w-4" /> Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {idea.caption_draft && (
        <p className="line-clamp-2 text-xs text-muted-foreground">{idea.caption_draft}</p>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="outline" className={cn("text-[11px]", CONTENT_STATUS_STYLES[idea.status])}>
          {CONTENT_STATUS_LABELS[idea.status]}
        </Badge>
        <Badge variant="outline" className={cn("text-[11px]", CONTENT_PRIORITY_STYLES[idea.priority])}>
          {CONTENT_PRIORITY_LABELS[idea.priority]}
        </Badge>
        <Badge variant="secondary" className="text-[11px]">
          {CAMPAIGN_CATEGORY_LABELS[idea.category]}
        </Badge>
      </div>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" />
          {formatDate(idea.suggested_date)}
        </span>
        {assetCount > 0 && (
          <span className="flex items-center gap-1">
            <ImageIcon className="h-3.5 w-3.5" />
            {assetCount} asset(s)
          </span>
        )}
      </div>
    </div>
  )
}
