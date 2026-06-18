import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Sparkles, TrendingUp, AlertCircle, Lightbulb } from "lucide-react"

const recommendations = [
  {
    id: 1,
    icon: TrendingUp,
    title: "Peak Hour Insight",
    description: "Schedule 2 more baristas for Saturday 10AM-12PM. Last week saw 40% higher traffic.",
    type: "staffing",
  },
  {
    id: 2,
    icon: AlertCircle,
    title: "Inventory Alert",
    description: "Oat milk stock will run out in 3 days based on current usage patterns.",
    type: "inventory",
  },
  {
    id: 3,
    icon: Lightbulb,
    title: "Menu Suggestion",
    description: "Consider adding a seasonal pumpkin latte. Similar cafes saw 25% boost in fall sales.",
    type: "menu",
  },
]

export function AiRecommendations() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
            <Sparkles className="h-4 w-4 text-accent-foreground" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold text-foreground">AI Recommendations</CardTitle>
            <p className="text-xs text-muted-foreground">Powered by your assistant</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {recommendations.map((rec) => (
          <div
            key={rec.id}
            className="rounded-lg border border-border bg-secondary/30 p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary">
                <rec.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-medium text-foreground">{rec.title}</h4>
                <p className="text-sm text-muted-foreground mt-1">{rec.description}</p>
              </div>
            </div>
          </div>
        ))}
        <Button variant="outline" className="w-full mt-2">
          View All Insights
        </Button>
      </CardContent>
    </Card>
  )
}
