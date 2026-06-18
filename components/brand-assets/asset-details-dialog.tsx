"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Pencil, Trash2, Plus, History, Calendar, Tag, FileText, Building2, Sparkles, RotateCcw } from "lucide-react"
import { useBrandAssets } from "@/lib/brand-asset-store"
import {
  type BrandAsset,
  ASSET_TYPE_LABELS,
  ASSET_CATEGORY_LABELS,
  ASSET_SEASON_LABELS,
  isVisualAsset,
  isExpired,
  daysSinceLastUse,
  formatBytes,
  lastUsedDate,
} from "@/lib/types/brand-asset"
import { AssetTypeIcon } from "./asset-visuals"

interface Props {
  asset: BrandAsset | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (asset: BrandAsset) => void
}

function fmt(iso?: string) {
  if (!iso) return "--"
  return new Date(iso).toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" })
}

export function AssetDetailsDialog({ asset, open, onOpenChange, onEdit }: Props) {
  const { deleteAsset, recordUsage } = useBrandAssets()
  const [usageContext, setUsageContext] = useState("")
  const [usageCampaign, setUsageCampaign] = useState("")

  if (!asset) return null

  const dsl = daysSinceLastUse(asset)
  const visual = isVisualAsset(asset.type) && asset.preview_url
  const history = [...asset.usage_history].sort((a, b) => (b.date > a.date ? 1 : -1))

  function addUsage() {
    if (!usageContext.trim() || !asset) return
    recordUsage(asset.id, {
      date: new Date().toISOString().slice(0, 10),
      context: usageContext.trim(),
      campaign: usageCampaign.trim() || undefined,
    })
    setUsageContext("")
    setUsageCampaign("")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 pr-6">
            <AssetTypeIcon type={asset.type} className="h-5 w-5 text-primary" />
            {asset.name}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Preview */}
          <div className="flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-muted">
            {visual ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={asset.preview_url || "/placeholder.svg"} alt={asset.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <AssetTypeIcon type={asset.type} className="h-12 w-12" />
                <span className="text-sm">{asset.file_name ?? ASSET_TYPE_LABELS[asset.type]}</span>
              </div>
            )}
          </div>

          {/* Metadata */}
          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="secondary" className="gap-1">
                <AssetTypeIcon type={asset.type} className="h-3 w-3" />
                {ASSET_TYPE_LABELS[asset.type]}
              </Badge>
              <Badge variant="outline">{ASSET_CATEGORY_LABELS[asset.category]}</Badge>
              <Badge variant="outline">{ASSET_SEASON_LABELS[asset.season]}</Badge>
              {isExpired(asset) && <Badge variant="destructive">Vencido</Badge>}
            </div>

            <MetaRow icon={FileText} label="Producto" value={asset.product} />
            <MetaRow icon={Sparkles} label="Campaña" value={asset.campaign} />
            <MetaRow icon={Building2} label="Origen" value={asset.source} />
            <MetaRow icon={Calendar} label="Cargado" value={fmt(asset.upload_date)} />
            <MetaRow icon={Calendar} label="Vence" value={asset.expiration_date ? fmt(asset.expiration_date) : "Sin vencimiento"} />
            <MetaRow
              icon={History}
              label="Último uso"
              value={dsl === undefined ? "Nunca usado" : `${fmt(lastUsedDate(asset))} (hace ${dsl} d)`}
            />
            {asset.size_bytes && <MetaRow icon={FileText} label="Tamaño" value={formatBytes(asset.size_bytes)} />}

            {asset.tags.length > 0 && (
              <div className="flex items-start gap-2">
                <Tag className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="flex flex-wrap gap-1">
                  {asset.tags.map((t) => (
                    <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
                  ))}
                </div>
              </div>
            )}
            {asset.notes && <p className="rounded-md bg-muted p-2 text-xs text-muted-foreground">{asset.notes}</p>}
            {asset.external_ref?.provider && (
              <p className="text-xs text-muted-foreground">
                Vinculable a <span className="font-medium capitalize">{asset.external_ref.provider}</span> (integración futura)
              </p>
            )}
          </div>
        </div>

        <Separator />

        {/* Usage tracking */}
        <div className="space-y-3">
          <h4 className="flex items-center gap-2 text-sm font-semibold">
            <History className="h-4 w-4 text-primary" /> Historial de uso
          </h4>
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">Este asset no se utilizó todavía. Es una oportunidad de reutilización.</p>
          ) : (
            <ul className="space-y-1.5">
              {history.map((u) => (
                <li key={u.id} className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm">
                  <span className="text-foreground">{u.context}{u.campaign ? ` · ${u.campaign}` : ""}</span>
                  <span className="text-xs text-muted-foreground">{fmt(u.date)}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-col gap-2 rounded-md bg-muted/50 p-3 sm:flex-row">
            <Input
              value={usageContext}
              onChange={(e) => setUsageContext(e.target.value)}
              placeholder="Registrar uso, ej: Instagram - feed"
              className="bg-background"
            />
            <Input
              value={usageCampaign}
              onChange={(e) => setUsageCampaign(e.target.value)}
              placeholder="Campaña (opcional)"
              className="bg-background sm:max-w-[200px]"
            />
            <Button onClick={addUsage} disabled={!usageContext.trim()} className="gap-1 shrink-0">
              <Plus className="h-4 w-4" /> Registrar
            </Button>
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            className="gap-1 text-destructive hover:text-destructive"
            onClick={() => {
              deleteAsset(asset.id)
              onOpenChange(false)
            }}
          >
            <Trash2 className="h-4 w-4" /> Eliminar
          </Button>
          <Button className="gap-1" onClick={() => onEdit(asset)}>
            <Pencil className="h-4 w-4" /> Editar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function MetaRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof RotateCcw
  label: string
  value?: string
}) {
  if (!value) return null
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="text-muted-foreground">{label}:</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  )
}
