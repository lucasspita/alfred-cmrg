"use client"

import {
  ImageIcon,
  Video,
  Sparkles,
  BookOpen,
  Package,
  Camera,
  Snowflake,
  Megaphone,
  Building2,
  FileText,
  type LucideIcon,
} from "lucide-react"
import type { AssetType } from "@/lib/types/brand-asset"

export const ASSET_TYPE_ICONS: Record<AssetType, LucideIcon> = {
  image: ImageIcon,
  video: Video,
  logo: Sparkles,
  brand_guidelines: BookOpen,
  campaign_kit: Package,
  product_photography: Camera,
  seasonal_asset: Snowflake,
  promotional_material: Megaphone,
  corporate_content: Building2,
}

export function AssetTypeIcon({ type, className }: { type: AssetType; className?: string }) {
  const Icon = ASSET_TYPE_ICONS[type] ?? FileText
  return <Icon className={className} aria-hidden="true" />
}
