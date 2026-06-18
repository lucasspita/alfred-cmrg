import {
  FileText,
  Image as ImageIcon,
  Film,
  Tag,
  CalendarDays,
  Megaphone,
  Flag,
  GraduationCap,
  CalendarRange,
  Trophy,
  MapPin,
  Banknote,
  Snowflake,
  Users,
  type LucideIcon,
} from "lucide-react"
import type { ContentType, MarketingEventType } from "@/lib/types/marketing-planner"

export const CONTENT_TYPE_ICONS: Record<ContentType, LucideIcon> = {
  post: ImageIcon,
  story: FileText,
  reel: Film,
  promotion: Tag,
  event: CalendarDays,
  campaign: Megaphone,
}

export const EVENT_TYPE_ICONS: Record<MarketingEventType, LucideIcon> = {
  holiday: Flag,
  commercial_date: Tag,
  public_payday: Banknote,
  retiree_payday: Banknote,
  school_holiday: GraduationCap,
  long_weekend: CalendarRange,
  football_event: Trophy,
  local_event: MapPin,
  season: Snowflake,
}

export const KIND_ICONS = {
  content: ImageIcon,
  promotion: Tag,
  community: Users,
  product_push: Megaphone,
} as const
