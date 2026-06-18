"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Megaphone, Instagram, CalendarHeart, Tag } from "lucide-react"
import { useBrandAssets } from "@/lib/brand-asset-store"
import { buildRecommendationGroup, type PlanningIntent } from "@/lib/alfred-asset-intelligence"
import { AssetTypeIcon } from "./asset-visuals"
import type { BrandAsset } from "@/lib/types/brand-asset"

const INTENTS: { value: PlanningIntent; label: string; icon: typeof Megaphone }[] = [
  { value: "promotion", label: "Promoción", icon: Tag },
  { value: "campaign", label: "Campaña", icon: Megaphone },
  { value: "instagram", label: "Instagram", icon: Instagram },
  { value: "event", label: "Evento", icon: CalendarHeart },
]

export function AssetRecommendations({ onOpenAsset }: { onOpenAsset: (asset: BrandAsset) => void }) {
  const { assets } = useBrandAssets()
  const [intent, setIntent] = useState<PlanningIntent>("promotion")

  const group = useMemo(() => buildRecommendationGroup(assets, { intent }, undefined, 5), [assets, intent])

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          Alfred recomienda
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {INTENTS.map(({ value, label, icon: Icon }) => (
            <Button
              key={value}
              size="sm"
              variant={intent === value ? "default" : "outline"}
              onClick={() => setIntent(value)}
              className="gap-1.5"
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </Button>
          ))}
        </div>

        <p className="text-pretty text-sm text-muted-foreground leading-relaxed">{group.summary}</p>

        <div className="flex flex-col gap-2">
          {group.recommendations.map(({ asset, reason }) => (
            <button
              key={asset.id}
              onClick={() => onOpenAsset(asset)}
              className="flex items-center gap-3 rounded-lg border border-border bg-card p-2 text-left transition-colors hover:border-primary/50 hover:bg-accent"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                {asset.preview_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={asset.preview_url || "/placeholder.svg"} alt="" className="h-full w-full object-cover" />
                ) : (
                  <AssetTypeIcon type={asset.type} className="h-5 w-5 text-muted-foreground" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">{asset.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{reason}</span>
              </span>
            </button>
          ))}
          {group.recommendations.length === 0 && (
            <Badge variant="secondary" className="w-fit">
              Sin coincidencias
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
