"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Check } from "lucide-react"
import {
  type ContentIdea,
  type ContentType,
  type ContentObjective,
  type ContentStatus,
  type ContentPriority,
  type CampaignCategory,
  CONTENT_TYPES,
  CONTENT_OBJECTIVES,
  CONTENT_STATUSES,
  CONTENT_TYPE_LABELS,
  CONTENT_OBJECTIVE_LABELS,
  CONTENT_STATUS_LABELS,
  CONTENT_PRIORITY_LABELS,
  CAMPAIGN_CATEGORIES,
  CAMPAIGN_CATEGORY_LABELS,
  CAMPAIGN_TO_ASSET_CATEGORY,
} from "@/lib/types/marketing-planner"
import { useMarketingPlanner } from "@/lib/marketing-planner-store"
import { useBrandAssets } from "@/lib/brand-asset-store"
import { recommendAssets } from "@/lib/alfred-asset-intelligence"

type NewContentInput = Omit<ContentIdea, "id" | "created_at" | "updated_at">

const EMPTY: NewContentInput = {
  title: "",
  content_type: "post",
  objective: "engagement",
  target_audience: "",
  suggested_date: null,
  caption_draft: "",
  visual_notes: "",
  recommended_asset_ids: [],
  status: "idea",
  priority: "medium",
  related_product: "",
  category: "merienda",
}

export function ContentFormDialog({
  open,
  onOpenChange,
  editing,
  initial,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  editing?: ContentIdea | null
  initial?: Partial<NewContentInput>
}) {
  const { addContent, updateContent } = useMarketingPlanner()
  const { assets } = useBrandAssets()
  const [form, setForm] = useState<NewContentInput>(EMPTY)

  useEffect(() => {
    if (!open) return
    if (editing) {
      const { id, created_at, updated_at, ...rest } = editing
      setForm(rest)
    } else {
      setForm({ ...EMPTY, ...initial })
    }
  }, [open, editing, initial])

  const set = <K extends keyof NewContentInput>(key: K, value: NewContentInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  // Live asset recommendations based on the chosen category.
  const recommendations = useMemo(() => {
    const intent =
      form.content_type === "promotion"
        ? "promotion"
        : form.content_type === "campaign"
          ? "campaign"
          : form.content_type === "event"
            ? "event"
            : "instagram"
    return recommendAssets(assets, {
      intent,
      categories: [CAMPAIGN_TO_ASSET_CATEGORY[form.category]],
    }, undefined, 4)
  }, [assets, form.content_type, form.category])

  const toggleAsset = (id: string) => {
    set(
      "recommended_asset_ids",
      form.recommended_asset_ids.includes(id)
        ? form.recommended_asset_ids.filter((x) => x !== id)
        : [...form.recommended_asset_ids, id],
    )
  }

  const submit = () => {
    if (!form.title.trim()) return
    if (editing) updateContent(editing.id, form)
    else addContent(form)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{editing ? "Editar contenido" : "Nueva idea de contenido"}</DialogTitle>
          <DialogDescription>
            Planificá un post, historia, reel, promoción, evento o campaña para Café Martínez.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="ct-title">Título</Label>
            <Input
              id="ct-title"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Ej. Reel de latte art para el finde"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Tipo de contenido</Label>
              <Select value={form.content_type} onValueChange={(v) => set("content_type", v as ContentType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONTENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {CONTENT_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Objetivo</Label>
              <Select value={form.objective} onValueChange={(v) => set("objective", v as ContentObjective)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONTENT_OBJECTIVES.map((o) => (
                    <SelectItem key={o} value={o}>
                      {CONTENT_OBJECTIVE_LABELS[o]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Categoría</Label>
              <Select value={form.category} onValueChange={(v) => set("category", v as CampaignCategory)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CAMPAIGN_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {CAMPAIGN_CATEGORY_LABELS[c]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ct-product">Producto relacionado</Label>
              <Input
                id="ct-product"
                value={form.related_product}
                onChange={(e) => set("related_product", e.target.value)}
                placeholder="Ej. Cappuccino, Combo merienda"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label>Estado</Label>
              <Select value={form.status} onValueChange={(v) => set("status", v as ContentStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONTENT_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {CONTENT_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Prioridad</Label>
              <Select value={form.priority} onValueChange={(v) => set("priority", v as ContentPriority)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["low", "medium", "high"] as ContentPriority[]).map((p) => (
                    <SelectItem key={p} value={p}>
                      {CONTENT_PRIORITY_LABELS[p]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ct-date">Fecha sugerida</Label>
              <Input
                id="ct-date"
                type="date"
                value={form.suggested_date ?? ""}
                onChange={(e) => set("suggested_date", e.target.value || null)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="ct-audience">Audiencia objetivo</Label>
            <Input
              id="ct-audience"
              value={form.target_audience}
              onChange={(e) => set("target_audience", e.target.value)}
              placeholder="Ej. Familias del barrio, jóvenes amantes del café"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="ct-caption">Borrador de copy / caption</Label>
            <Textarea
              id="ct-caption"
              value={form.caption_draft}
              onChange={(e) => set("caption_draft", e.target.value)}
              placeholder="Escribí el texto que acompañará la publicación..."
              rows={3}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="ct-visual">Notas visuales</Label>
            <Textarea
              id="ct-visual"
              value={form.visual_notes}
              onChange={(e) => set("visual_notes", e.target.value)}
              placeholder="Describí la imagen/video o la idea visual..."
              rows={2}
            />
          </div>

          {/* Alfred-recommended assets */}
          <div className="grid gap-2 rounded-lg border border-border bg-muted/30 p-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Sparkles className="h-4 w-4 text-primary" />
              Assets recomendados por Alfred
            </div>
            {recommendations.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No hay assets para esta categoría todavía. Subí material a la Biblioteca de Assets.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {recommendations.map(({ asset, reason }) => {
                  const selected = form.recommended_asset_ids.includes(asset.id)
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => toggleAsset(asset.id)}
                      className={`flex items-center gap-3 rounded-md border p-2 text-left transition-colors ${
                        selected ? "border-primary bg-primary/10" : "border-border bg-card hover:bg-accent"
                      }`}
                    >
                      {asset.preview_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={asset.preview_url || "/placeholder.svg"}
                          alt={asset.name}
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded bg-muted" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{asset.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{reason}</p>
                      </div>
                      {selected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                    </button>
                  )
                })}
              </div>
            )}
            {form.recommended_asset_ids.length > 0 && (
              <Badge variant="secondary" className="w-fit">
                {form.recommended_asset_ids.length} asset(s) adjuntado(s)
              </Badge>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={submit} disabled={!form.title.trim()}>
            {editing ? "Guardar cambios" : "Crear contenido"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
