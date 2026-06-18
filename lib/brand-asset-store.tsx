"use client"

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react"
import type { BrandAsset, AssetUsage } from "./types/brand-asset"

const STORAGE_KEY = "cafe-martinez-brand-assets-v1"

function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

function inDays(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

const SEED_ASSETS: BrandAsset[] = [
  {
    id: "seed-cappuccino",
    name: "Cappuccino - Foto principal",
    type: "product_photography",
    product: "Cappuccino",
    campaign: "Identidad de marca 2026",
    category: "coffee",
    season: "all_year",
    upload_date: daysAgo(120),
    tags: ["café", "latte art", "hero", "instagram"],
    notes: "Foto estrella para feed y menú. Alta resolución.",
    source: "Fotógrafo interno",
    preview_url: "/brand-assets/cappuccino-hero.png",
    file_name: "cappuccino-hero.png",
    mime_type: "image/png",
    size_bytes: 2_400_000,
    usage_history: [
      { id: uid(), date: daysAgo(12), context: "Instagram - posteo de feed", campaign: "Identidad de marca 2026" },
      { id: uid(), date: daysAgo(45), context: "Actualización de menú digital" },
    ],
  },
  {
    id: "seed-breakfast",
    name: "Desayuno completo - Spread",
    type: "image",
    product: "Combo desayuno",
    campaign: "Desayunos de invierno",
    category: "breakfast",
    season: "winter",
    upload_date: daysAgo(40),
    tags: ["desayuno", "medialunas", "combo", "promo"],
    notes: "Ideal para promo de desayuno 2x1.",
    source: "Agencia",
    preview_url: "/brand-assets/breakfast-spread.png",
    file_name: "breakfast-spread.png",
    mime_type: "image/png",
    size_bytes: 3_100_000,
    usage_history: [
      { id: uid(), date: daysAgo(20), context: "Campaña desayuno 2x1", campaign: "Desayunos de invierno" },
    ],
  },
  {
    id: "seed-bagel",
    name: "Bagel de salmón - Promo",
    type: "promotional_material",
    product: "Bagel de salmón",
    campaign: "Lanzamiento bagels",
    category: "bagels",
    season: "all_year",
    upload_date: daysAgo(15),
    tags: ["bagel", "salmón", "lanzamiento", "promo"],
    notes: "Pieza para vidriera y redes.",
    source: "Fotógrafo interno",
    preview_url: "/brand-assets/bagel-promo.png",
    file_name: "bagel-promo.png",
    mime_type: "image/png",
    size_bytes: 1_800_000,
    usage_history: [],
  },
  {
    id: "seed-winter-latte",
    name: "Latte de invierno - Estacional",
    type: "seasonal_asset",
    product: "Latte especiado",
    campaign: "Bebidas de invierno",
    category: "seasonal_drinks",
    season: "winter",
    upload_date: daysAgo(8),
    tags: ["invierno", "latte", "canela", "estacional"],
    notes: "Disponible solo durante la temporada de invierno.",
    source: "Agencia",
    expiration_date: inDays(45),
    preview_url: "/brand-assets/winter-latte.png",
    file_name: "winter-latte.png",
    mime_type: "image/png",
    size_bytes: 2_050_000,
    usage_history: [{ id: uid(), date: daysAgo(5), context: "Historia de Instagram" }],
  },
  {
    id: "seed-beans",
    name: "Granos de café - Packaging",
    type: "product_photography",
    product: "Café en grano 250g",
    campaign: "Venta de granos",
    category: "coffee_beans",
    season: "all_year",
    upload_date: daysAgo(200),
    tags: ["granos", "retail", "packaging", "ecommerce"],
    notes: "Para tienda online y cartelería de venta de grano.",
    source: "Fotógrafo interno",
    preview_url: "/brand-assets/coffee-beans-bag.png",
    file_name: "coffee-beans-bag.png",
    mime_type: "image/png",
    size_bytes: 2_700_000,
    usage_history: [{ id: uid(), date: daysAgo(140), context: "Tienda online - ficha de producto" }],
  },
  {
    id: "seed-family",
    name: "Familia en el café - Lifestyle",
    type: "image",
    product: "Experiencia familiar",
    campaign: "Eventos familiares",
    category: "family_events",
    season: "all_year",
    upload_date: daysAgo(75),
    tags: ["familia", "niños", "lifestyle", "merienda"],
    notes: "Refuerza el posicionamiento family-friendly.",
    source: "Agencia",
    preview_url: "/brand-assets/family-cafe.png",
    file_name: "family-cafe.png",
    mime_type: "image/png",
    size_bytes: 2_900_000,
    usage_history: [{ id: uid(), date: daysAgo(60), context: "Campaña Día del Niño", campaign: "Eventos familiares" }],
  },
  {
    id: "seed-logo",
    name: "Café Martínez - Logo principal",
    type: "logo",
    category: "coffee",
    season: "all_year",
    upload_date: daysAgo(365),
    tags: ["logo", "marca", "isologo"],
    notes: "Versión oficial. No alterar proporciones.",
    source: "Masterbrand",
    usage_history: [{ id: uid(), date: daysAgo(30), context: "Plantilla de email" }],
    external_ref: { provider: "masterbrand" },
  },
  {
    id: "seed-guidelines",
    name: "Manual de marca 2026",
    type: "brand_guidelines",
    category: "coffee",
    season: "all_year",
    upload_date: daysAgo(300),
    tags: ["manual", "marca", "guía", "pdf"],
    notes: "Lineamientos de color, tipografía y uso del logo.",
    source: "Masterbrand",
    file_name: "manual-marca-2026.pdf",
    mime_type: "application/pdf",
    size_bytes: 8_400_000,
    usage_history: [],
    external_ref: { provider: "masterbrand" },
  },
]

interface BrandAssetContextValue {
  assets: BrandAsset[]
  addAsset: (asset: Omit<BrandAsset, "id" | "usage_history">) => BrandAsset
  updateAsset: (id: string, patch: Partial<BrandAsset>) => void
  deleteAsset: (id: string) => void
  recordUsage: (id: string, usage: Omit<AssetUsage, "id">) => void
  getAsset: (id: string) => BrandAsset | undefined
  resetToSeed: () => void
}

const BrandAssetContext = createContext<BrandAssetContextValue | null>(null)

export function BrandAssetProvider({ children }: { children: ReactNode }) {
  const [assets, setAssets] = useState<BrandAsset[]>(SEED_ASSETS)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as BrandAsset[]
        if (Array.isArray(parsed)) setAssets(parsed)
      }
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(assets))
    } catch {
      // Storage may be full (e.g. large data-URL previews). Persist metadata without previews as a fallback.
      try {
        const slim = assets.map((a) =>
          a.preview_url?.startsWith("data:") ? { ...a, preview_url: undefined } : a,
        )
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slim))
      } catch {
        // give up silently
      }
    }
  }, [assets, hydrated])

  const addAsset = useCallback((asset: Omit<BrandAsset, "id" | "usage_history">) => {
    const created: BrandAsset = { ...asset, id: uid(), usage_history: [] }
    setAssets((prev) => [created, ...prev])
    return created
  }, [])

  const updateAsset = useCallback((id: string, patch: Partial<BrandAsset>) => {
    setAssets((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)))
  }, [])

  const deleteAsset = useCallback((id: string) => {
    setAssets((prev) => prev.filter((a) => a.id !== id))
  }, [])

  const recordUsage = useCallback((id: string, usage: Omit<AssetUsage, "id">) => {
    setAssets((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, usage_history: [...a.usage_history, { ...usage, id: uid() }] } : a,
      ),
    )
  }, [])

  const getAsset = useCallback((id: string) => assets.find((a) => a.id === id), [assets])

  const resetToSeed = useCallback(() => setAssets(SEED_ASSETS), [])

  return (
    <BrandAssetContext.Provider
      value={{ assets, addAsset, updateAsset, deleteAsset, recordUsage, getAsset, resetToSeed }}
    >
      {children}
    </BrandAssetContext.Provider>
  )
}

export function useBrandAssets(): BrandAssetContextValue {
  const ctx = useContext(BrandAssetContext)
  if (!ctx) throw new Error("useBrandAssets must be used within BrandAssetProvider")
  return ctx
}
