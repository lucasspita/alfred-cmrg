// ============================================
// MARKETING & CONTENT PLANNER - DATA MODEL
// Alfred's marketing planning hub for Café Martínez Río Gallegos.
// Planning, organization, execution and recommendation workflows.
// (No external API connections yet — Telegram / Google Calendar / Instagram
//  are architecture-ready but not wired.)
// ============================================

import type { AssetCategory } from "./brand-asset"

// ---- Content ----

export type ContentType = "post" | "story" | "reel" | "promotion" | "event" | "campaign"

export type ContentObjective = "sales" | "awareness" | "engagement" | "loyalty" | "event_attendance"

export type ContentStatus = "idea" | "planned" | "in_production" | "published" | "archived"

export type ContentPriority = "low" | "medium" | "high"

/** A single content idea / planned piece on the ideas board. */
export interface ContentIdea {
  id: string
  title: string
  content_type: ContentType
  objective: ContentObjective
  target_audience: string
  /** ISO yyyy-mm-dd suggested publish/run date. */
  suggested_date: string | null
  caption_draft: string
  visual_notes: string
  /** Brand Asset Library asset ids recommended/attached for this content. */
  recommended_asset_ids: string[]
  status: ContentStatus
  priority: ContentPriority
  related_product: string
  category: CampaignCategory
  /** Optional link back to a campaign. */
  campaign_id?: string
  created_at: string
  updated_at: string
}

// ---- Campaigns ----

export type CampaignStatus = "planned" | "active" | "completed" | "archived"

export type CampaignCategory =
  | "breakfast"
  | "merienda"
  | "coffee_beans"
  | "seasonal_drinks"
  | "family_events"
  | "kids_activities"
  | "local_community"
  | "corporate_catering"
  | "delivery"
  | "takeaway"
  | "football_events"
  | "special_dates"

export interface Campaign {
  id: string
  name: string
  description: string
  category: CampaignCategory
  objective: ContentObjective
  status: CampaignStatus
  /** ISO yyyy-mm-dd */
  start_date: string
  /** ISO yyyy-mm-dd */
  end_date: string
  /** Target audience description. */
  audience: string
  /** Brand Asset Library asset ids attached to the campaign. */
  asset_ids: string[]
  /** Id of the template this campaign was created from, if any. */
  template_id?: string
  created_at: string
  updated_at: string
}

/** A reusable campaign blueprint Alfred can instantiate. */
export interface CampaignTemplate {
  id: string
  name: string
  description: string
  category: CampaignCategory
  objective: ContentObjective
  /** Suggested duration in days when instantiated. */
  duration_days: number
  audience: string
  /** Asset categories this template typically needs (for asset recommendations). */
  asset_categories: AssetCategory[]
  /** Pre-baked content ideas the template seeds. */
  content_blueprints: {
    title: string
    content_type: ContentType
    objective: ContentObjective
    caption_draft: string
    visual_notes: string
  }[]
  /** When Alfred should suggest this template. */
  trigger: string
}

// ---- Marketing event calendar ----

export type MarketingEventType =
  | "holiday"
  | "commercial_date"
  | "public_payday"
  | "retiree_payday"
  | "school_holiday"
  | "long_weekend"
  | "football_event"
  | "local_event"
  | "season"

export interface MarketingEvent {
  /** ISO yyyy-mm-dd */
  date: string
  /** Optional end date for multi-day events (ISO yyyy-mm-dd). */
  end_date?: string
  title: string
  type: MarketingEventType
  /** Alfred's marketing angle / why this matters. */
  note: string
}

// ---- Alfred outputs ----

export interface MarketingSuggestion {
  id: string
  title: string
  /** Why Alfred recommends this, in plain Spanish. */
  rationale: string
  content_type: ContentType
  objective: ContentObjective
  category: CampaignCategory
  /** Suggested date if time-sensitive. */
  suggested_date?: string
  priority: ContentPriority
  /** Tag for grouping: "Idea de contenido", "Promoción", "Evento/comunidad", "Empuje de producto". */
  kind: "content" | "promotion" | "community" | "product_push"
}

export interface WeeklyMarketingPlan {
  week_start: string
  week_end: string
  headline: string
  /** 3 content ideas + 1 promotion + 1 community/event + 1 product push. */
  suggestions: MarketingSuggestion[]
  /** Relevant events that informed the plan. */
  context_events: MarketingEvent[]
}

export interface MarketingPerformance {
  planned_campaigns: number
  active_campaigns: number
  completed_campaigns: number
  ideas: number
  planned_content: number
  in_production: number
  published: number
}

// ============================================
// DISPLAY METADATA
// ============================================

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  post: "Post",
  story: "Historia",
  reel: "Reel",
  promotion: "Promoción",
  event: "Evento",
  campaign: "Campaña",
}

