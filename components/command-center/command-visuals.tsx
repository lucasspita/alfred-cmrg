import {
  CheckSquare,
  CheckCheck,
  UserPlus,
  Bell,
  CalendarClock,
  StickyNote,
  Megaphone,
  Truck,
  Users,
  CalendarOff,
  type LucideIcon,
} from "lucide-react"
import type { CommandIntent } from "@/lib/types/command-center"

export const INTENT_ICONS: Record<CommandIntent, LucideIcon> = {
  task: CheckSquare,
  complete_task: CheckCheck,
  assign_task: UserPlus,
  reminder: Bell,
  event: CalendarClock,
  note: StickyNote,
  marketing_idea: Megaphone,
  supplier_followup: Truck,
  staff_issue: Users,
  weekly_exception: CalendarOff,
}

/** Tailwind tone classes per intent for chips/icons (uses theme tokens). */
export const INTENT_TONE: Record<CommandIntent, string> = {
  task: "bg-primary/10 text-primary",
  complete_task: "bg-primary/10 text-primary",
  assign_task: "bg-accent/15 text-accent-foreground",
  reminder: "bg-accent/15 text-accent-foreground",
  event: "bg-primary/10 text-primary",
  note: "bg-muted text-muted-foreground",
  marketing_idea: "bg-accent/15 text-accent-foreground",
  supplier_followup: "bg-primary/10 text-primary",
  staff_issue: "bg-destructive/10 text-destructive",
  weekly_exception: "bg-destructive/10 text-destructive",
}

export function ConfidenceDot({ confidence }: { confidence: number }) {
  const tone =
    confidence >= 0.85 ? "bg-primary" : confidence >= 0.65 ? "bg-accent" : "bg-muted-foreground"
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <span className={`h-2 w-2 rounded-full ${tone}`} aria-hidden />
      {Math.round(confidence * 100)}%
    </span>
  )
}
