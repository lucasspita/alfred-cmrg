export type AssetType =
  | "image"
  | "video"
  | "logo"
  | "brand_guidelines"
  | "campaign_kit"
  | "product_photography"
  | "seasonal_asset"
  | "promotional_material"
  | "corporate_content"

export type AssetCategory =
  | "coffee"
  | "breakfast"
  | "merienda"
  | "bagels"
  | "pastries"
  | "coffee_beans"
  | "seasonal_drinks"
  | "family_events"
  | "kids_activities"
  | "corporate_catering"
  | "delivery"
  | "takeaway"
  | "local_events"
  | "holidays"
  | "football_events"
  | "community_events"

export type AssetSeason = "all_year" | "summer" | "autumn" | "winter" | "spring" | "holidays"

/** A single recorded use of an asset in a campaign/channel. */
export interface AssetUsage {
  id: string
  /** ISO date the asset was used. */
  date: string
  /** Where/how it was used, e.g. "Instagram", "Campaña Día del Padre". */
  context: string
  campaign?: string
}

export interface BrandAsset {
  id: string
  name: string
  type: AssetType
  /** Product the asset showcases, e.g. "Cappuccino", "Bagel de salmón". */
  product?: string
  /** Campaign the asset belongs to. */
  campaign?: string
  category: AssetCategory
  season: AssetSeason
  /** ISO date the asset was uploaded/added. */
  upload_date: string
  tags: string[]
  notes?: string
  /** Origin of the asset, e.g. "Fotógrafo interno", "Masterbrand", "Agencia". */
  source?: string
  /** Optional ISO expiration date (rights/usage window). */
  expiration_date?: string
  /** Preview URL (local path or data URL for uploaded files). */
  preview_url?: string
  /** Original file name when uploaded. */
  file_name?: string
  /** File MIME type. */
  mime_type?: string
  /** Approximate file size in bytes. */
  size_bytes?: number
  /** Usage history, most recent last. */
  usage_history: AssetUsage[]
  /**
   * Reserved for future Masterbrand / shared corporate repository sync.
   * Foundation only -- not connected to any external system yet.
   */
  external_ref?: {
    provider?: "masterbrand" | "corporate_repository" | "marketing_workflow"
    external_id?: string
    synced_at?: string
  }
}

export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  image: "Imagen",
  video: "Video",
  logo: "Logo",
  brand_guidelines: "Manual de marca",
  campaign_kit: "Kit de campaña",
  product_photography: "Fotografía de producto",
  seasonal_asset: "Asset de temporada",
  promotional_material: "Material promocional",
  corporate_content: "Contenido corporativo",
}

export const ASSET_CATEGORY_LABELS: Record<AssetCategory, string> = {
  coffee: "Café",
  breakfast: "Desayuno",
  merienda: "Merienda",
  bagels: "Bagels",
  pastries: "Pastelería",
  coffee_beans: "Granos de café",
  seasonal_drinks: "Bebidas de temporada",
  family_events: "Eventos familiares",
  kids_activities: "Actividades para niños",
  corporate_catering: "Catering corporativo",
  delivery: "Delivery",
  takeaway: "Takeaway",
  local_events: "Eventos locales",
  holidays: "Feriados",
  football_events: "Eventos de fútbol",
  community_events: "Eventos comunitarios",
}

export const ASSET_SEASON_LABELS: Record<AssetSeason, string> = {
  all_year: "Todo el año",
  summer: "Verano",
  autumn: "Otoño",
  winter: "Invierno",
  spring: "Primavera",
  holidays: "Fiestas",
}

export const ASSET_TYPES = Object.keys(ASSET_TYPE_LABELS) as AssetType[]
export const ASSET_CATEGORIES = Object.keys(ASSET_CATEGORY_LABELS) as AssetCategory[]
export const ASSET_SEASONS = Object.keys(ASSET_SEASON_LABELS) as AssetSeason[]

/** Asset types that carry a visual thumbnail. */
export const VISUAL_ASSET_TYPES: AssetType[] = [
  "image",
  "video",
  "logo",
  "product_photography",
  "seasonal_asset",
  "promotional_material",
]

export function isVisualAsset(type: AssetType): boolean {
  return VISUAL_ASSET_TYPES.includes(type)
}

export function lastUsedDate(asset: BrandAsset): string | undefined {
  if (asset.usage_history.length === 0) return undefined
  return asset.usage_history.reduce((latest, u) => (u.date > latest ? u.date : latest), asset.usage_history[0].date)
}

export function isExpired(asset: BrandAsset, refISO?: string): boolean {
  if (!asset.expiration_date) return false
  const ref = refISO ?? new Date().toISOString().slice(0, 10)
  return asset.expiration_date < ref
}

export function isExpiringSoon(asset: BrandAsset, days = 30, refISO?: string): boolean {
  if (!asset.expiration_date) return false
  const ref = refISO ? new Date(refISO) : new Date()
  const exp = new Date(asset.expiration_date)
  const diff = (exp.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24)
  return diff >= 0 && diff <= days
}

/** Days since an asset was last used; undefined if never used. */
export function daysSinceLastUse(asset: BrandAsset, refISO?: string): number | undefined {
  const last = lastUsedDate(asset)
  if (!last) return undefined
  const ref = refISO ? new Date(refISO) : new Date()
  return Math.floor((ref.getTime() - new Date(last).getTime()) / (1000 * 60 * 60 * 24))
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "--"
  const units = ["B", "KB", "MB", "GB"]
  let val = bytes
  let i = 0
  while (val >= 1024 && i < units.length - 1) {
    val /= 1024
    i++
  }
  return `${val.toFixed(val >= 10 || i === 0 ? 0 : 1)} ${units[i]}`
}
