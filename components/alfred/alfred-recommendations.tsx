"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlfredAvatar } from "./alfred-avatar"
import { 
  TrendingUp, 
  AlertCircle, 
  Lightbulb, 
  Users,
  Calendar,
  Package
} from "lucide-react"

const recommendations = [
  {
    id: 1,
    icon: TrendingUp,
    title: "Optimización de Apertura",
    description: "Laura y Eduardo disponibles para turno matutino. Eduardo ideal para atención de clientes regulares.",
    type: "staffing",
    priority: "high",
  },
  {
    id: 2,
    icon: AlertCircle,
    title: "Cobertura Miércoles",
    description: "Natalia no disponible. Eliana y Mariana pueden cubrir sus funciones de caja y apertura.",
    type: "staffing",
    priority: "medium",
  },
  {
    id: 3,
    icon: Users,
    title: "Turno de Cierre",
    description: "Dante y Josué óptimos para cierre del viernes. Eliana como supervisora de turno.",
    type: "staffing",
    priority: "medium",
  },
  {
    id: 4,
    icon: Calendar,
    title: "Conteo de Inventario",
    description: "Próximo domingo: Mauro lidera conteo semanal. Confirmar equipo de apoyo.",
    type: "reminder",
    priority: "low",
  },
]

interface AlfredRecommendationsProps {
  onOpenChat?: () => void
}

export function AlfredRecommendations({ onOpenChat }: AlfredRecommendationsProps) {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <AlfredAvatar size="sm" showStatus status="online" />
          <div className="flex-1">
            <CardTitle className="text-base font-semibold text-foreground">
              Recomendaciones de Alfred
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Análisis operativo en tiempo real
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {recommendations.map((rec) => (
          <div
            key={rec.id}
            className="rounded-lg border border-border bg-secondary/30 p-3"
          >
            <div className="flex items-start gap-3">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${
                rec.priority === "high" 
                  ? "bg-amber-100 dark:bg-amber-900/30" 
                  : "bg-secondary"
              }`}>
                <rec.icon className={`h-4 w-4 ${
                  rec.priority === "high" 
                    ? "text-amber-600 dark:text-amber-400" 
                    : "text-muted-foreground"
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-foreground">{rec.title}</h4>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {rec.description}
                </p>
              </div>
            </div>
          </div>
        ))}
        {onOpenChat && (
          <Button variant="outline" className="w-full mt-2" onClick={onOpenChat}>
            Consultar a Alfred
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
