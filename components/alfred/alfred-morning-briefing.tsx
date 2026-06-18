"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlfredAvatar } from "./alfred-avatar"
import { 
  Users, 
  CheckSquare, 
  AlertTriangle, 
  Package,
  ChevronRight,
  MessageCircle 
} from "lucide-react"

interface MorningBriefingProps {
  staffCoverage?: number
  pendingTasks?: number
  operationalRisks?: number
  daysToStockCount?: number
  onOpenChat?: () => void
}

export function AlfredMorningBriefing({
  staffCoverage = 94,
  pendingTasks = 3,
  operationalRisks = 1,
  daysToStockCount = 5,
  onOpenChat
}: MorningBriefingProps) {
  const [greeting, setGreeting] = useState("Bienvenido")
  
  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) {
      setGreeting("Buenos días")
    } else if (hour < 18) {
      setGreeting("Buenas tardes")
    } else {
      setGreeting("Buenas noches")
    }
  }, [])

  return (
    <Card className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border-amber-200 dark:border-amber-800">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <AlfredAvatar size="lg" showStatus status="online" />
            <div>
              <CardTitle className="text-lg font-semibold text-foreground">
                {greeting}, Lucas
              </CardTitle>
              <p className="text-sm text-muted-foreground">Alfred en línea</p>
            </div>
          </div>
          {onOpenChat && (
            <Button variant="outline" size="sm" onClick={onOpenChat} className="gap-2">
              <MessageCircle className="h-4 w-4" />
              Conversar
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg bg-background/80 p-3 border border-border">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="h-4 w-4" />
              <span className="text-xs">Cobertura</span>
            </div>
            <p className="text-2xl font-bold text-foreground mt-1">{staffCoverage}%</p>
          </div>
          <div className="rounded-lg bg-background/80 p-3 border border-border">
            <div className="flex items-center gap-2 text-muted-foreground">
              <CheckSquare className="h-4 w-4" />
              <span className="text-xs">Tareas</span>
            </div>
            <p className="text-2xl font-bold text-foreground mt-1">{pendingTasks}</p>
          </div>
          <div className="rounded-lg bg-background/80 p-3 border border-border">
            <div className="flex items-center gap-2 text-muted-foreground">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-xs">Riesgos</span>
            </div>
            <p className={`text-2xl font-bold mt-1 ${operationalRisks > 0 ? "text-amber-600" : "text-emerald-600"}`}>
              {operationalRisks}
            </p>
          </div>
          <div className="rounded-lg bg-background/80 p-3 border border-border">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Package className="h-4 w-4" />
              <span className="text-xs">Stock</span>
            </div>
            <p className="text-2xl font-bold text-foreground mt-1">{daysToStockCount}d</p>
          </div>
        </div>

        {/* Recommendation */}
        <div className="rounded-lg bg-background/80 p-4 border border-border">
          <p className="text-sm font-medium text-foreground mb-2">Recomendación principal:</p>
          <p className="text-sm text-muted-foreground">
            Hoy: Laura y Eduardo en apertura. Mauro supervisando operaciones. Confirmar cobertura de cierre con Eliana.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" className="gap-1">
            Informe ejecutivo
            <ChevronRight className="h-3 w-3" />
          </Button>
          <Button variant="secondary" size="sm" className="gap-1">
            Ver horarios
            <ChevronRight className="h-3 w-3" />
          </Button>
          <Button variant="secondary" size="sm" className="gap-1">
            Prioridades del día
            <ChevronRight className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
