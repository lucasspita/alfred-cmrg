"use client"

import { createContext, useContext, useEffect, useMemo, useState, useCallback, type ReactNode } from "react"
import {
  type Campaign,
  type ContentIdea,
  type ContentStatus,
  type CampaignStatus,
  type MarketingPerformance,
} from "@/lib/types/marketing-planner"
import { instantiateTemplate, type CampaignTemplate } from "@/lib/alfred-marketing-intelligence"

// ============================================
// MARKETING PLANNER STORE
// React context + localStorage. Single source of truth for content ideas
// and campaigns, shared by the planner UI and the dashboard widget.
// ============================================

const CONTENT_KEY = "cafe-martinez-marketing-content"
const CAMPAIGNS_KEY = "cafe-martinez-marketing-campaigns"

type NewContentInput = Omit<ContentIdea, "id" | "created_at" | "updated_at">
type NewCampaignInput = Omit<Campaign, "id" | "created_at" | "updated_at">

interface MarketingContextValue {
  content: ContentIdea[]
  campaigns: Campaign[]
  addContent: (input: NewContentInput) => ContentIdea
  updateContent: (id: string, patch: Partial<ContentIdea>) => void
  deleteContent: (id: string) => void
  setContentStatus: (id: string, status: ContentStatus) => void
  addCampaign: (input: NewCampaignInput) => Campaign
  updateCampaign: (id: string, patch: Partial<Campaign>) => void
  deleteCampaign: (id: string) => void
  setCampaignStatus: (id: string, status: CampaignStatus) => void
  instantiateFromTemplate: (tpl: CampaignTemplate, startISO?: string) => Campaign
  performance: MarketingPerformance
}

const MarketingContext = createContext<MarketingContextValue | null>(null)

function uid(prefix = "ct"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}
function nowISO(): string {
  return new Date().toISOString()
}
function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}
function addDaysISO(base: string, days: number): string {
  const d = new Date(base + "T00:00:00")
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

// ---- Seed data ----

function seedContent(): ContentIdea[] {
  const t = todayISO()
  return [
    {
      id: uid("ct"),
      title: "Reel: latte art en cámara lenta",
      content_type: "reel",
      objective: "engagement",
      target_audience: "Seguidores jóvenes amantes del café",
      suggested_date: addDaysISO(t, 2),
      caption_draft: "El arte de cada mañana. ☕ Etiquetá a quien te invitaría un café.",
      visual_notes: "Cámara lenta vertiendo leche, primer plano del corazón de latte.",
      recommended_asset_ids: [],
      status: "planned",
      priority: "medium",
      related_product: "Cappuccino",
      category: "coffee_beans",
      created_at: nowISO(),
      updated_at: nowISO(),
    },
    {
      id: uid("ct"),
      title: "Promo merienda de fin de semana",
      content_type: "promotion",
      objective: "sales",
      target_audience: "Familias y parejas",
      suggested_date: addDaysISO(t, 4),
      caption_draft: "Sábado y domingo: café + tostado + budín a precio especial.",
      visual_notes: "Mesa de merienda completa con luz cálida de tarde.",
      recommended_asset_ids: [],
      status: "idea",
      priority: "high",
      related_product: "Combo merienda",
      category: "merienda",
      created_at: nowISO(),
      updated_at: nowISO(),
    },
    {
      id: uid("ct"),
      title: "Post: nuevo blend de invierno",
      content_type: "post",
      objective: "awareness",
      target_audience: "Clientes de café de especialidad",
      suggested_date: addDaysISO(t, 7),
      caption_draft: "Llegó nuestro blend de invierno: notas de chocolate y caramelo.",
      visual_notes: "Bolsa de granos sobre fondo oscuro, vapor de taza.",
      recommended_asset_ids: [],
      status: "in_production",
      priority: "medium",
      related_product: "Café en grano",
      category: "coffee_beans",
      created_at: nowISO(),
      updated_at: nowISO(),
    },
  ]
}

function seedCampaigns(): Campaign[] {
  const t = todayISO()
  return [
    {
      id: uid("cp"),
      name: "Campaña de invierno",
      description: "Bebidas calientes y meriendas reconfortantes para la temporada fría.",
      category: "seasonal_drinks",
      objective: "sales",
      status: "active",
      start_date: addDaysISO(t, -5),
      end_date: addDaysISO(t, 16),
      audience: "Público general en temporada fría",
      asset_ids: [],
      created_at: nowISO(),
      updated_at: nowISO(),
    },
    {
      id: uid("cp"),
      name: "Suscripción de café en grano",
      description: "Programa de suscripción mensual con descuento para clientes fieles.",
      category: "coffee_beans",
      objective: "loyalty",
      status: "planned",
      start_date: addDaysISO(t, 10),
      end_date: addDaysISO(t, 40),
      audience: "Clientes habituales",
      asset_ids: [],
      created_at: nowISO(),
      updated_at: nowISO(),
    },
  ]
}

function load<T>(key: string, fallback: () => T[]): T[] {
  if (typeof window === "undefined") return fallback()
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback()
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback()
  } catch {
    return fallback()
  }
}

