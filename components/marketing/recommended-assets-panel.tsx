"use client"

import { useMemo } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ImageIcon, ArrowRight } from "lucide-react"
import { useBrandAssets } from "@/lib/brand-asset-store"
import { buildRecommendationGroup } from "@/lib/alfred-asset-intelligence"
import {
  CAMPAIGN_CATEGORIES,
  CAMPAIGN_CATEGORY_LABELS,
  CAMPAIGN_TO_ASSET_CATEGORY,
  type CampaignCategory,
} from "@/lib/types/marketing-planner"

// Highlight the campaign categories most useful for content planning.
const HIGHLIGHT: CampaignCategory[] = [
  "breakfast",
  "merienda",
  "coffee_beans",
  "seasonal_drinks",
  "family_events",
  "football_events",
]

export function RecommendedAssetsPanel() {
  const { assets } = useBrandAssets()

  const groups = useMemo(() => {
    return HIGHLIGHT.map((cat) => {
      const group = buildRecommendationGroup(
        assets,
        { intent: "campaign", categories: [CAMPAIGN_TO_ASSET_CATEGORY[cat]] },
        undefined,
        3,
      )
      return { cat, group }
    }).filter(({ group }) => group.recommendations.length > 0)
  }, [assets])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
              <ImageIcon className="h-4 w-4" />
            </span>
            <CardTitle className="text-lg">Assets disponibles</CardTitle>
          </div>
          <Button asChild variant="ghost" size="sm" className="gap-1">
            <Link href="/brand-assets">
              Biblioteca
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {groups.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No hay assets cargados. Subí material a la Biblioteca de Assets para recibir recomendaciones.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {groups.map(({ cat, group }) => (
              <div key={cat} className="flex items-center gap-3 rounded-lg border border-border bg-card p-2.5">
                <div className="flex -space-x-2">
                  {group.recommendations.slice(0, 3).map(({ asset }) =>
                    asset.preview_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={asset.id}
                        src={asset.preview_url || "/placeholder.svg"}
                        alt={asset.name}
                        className="h-9 w-9 rounded-full border-2 border-card object-cover"
                      />
                    ) : (
                      <div key={asset.id} className="h-9 w-9 rounded-full border-2 border-card bg-muted" />
                    ),
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{CAMPAIGN_CATEGORY_LABELS[cat]}</p>
                  <p className="text-xs text-muted-foreground">{group.summary}</p>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  {group.recommendations.length}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
