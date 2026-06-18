"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Search, ImageIcon, Clock, AlertTriangle, Library } from "lucide-react"
import { useBrandAssets } from "@/lib/brand-asset-store"
import {
  type BrandAsset,
  type AssetType,
  type AssetCategory,
  ASSET_TYPE_LABELS,
  ASSET_CATEGORY_LABELS,
  ASSET_TYPES,
  ASSET_CATEGORIES,
  isExpired,
  isExpiringSoon,
  lastUsedDate,
} from "@/lib/types/brand-asset"
import { recentlyUsedAssets } from "@/lib/alfred-asset-intelligence"
import { AssetCard } from "./asset-card"
import { AssetUploadDialog } from "./asset-upload-dialog"
import { AssetDetailsDialog } from "./asset-details-dialog"
import { AssetRecommendations } from "./asset-recommendations"

type SortKey = "recent_upload" | "recent_use" | "name"

export function BrandAssetWorkbench() {
  const { assets } = useBrandAssets()

  const [query, setQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState<AssetType | "all">("all")
  const [categoryFilter, setCategoryFilter] = useState<AssetCategory | "all">("all")
  const [sort, setSort] = useState<SortKey>("recent_upload")
  const [view, setView] = useState<"all" | "recent">("all")

  const [uploadOpen, setUploadOpen] = useState(false)
  const [editing, setEditing] = useState<BrandAsset | null>(null)
  const [selected, setSelected] = useState<BrandAsset | null>(null)

  const stats = useMemo(() => {
    const expired = assets.filter((a) => isExpired(a)).length
    const expiringSoon = assets.filter((a) => !isExpired(a) && isExpiringSoon(a)).length
    const neverUsed = assets.filter((a) => !lastUsedDate(a)).length
    return { total: assets.length, expired, expiringSoon, neverUsed }
  }, [assets])

  const recent = useMemo(() => recentlyUsedAssets(assets, 8), [assets])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = view === "recent" ? recent : assets.slice()

    list = list.filter((a) => {
      if (typeFilter !== "all" && a.type !== typeFilter) return false
      if (categoryFilter !== "all" && a.category !== categoryFilter) return false
      if (q) {
        const hay = [a.name, a.product, a.campaign, ...a.tags].filter(Boolean).join(" ").toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    if (view !== "recent") {
      list.sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name)
        if (sort === "recent_use") {
          const la = lastUsedDate(a) ?? ""
          const lb = lastUsedDate(b) ?? ""
          return lb.localeCompare(la)
        }
        return b.upload_date.localeCompare(a.upload_date)
      })
    }
    return list
  }, [assets, recent, view, query, typeFilter, categoryFilter, sort])

  function openEdit(asset: BrandAsset) {
    setSelected(null)
    setEditing(asset)
    setUploadOpen(true)
  }

  function openNew() {
    setEditing(null)
    setUploadOpen(true)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-5">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard icon={Library} label="Total de assets" value={stats.total} />
          <StatCard icon={Clock} label="Nunca usados" value={stats.neverUsed} tone="muted" />
          <StatCard icon={AlertTriangle} label="Por vencer" value={stats.expiringSoon} tone="warning" />
          <StatCard icon={AlertTriangle} label="Vencidos" value={stats.expired} tone="danger" />
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Tabs value={view} onValueChange={(v) => setView(v as "all" | "recent")}>
              <TabsList>
                <TabsTrigger value="all">Biblioteca</TabsTrigger>
                <TabsTrigger value="recent">Usados recientemente</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button onClick={openNew} className="ml-auto gap-1.5">
              <Plus className="h-4 w-4" /> Subir asset
            </Button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por nombre, producto, campaña o etiqueta"
                className="pl-8"
              />
            </div>
            <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as AssetType | "all")}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los tipos</SelectItem>
                {ASSET_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {ASSET_TYPE_LABELS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as AssetCategory | "all")}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {ASSET_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {ASSET_CATEGORY_LABELS[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {view === "all" && (
              <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="Ordenar" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent_upload">Subida reciente</SelectItem>
                  <SelectItem value="recent_use">Uso reciente</SelectItem>
                  <SelectItem value="name">Nombre (A-Z)</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        {/* Gallery */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((asset) => (
              <AssetCard key={asset.id} asset={asset} onClick={() => setSelected(asset)} />
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <ImageIcon className="h-10 w-10 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">No se encontraron assets</p>
                <p className="text-sm text-muted-foreground">
                  Ajustá los filtros o subí un nuevo asset a la biblioteca.
                </p>
              </div>
              <Button variant="outline" onClick={openNew} className="gap-1.5 bg-transparent">
                <Plus className="h-4 w-4" /> Subir asset
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sidebar */}
      <div className="flex flex-col gap-4">
        <AssetRecommendations onOpenAsset={(a) => setSelected(a)} />
        {recent.length > 0 && (
          <Card>
            <CardContent className="flex flex-col gap-2 py-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Clock className="h-4 w-4 text-muted-foreground" /> Usados recientemente
              </div>
              {recent.slice(0, 5).map((a) => (
                <button
                  key={a.id}
                  onClick={() => setSelected(a)}
                  className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent"
                >
                  <span className="line-clamp-1 text-foreground">{a.name}</span>
                  <Badge variant="outline" className="shrink-0 text-xs">
                    {ASSET_CATEGORY_LABELS[a.category]}
                  </Badge>
                </button>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      <AssetUploadDialog open={uploadOpen} onOpenChange={setUploadOpen} editing={editing} />
      <AssetDetailsDialog
        asset={selected}
        open={selected !== null}
        onOpenChange={(o) => !o && setSelected(null)}
        onEdit={openEdit}
      />
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone = "default",
}: {
  icon: typeof Library
  label: string
  value: number
  tone?: "default" | "muted" | "warning" | "danger"
}) {
  const toneClass =
    tone === "danger"
      ? "text-destructive"
      : tone === "warning"
        ? "text-amber-600"
        : tone === "muted"
          ? "text-muted-foreground"
          : "text-primary"
  return (
    <Card>
      <CardContent className="flex items-center gap-3 py-4">
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg bg-muted ${toneClass}`}>
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xl font-bold leading-none text-foreground">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}