export function MarketingPlannerProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<ContentIdea[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setContent(load(CONTENT_KEY, seedContent))
    setCampaigns(load(CAMPAIGNS_KEY, seedCampaigns))
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(CONTENT_KEY, JSON.stringify(content))
  }, [content, hydrated])

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(CAMPAIGNS_KEY, JSON.stringify(campaigns))
  }, [campaigns, hydrated])

  const addContent = useCallback((input: NewContentInput): ContentIdea => {
    const item: ContentIdea = { ...input, id: uid("ct"), created_at: nowISO(), updated_at: nowISO() }
    setContent((prev) => [item, ...prev])
    return item
  }, [])

  const updateContent = useCallback((id: string, patch: Partial<ContentIdea>) => {
    setContent((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch, updated_at: nowISO() } : c)))
  }, [])

  const deleteContent = useCallback((id: string) => {
    setContent((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const setContentStatus = useCallback((id: string, status: ContentStatus) => {
    setContent((prev) => prev.map((c) => (c.id === id ? { ...c, status, updated_at: nowISO() } : c)))
  }, [])

  const addCampaign = useCallback((input: NewCampaignInput): Campaign => {
    const item: Campaign = { ...input, id: uid("cp"), created_at: nowISO(), updated_at: nowISO() }
    setCampaigns((prev) => [item, ...prev])
    return item
  }, [])

  const updateCampaign = useCallback((id: string, patch: Partial<Campaign>) => {
    setCampaigns((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch, updated_at: nowISO() } : c)))
  }, [])

  const deleteCampaign = useCallback((id: string) => {
    setCampaigns((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const setCampaignStatus = useCallback((id: string, status: CampaignStatus) => {
    setCampaigns((prev) => prev.map((c) => (c.id === id ? { ...c, status, updated_at: nowISO() } : c)))
  }, [])

  const instantiateFromTemplate = useCallback((tpl: CampaignTemplate, startISO?: string): Campaign => {
    const { campaign, content: drafts } = instantiateTemplate(tpl, startISO)
    const created: Campaign = { ...campaign, id: uid("cp"), created_at: nowISO(), updated_at: nowISO() }
    setCampaigns((prev) => [created, ...prev])
    const now = nowISO()
    const newContent: ContentIdea[] = drafts.map((d) => ({
      ...d,
      campaign_id: created.id,
      id: uid("ct"),
      created_at: now,
      updated_at: now,
    }))
    setContent((prev) => [...newContent, ...prev])
    return created
  }, [])

  const performance = useMemo<MarketingPerformance>(
    () => ({
      planned_campaigns: campaigns.filter((c) => c.status === "planned").length,
      active_campaigns: campaigns.filter((c) => c.status === "active").length,
      completed_campaigns: campaigns.filter((c) => c.status === "completed").length,
      ideas: content.filter((c) => c.status === "idea").length,
      planned_content: content.filter((c) => c.status === "planned").length,
      in_production: content.filter((c) => c.status === "in_production").length,
      published: content.filter((c) => c.status === "published").length,
    }),
    [campaigns, content],
  )

  const value = useMemo<MarketingContextValue>(
    () => ({
      content,
      campaigns,
      addContent,
      updateContent,
      deleteContent,
      setContentStatus,
      addCampaign,
      updateCampaign,
      deleteCampaign,
      setCampaignStatus,
      instantiateFromTemplate,
      performance,
    }),
    [content, campaigns, addContent, updateContent, deleteContent, setContentStatus, addCampaign, updateCampaign, deleteCampaign, setCampaignStatus, instantiateFromTemplate, performance],
  )

  return <MarketingContext.Provider value={value}>{children}</MarketingContext.Provider>
}

export function useMarketingPlanner(): MarketingContextValue {
  const ctx = useContext(MarketingContext)
  if (!ctx) throw new Error("useMarketingPlanner must be used within a MarketingPlannerProvider")
  return ctx
}