export const CONTENT_OBJECTIVE_LABELS: Record<ContentObjective, string> = {
  sales: "Ventas",
  awareness: "Reconocimiento",
  engagement: "Interacción",
  loyalty: "Fidelización",
  event_attendance: "Asistencia a evento",
}

export const CONTENT_STATUS_LABELS: Record<ContentStatus, string> = {
  idea: "Idea",
  planned: "Planificado",
  in_production: "En producción",
  published: "Publicado",
  archived: "Archivado",
}

export const CONTENT_STATUS_STYLES: Record<ContentStatus, string> = {
  idea: "bg-slate-100 text-slate-700 border-slate-200",
  planned: "bg-blue-100 text-blue-700 border-blue-200",
  in_production: "bg-amber-100 text-amber-700 border-amber-200",
  published: "bg-emerald-100 text-emerald-700 border-emerald-200",
  archived: "bg-gray-100 text-gray-500 border-gray-200",
}

export const CONTENT_PRIORITY_LABELS: Record<ContentPriority, string> = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
}

export const CONTENT_PRIORITY_STYLES: Record<ContentPriority, string> = {
  low: "bg-green-100 text-green-700 border-green-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  high: "bg-orange-100 text-orange-700 border-orange-200",
}

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  planned: "Planificada",
  active: "Activa",
  completed: "Completada",
  archived: "Archivada",
}

export const CAMPAIGN_STATUS_STYLES: Record<CampaignStatus, string> = {
  planned: "bg-blue-100 text-blue-700 border-blue-200",
  active: "bg-emerald-100 text-emerald-700 border-emerald-200",
  completed: "bg-slate-100 text-slate-700 border-slate-200",
  archived: "bg-gray-100 text-gray-500 border-gray-200",
}

export const CAMPAIGN_CATEGORY_LABELS: Record<CampaignCategory, string> = {
  breakfast: "Desayuno",
  merienda: "Merienda",
  coffee_beans: "Café en grano",
  seasonal_drinks: "Bebidas de temporada",
  family_events: "Eventos familiares",
  kids_activities: "Actividades para niños",
  local_community: "Comunidad local",
  corporate_catering: "Catering corporativo",
  delivery: "Delivery",
  takeaway: "Para llevar",
  football_events: "Eventos de fútbol",
  special_dates: "Fechas especiales",
}

export const MARKETING_EVENT_LABELS: Record<MarketingEventType, string> = {
  holiday: "Feriado",
  commercial_date: "Fecha comercial",
  public_payday: "Cobro público",
  retiree_payday: "Cobro jubilados",
  school_holiday: "Vacaciones escolares",
  long_weekend: "Fin de semana largo",
  football_event: "Fútbol",
  local_event: "Evento local",
  season: "Temporada",
}

export const MARKETING_EVENT_STYLES: Record<MarketingEventType, string> = {
  holiday: "bg-red-100 text-red-700 border-red-200",
  commercial_date: "bg-pink-100 text-pink-700 border-pink-200",
  public_payday: "bg-amber-100 text-amber-700 border-amber-200",
  retiree_payday: "bg-orange-100 text-orange-700 border-orange-200",
  school_holiday: "bg-violet-100 text-violet-700 border-violet-200",
  long_weekend: "bg-teal-100 text-teal-700 border-teal-200",
  football_event: "bg-green-100 text-green-700 border-green-200",
  local_event: "bg-cyan-100 text-cyan-700 border-cyan-200",
  season: "bg-blue-100 text-blue-700 border-blue-200",
}

export const CONTENT_TYPES = Object.keys(CONTENT_TYPE_LABELS) as ContentType[]
export const CONTENT_OBJECTIVES = Object.keys(CONTENT_OBJECTIVE_LABELS) as ContentObjective[]
export const CONTENT_STATUSES = Object.keys(CONTENT_STATUS_LABELS) as ContentStatus[]
export const CAMPAIGN_CATEGORIES = Object.keys(CAMPAIGN_CATEGORY_LABELS) as CampaignCategory[]

/** Map a campaign category to the closest Brand Asset Library category for recommendations. */
export const CAMPAIGN_TO_ASSET_CATEGORY: Record<CampaignCategory, AssetCategory> = {
  breakfast: "breakfast",
  merienda: "merienda",
  coffee_beans: "coffee_beans",
  seasonal_drinks: "seasonal_drinks",
  family_events: "family_events",
  kids_activities: "kids_activities",
  local_community: "community_events",
  corporate_catering: "corporate_catering",
  delivery: "delivery",
  takeaway: "takeaway",
  football_events: "football_events",
  special_dates: "holidays",
}
