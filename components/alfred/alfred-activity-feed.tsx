"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlfredAvatar } from "./alfred-avatar"
import { 
  CheckCircle2, 
  AlertTriangle, 
  Info,
  Bell
} from "lucide-react"
import { cn } from "@/lib/utils"

interface ActivityItem {
  id: string
  type: "action" | "alert" | "info" | "reminder"
  message: string
  minutesAgo: number // Store as relative offset, not absolute time
}

// Define activities with relative time offsets (in minutes)
const activityData: ActivityItem[] = [
  {
    id: "1",
    type: "action",
    message: "Turno de Laura confirmado para mañana 6:00-14:00",
    minutesAgo: 15,
  },
  {
    id: "2",
    type: "alert",
    message: "Natalia no disponible miércoles - Eliana puede cubrir apertura",
    minutesAgo: 45,
  },
  {
    id: "3",
    type: "info",
    message: "Mauro completó el cierre de inventario mensual",
    minutesAgo: 120,
  },
  {
    id: "4",
    type: "reminder",
    message: "Recordatorio: Eduardo ideal para turno matutino con clientes mayores",
    minutesAgo: 180,
  },
]

const iconMap = {
  action: CheckCircle2,
  alert: AlertTriangle,
  info: Info,
  reminder: Bell,
}

const colorMap = {
  action: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
  alert: "text-amber-500 bg-amber-50 dark:bg-amber-950/30",
  info: "text-blue-500 bg-blue-50 dark:bg-blue-950/30",
  reminder: "text-violet-500 bg-violet-50 dark:bg-violet-950/30",
}

function formatRelativeTime(minutesAgo: number): string {
  if (minutesAgo < 60) {
    return `Hace ${minutesAgo} min`
  } else {
    const hours = Math.floor(minutesAgo / 60)
    return `Hace ${hours}h`
  }
}

export function AlfredActivityFeed() {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <AlfredAvatar size="sm" showStatus status="online" />
          <div>
            <CardTitle className="text-base font-semibold text-foreground">
              Actividad de Alfred
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Acciones recientes
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {activityData.map((item) => {
          const Icon = iconMap[item.type]
          return (
            <div
              key={item.id}
              className="flex items-start gap-3"
            >
              <div className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full shrink-0",
                colorMap[item.type]
              )}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground line-clamp-2">
                  {item.message}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {mounted ? formatRelativeTime(item.minutesAgo) : "—"}
                </p>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
