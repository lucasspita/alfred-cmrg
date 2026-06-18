import {
  CheckSquare,
  AlertTriangle,
  Users,
  Bell,
  AlertCircle,
  Megaphone,
  CalendarOff,
  CalendarDays,
  Banknote,
  Wallet,
  Package,
  Truck,
  Clock,
  TrendingUp,
  Snowflake,
  Sparkles,
  LineChart,
  Lightbulb,
  CalendarClock,
  type LucideIcon,
} from "lucide-react"
import type { BriefingIcon, BriefingSeverity } from "@/lib/types/executive-briefing"

// ============================================
// BRIEFING VISUALS
// Shared icon + severity token maps so every briefing surface looks
// consistent and stays themed via design tokens.
// ============================================

export const BRIEFING_ICONS: Record<BriefingIcon, LucideIcon> = {
  tasks: CheckSquare,
  overdue: AlertTriangle,
  meeting: Users,
  reminder: Bell,
  staffing: Users,
  alert: AlertCircle,
  marketing: Megaphone,
  exception: CalendarOff,
  holiday: CalendarDays,
  payday: Banknote,
  retiree: Wallet,
  inventory: Package,
  supplier: Truck,
  deadline: CalendarClock,
  sales: TrendingUp,
  seasonal: Snowflake,
  campaign: Sparkles,
  trend: LineChart,
  recommendation: Lightbulb,
}

interface SeverityStyle {
  dot: string
  text: string
  badge: string
}

export const SEVERITY_STYLES: Record<BriefingSeverity, SeverityStyle> = {
  critical: {
    dot: "bg-destructive",
    text: "text-destructive",
    badge: "bg-destructive/10 text-destructive border-destructive/20",
  },
  warning: {
    dot: "bg-amber-500",
    text: "text-amber-600 dark:text-amber-500",
    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-500 border-amber-500/20",
  },
  success: {
    dot: "bg-emerald-500",
    text: "text-emerald-600 dark:text-emerald-500",
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 border-emerald-500/20",
  },
  info: {
    dot: "bg-primary",
    text: "text-foreground",
    badge: "bg-primary/10 text-primary border-primary/20",
  },
}

export const STATUS_STYLES = {
  stable: { label: "Estable", badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 border-emerald-500/20" },
  attention: { label: "Requiere atención", badge: "bg-amber-500/10 text-amber-600 dark:text-amber-500 border-amber-500/20" },
  critical: { label: "Crítico", badge: "bg-destructive/10 text-destructive border-destructive/20" },
} as const

export const METRIC_TONE: Record<string, string> = {
  good: "text-emerald-600 dark:text-emerald-500",
  warn: "text-amber-600 dark:text-amber-500",
  bad: "text-destructive",
  neutral: "text-foreground",
}
