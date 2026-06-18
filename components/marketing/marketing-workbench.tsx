"use client"

import { useCallback, useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import { Plus, Search, Megaphone, Rocket, CheckCircle2, Lightbulb } from "lucide-react"
import {
  type ContentIdea,
  type MarketingSuggestion,
  type ContentStatus,
  type CampaignCategory,
  CONTENT_STATUSES,
  CONTENT_STATUS_LABELS,
  CAMPAIGN_CATEGORIES,
  CAMPAIGN_CATEGORY_LABELS,
} from "@/lib/types/marketing-planner"
import { useMarketingPlanner } from "@/lib/marketing-planner-store"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import { contentDraftFromSuggestion } from "@/lib/alfred-marketing-intelligence"
import { MarketingCalendar } from "./marketing-calendar"
import { ContentCard } from "./content-card"
import { ContentFormDialog } from "./content-form-dialog"
import { ContentStatusBoard } from "./content-status-board"
import { CampaignPlanner } from "./campaign-planner"
import { WeeklyPlanPanel } from "./weekly-plan-panel"
import { AlfredRecommendationsPanel } from "./alfred-recommendations-panel"
import { SalesInsightsPanel } from "./sales-insights-panel"
import { RecommendedAssetsPanel } from "./recommended-assets-panel"

export function MarketingWorkbench() {
  const {
    content,
    campaigns,
    addContent,
    updateContent,
    deleteContent,
    setContentStatus,
    performance,
  } = useMarketingPlanner()
  const { addTask } = useExecutiveTasks()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<ContentIdea | null>(null)
  const [initial, setInitial] = useState<Partial<ContentIdea> | undefined>(undefined)
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<ContentStatus | "all">("all")
  const [categoryFilter, setCategoryFilter] = useState<CampaignCategory | "all">("all")

  const openNew = () => {
    setEditing(null)
    setInitial(undefined)
    setDialogOpen(true)
  }
  const openEdit = (idea: ContentIdea) => {
    setEditing(idea)
    setInitial(undefined)
    setDialogOpen(true)
  }

  const addFromSuggestion = useCallback(
    (s: MarketingSuggestion) => {
      const draft = contentDraftFromSuggestion(s)
      addContent(draft)
      toast({ title: "Idea agregada", description: `"${s.title}" se sumó al tablero de ideas.` })
    },
    [addContent],
  )

  const pushToTasks = useCallback(
    (idea: ContentIdea) => {
      addTask({
        title: `Marketing: ${idea.title}`,
        description: idea.caption_draft || idea.visual_notes || "Acción de marketing planificada.",
        category: "Marketing",
        priority: idea.priority === "high" ? "high" : idea.priority === "low" ? "low" : "medium",
        status: "pending",
        assigned_to: "Lucas",
        area: "marketing",
        due_date: idea.suggested_date,
        due_time: null,
        reminder: { enabled: false, date: null, time: null, channels: ["dashboard"] },
        recurrence: "none",
        notes: `Generado desde el Marketing Planner. Producto: ${idea.related_product || "—"}.`,
      })
      updateContent(idea.id, { status: idea.status === "idea" ? "planned" : idea.status })
      toast({ title: "Enviado al Task Center", description: `"${idea.title}" ahora es una tarea de marketing.` })
    },
    [addTask, updateContent],
  )

  const assetCount = useCallback((idea: ContentIdea) => idea.recommended_asset_ids.length, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return content.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false
      if (categoryFilter !== "all" && c.category !== categoryFilter) return false
      if (q) {
        const hay = `${c.title} ${c.caption_draft} ${c.related_product} ${c.target_audience}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [content, query, statusFilter, categoryFilter])

  const metrics = [
    { label: "Ideas", value: performance.ideas, icon: Lightbulb },
    { label: "Planificado", value: performance.planned_content, icon: CheckCircle2 },
    { label: "Campañas activas", value: performance.active_campaigns, icon: Rocket },
    { label: "Campañas planificadas", value: performance.planned_campaigns, icon: Megaphone },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-balance">Marketing & Content Planner</h1>
          <p className="text-sm text-muted-foreground text-pretty">
            Planificá promociones, contenido de Instagram, campañas y eventos para Café Martínez Río Gallegos.
          </p>
        </div>
        <Button onClick={openNew} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Nueva idea
        </Button>
      </div>

      {/* Performance metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((m) => (
          <Card key={m.label}>
            <CardContent className="flex items-center gap-3 p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <m.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-2xl font-bold leading-none">{m.value}</p>
                <p className="text-xs text-muted-foreground">{m.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="calendar" className="w-full">
            <TabsList className="flex w-full flex-wrap justify-start">
              <TabsTrigger value="calendar">Calendario</TabsTrigger>
              <TabsTrigger value="ideas">Ideas</TabsTrigger>
              <TabsTrigger value="status">Estado</TabsTrigger>
              <TabsTrigger value="campaigns">Campañas</TabsTrigger>
            </TabsList>

            <TabsContent value="calendar" className="mt-4">
              <MarketingCalendar content={content} campaigns={campaigns} />
            </TabsContent>

            <TabsContent value="ideas" className="mt-4 flex flex-col gap-4">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar ideas..."
                    className="pl-8"
                  />
                </div>
                <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ContentStatus | "all")}>
                  <SelectTrigger className="sm:w-40">
                    <SelectValue placeholder="Estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los estados</SelectItem>
                    {CONTENT_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {CONTENT_STATUS_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as CampaignCategory | "all")}>
                  <SelectTrigger className="sm:w-44">
                    <SelectValue placeholder="Categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las categorías</SelectItem>
                    {CAMPAIGN_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {CAMPAIGN_CATEGORY_LABELS[c]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {filtered.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
                  No hay ideas que coincidan. Creá una nueva o ajustá los filtros.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {filtered.map((idea) => (
                    <ContentCard
                      key={idea.id}
                      idea={idea}
                      assetCount={assetCount(idea)}
                      onEdit={openEdit}
                      onDelete={deleteContent}
                      onStatusChange={setContentStatus}
                      onPushToTasks={pushToTasks}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="status" className="mt-4">
              <ContentStatusBoard
                content={content}
                assetCount={assetCount}
                onEdit={openEdit}
                onDelete={deleteContent}
                onStatusChange={setContentStatus}
                onPushToTasks={pushToTasks}
              />
            </TabsContent>

            <TabsContent value="campaigns" className="mt-4">
              <CampaignPlanner />
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-6">
          <SalesInsightsPanel />
          <WeeklyPlanPanel onAdd={addFromSuggestion} />
          <AlfredRecommendationsPanel content={content} onAdd={addFromSuggestion} />
          <RecommendedAssetsPanel />
        </div>
      </div>

      <ContentFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
        initial={initial}
      />
    </div>
  )
}
