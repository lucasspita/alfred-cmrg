"use client"

import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Clock, AlertTriangle } from "lucide-react"
import {
  type BrandAsset,
  ASSET_TYPE_LABELS,
  ASSET_CATEGORY_LABELS,
  isVisualAsset,
  isExpired,
  isExpiringSoon,
  daysSinceLastUse,
} from "@/lib/types/brand-asset"
import { AssetTypeIcon } from "./asset-visuals"

export function AssetCard({ asset, onClick }: { asset: BrandAsset; onClick: () => void }) {
  const visual = isVisualAsset(asset.type) && asset.preview_url
  const expired = isExpired(asset)
  const expiringSoon = !expired && isExpiringSoon(asset)
  const dsl = daysSinceLastUse(asset)

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onClick()
        }
      }}
      className="group cursor-pointer overflow-hidden transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-muted">
        {visual ? (
          <Image
            src={asset.preview_url! || "/placeholder.svg"}
            alt={asset.name}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <AssetTypeIcon type={asset.type} className="h-10 w-10 text-muted-foreground" />
        )}
        <Badge variant="secondary" className="absolute left-2 top-2 gap-1 text-xs">
          <AssetTypeIcon type={asset.type} className="h-3 w-3" />
          {ASSET_TYPE_LABELS[asset.type]}
        </Badge>
        {expired && (
          <Badge variant="destructive" className="absolute right-2 top-2 gap-1 text-xs">
            <AlertTriangle className="h-3 w-3" /> Vencido
          </Badge>
        )}
        {expiringSoon && (
          <Badge className="absolute right-2 top-2 bg-amber-500 text-white text-xs hover:bg-amber-500">
            Por vencer
          </Badge>
        )}
      </div>

      <div className="space-y-2 p-3">
        <h3 className="line-clamp-1 text-sm font-semibold text-card-foreground">{asset.name}</h3>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline" className="text-xs">
            {ASSET_CATEGORY_LABELS[asset.category]}
          </Badge>
          {asset.product && <span className="line-clamp-1 text-xs text-muted-foreground">{asset.product}</span>}
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          {dsl === undefined ? "Nunca usado" : dsl === 0 ? "Usado hoy" : `Usado hace ${dsl} d`}
        </div>
      </div>
    </Card>
  )
}
