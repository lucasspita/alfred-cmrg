"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreVertical, Trash2, Sparkles, Plus, CalendarRange } from "lucide-react"
import {
  type Campaign,
  type CampaignStatus,
  CAMPAIGN_CATEGORY_LABELS,
  CAMPAIGN_STATUS_LABELS,
  CAMPAIGN_STATUS_STYLES,
  CONTENT_OBJECTIVE_LABELS,
} from "@/lib/types/marketing-planner"
import { CAMPAIGN_TEMPLATES, formatDayMonth, type CampaignTemplate } from "@/lib/alfred-marketing-intelligence"
import { useMarketingPlanner } from "@/lib/marketing-planner-store"
import { cn } from "@/lib/utils"

const CAMPAIGN_STATUSES: CampaignStatus[] = ["planned", "active", "completed", "archived"]

export function CampaignPlanner() {
  const { campaigns, setCampaignStatus, deleteCampaign, instantiateFromTemplate } = useMarketingPlanner()
  const [showTemplates, setShowTemplates] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Campañas</h2>
          <Button size="sm" variant={showTemplates ? "secondary" : "default"} onClick={() => setShowTemplates((s) => !s)}>
            <Sparkles className="mr-1.5 h-4 w-4" />
            {showTemplates ? "Ocultar plantillas" : "Plantillas de campaña"}
          </Button>
        </div>

        {showTemplates && (
          <div className="grid gap-3 rounded-lg border border-border bg-muted/30 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAMPAIGN_TEMPLATES.map((tpl) => (
              <TemplateCard
                key={tpl.id}
                tpl={tpl}
                onUse={() => {
                  instantiateFromTemplate(tpl)
                  setShowTemplates(false)
                }}
              />
            ))}
          </div>
        )}
      </div>

      {campaigns.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
          No hay campañas todavía. Usá una plantilla para empezar.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c) => (
            <CampaignCard
              key={c.id}
              campaign={c}
              onStatus={(s) => setCampaignStatus(c.id, s)}
              onDelete={() => deleteCampaign(c.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function TemplateCard({ tpl, onUse }: { tpl: CampaignTemplate; onUse: () => void }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold leading-tight text-pretty">{tpl.name}</h3>
        <Badge variant="secondary" className="shrink-0 text-[10px]">
          {CAMPAIGN_CATEGORY_LABELS[tpl.category]}
        </Badge>
      </div>
      <p className="line-clamp-3 text-xs text-muted-foreground">{tpl.description}</p>
      <p className="text-[11px] text-muted-foreground">
        <span className="font-medium">Cuándo:</span> {tpl.trigger}
      </p>
      <Button size="sm" variant="outline" className="mt-1 w-full gap-1" onClick={onUse}>
        <Plus className="h-3.5 w-3.5" />
        Crear campaña
      </Button>
    </div>
  )
}

function CampaignCard({
  campaign,
  onStatus,
  onDelete,
}: {
  campaign: Campaign
  onStatus: (s: CampaignStatus) => void
  onDelete: () => void
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold leading-tight text-pretty">{campaign.name}</h3>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">Acciones</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {CAMPAIGN_STATUSES.map((s) => (
              <DropdownMenuItem key={s} disabled={s === campaign.status} onClick={() => onStatus(s)}>
                Marcar: {CAMPAIGN_STATUS_LABELS[s]}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={onDelete}>
              <Trash2 className="mr-2 h-4 w-4" /> Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <p className="line-clamp-2 text-xs text-muted-foreground">{campaign.description}</p>

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="outline" className={cn("text-[11px]", CAMPAIGN_STATUS_STYLES[campaign.status])}>
          {CAMPAIGN_STATUS_LABELS[campaign.status]}
        </Badge>
        <Badge variant="secondary" className="text-[11px]">
          {CAMPAIGN_CATEGORY_LABELS[campaign.category]}
        </Badge>
      </div>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <CalendarRange className="h-3.5 w-3.5" />
          {formatDayMonth(campaign.start_date)} → {formatDayMonth(campaign.end_date)}
        </span>
      </div>
      <p className="text-[11px] text-muted-foreground">
        <span className="font-medium">Objetivo:</span> {CONTENT_OBJECTIVE_LABELS[campaign.objective]} ·{" "}
        <span className="font-medium">Público:</span> {campaign.audience}
      </p>
    </div>
  )
}
