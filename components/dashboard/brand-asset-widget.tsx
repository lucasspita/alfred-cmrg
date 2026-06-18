"use client"

import Link from "next/link"
import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Images, ArrowRight, AlertTriangle } from "lucide-react"
import { useBrandAssets } from "@/lib/brand-asset-store"
import { recentlyUsedAssets } from "@/lib/alfred-asset-intelligence"
import { isExpired, isExpiringSoon, ASSET_CATEGORY_LABELS } from "@/lib/types/brand-asset"

export function BrandAssetWidget() {
  const { assets } = useBrandAssets()

  const { recent, expiringSoon } = useMemo(() => {
    return {
      recent: recentlyUsedAssets(assets, 4),
      expiringSoon: assets.filter((a) => !isExpired(a) && isExpiringSoon(a)).length,
    }
  }, [assets])

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Images className="h-4 w-4 text-primary" />
          Biblioteca de Assets
        </CardTitle>
        <Badge variant="secondary">{assets.length}</Badge>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        {expiringSoon > 0 && (
          <div className="flex items-center gap-2 rounded-md bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-700">
            <AlertTriangle className="h-3.5 w-3.5" />
            {expiringSoon} {expiringSoon === 1 ? "asset por vencer" : "assets por vencer"}
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">Usados recientemente</p>
          {recent.length > 0 ? (
            recent.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="line-clamp-1 text-foreground">{a.name}</span>
                <Badge variant="outline" className="shrink-0 text-xs">
                  {ASSET_CATEGORY_LABELS[a.category]}
                </Badge>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Aún no hay uso registrado.</p>
          )}
        </div>
        <Button asChild variant="outline" size="sm" className="mt-auto w-full gap-1.5 bg-transparent">
          <Link href="/brand-assets">
            Abrir biblioteca <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}
