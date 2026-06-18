import {
  type BrandAsset,
  type AssetCategory,
  type AssetSeason,
  ASSET_CATEGORY_LABELS,
  ASSET_TYPE_LABELS,
  daysSinceLastUse,
  isExpired,
  lastUsedDate,
} from "./types/brand-asset"

export type PlanningIntent = "promotion" | "campaign" | "instagram" | "event"

export interface AssetRecommendationContext {
  intent: PlanningIntent
  /** Optional focus, e.g. category or free-text theme like "desayuno día del padre". */
  categories?: AssetCategory[]
  season?: AssetSeason
  query?: string
}

export interface AssetRecommendation {
  asset: BrandAsset
  score: number
  /** Natural-language reason Alfred suggests this asset. */
  reason: string
}

export interface AssetRecommendationGroup {
  /** Human summary line, e.g. "Hay 3 imágenes de campaña de desayuno disponibles." */
  summary: string
  recommendations: AssetRecommendation[]
}

const INTENT_PREFERRED_TYPES: Record<PlanningIntent, string[]> = {
  promotion: ["promotional_material", "product_photography", "image", "video"],
  campaign: ["campaign_kit", "promotional_material", "image", "video"],
  instagram: ["image", "video", "product_photography", "seasonal_asset"],
  event: ["seasonal_asset", "image", "video", "promotional_material"],
}

const INTENT_LABELS: Record<PlanningIntent, string> = {
  promotion: "promoción",
  campaign: "campaña",
  instagram: "contenido de Instagram",
  event: "evento",
}

function currentSeason(refISO?: string): AssetSeason {
  const d = refISO ? new Date(refISO) : new Date()
  const m = d.getMonth() + 1 // 1-12; Southern hemisphere (Argentina)
  if (m === 12 || m <= 2) return "summer"
  if (m >= 3 && m <= 5) return "autumn"
  if (m >= 6 && m <= 8) return "winter"
  return "spring"
}

/**
 * Score assets for a planning context. Pure function -- the heart of Alfred's
 * asset recommendations. Higher score = more relevant.
 */
export function recommendAssets(
  assets: BrandAsset[],
  ctx: AssetRecommendationContext,
  refISO?: string,
  limit = 6,
): AssetRecommendation[] {
  const preferred = INTENT_PREFERRED_TYPES[ctx.intent]
  const season = ctx.season ?? currentSeason(refISO)
  const q = ctx.query?.trim().toLowerCase()

  const scored = assets
    .filter((a) => !isExpired(a, refISO))
    .map((asset): AssetRecommendation => {
      let score = 0
      const reasons: string[] = []

      // Type fit for the intent
      const typeIdx = preferred.indexOf(asset.type)
      if (typeIdx >= 0) {
        score += 30 - typeIdx * 5
        reasons.push(`${ASSET_TYPE_LABELS[asset.type]} ideal para ${INTENT_LABELS[ctx.intent]}`)
      }

      // Category match
      if (ctx.categories && ctx.categories.includes(asset.category)) {
        score += 28
        reasons.push(`categoría ${ASSET_CATEGORY_LABELS[asset.category]}`)
      }

      // Season match
      if (asset.season === season) {
        score += 18
        reasons.push(`alineado con la temporada actual`)
      } else if (asset.season === "all_year") {
        score += 8
      } else if (asset.season === "holidays" && ctx.intent === "event") {
        score += 10
      }

      // Free-text query match across name, product, campaign, tags
      if (q) {
        const haystack = [asset.name, asset.product, asset.campaign, ...asset.tags]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
        if (haystack.includes(q)) {
          score += 22
          reasons.push(`coincide con "${ctx.query}"`)
        }
      }

      // Freshness: prefer assets not used recently (reuse opportunity) but penalize never-fitting
      const dsl = daysSinceLastUse(asset, refISO)
      if (dsl === undefined) {
        score += 6
        reasons.push("nunca utilizado")
      } else if (dsl > 90) {
        score += 10
        reasons.push(`sin usar hace ${dsl} días, buena oportunidad de reutilización`)
      }

      const reason = reasons.length > 0 ? capitalize(reasons.slice(0, 2).join(", ")) : "Relacionado con el plan"
      return { asset, score, reason }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)

  return scored.slice(0, limit)
}

/**
 * Build a grouped recommendation with a natural-language summary, e.g.
 * "Hay 3 imágenes de campaña de desayuno disponibles."
 */
export function buildRecommendationGroup(
  assets: BrandAsset[],
  ctx: AssetRecommendationContext,
  refISO?: string,
  limit = 6,
): AssetRecommendationGroup {
  const recommendations = recommendAssets(assets, ctx, refISO, limit)
  const count = recommendations.length

  if (count === 0) {
    return {
      summary: `No hay assets disponibles para esta ${INTENT_LABELS[ctx.intent]} todavía. Subí material para que Alfred pueda recomendarlo.`,
      recommendations,
    }
  }

  const catLabel =
    ctx.categories && ctx.categories.length === 1 ? ` de ${ASSET_CATEGORY_LABELS[ctx.categories[0]].toLowerCase()}` : ""
  const noun = count === 1 ? "asset" : "assets"
  const summary = `Hay ${count} ${noun}${catLabel} disponibles para esta ${INTENT_LABELS[ctx.intent]}.`

  return { summary, recommendations }
}

/** Assets used most recently across the library. */
export function recentlyUsedAssets(assets: BrandAsset[], limit = 6): BrandAsset[] {
  return assets
    .filter((a) => lastUsedDate(a) !== undefined)
    .sort((a, b) => (lastUsedDate(b)! > lastUsedDate(a)! ? 1 : -1))
    .slice(0, limit)
}

/** Assets that haven't been used in a while -- reuse opportunities. */
export function reuseOpportunities(assets: BrandAsset[], minDays = 90, refISO?: string, limit = 6): BrandAsset[] {
  return assets
    .filter((a) => !isExpired(a, refISO))
    .map((a) => ({ a, dsl: daysSinceLastUse(a, refISO) }))
    .filter(({ dsl }) => dsl === undefined || dsl >= minDays)
    .sort((x, y) => (y.dsl ?? 9999) - (x.dsl ?? 9999))
    .slice(0, limit)
    .map(({ a }) => a)
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
