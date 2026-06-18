import { DollarSign, Users, Coffee, TrendingUp } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const kpis = [
  {
    title: "Today's Revenue",
    value: "$2,847",
    change: "+12.5%",
    changeType: "positive" as const,
    icon: DollarSign,
    description: "vs yesterday",
  },
  {
    title: "Orders Today",
    value: "156",
    change: "+8.2%",
    changeType: "positive" as const,
    icon: Coffee,
    description: "vs yesterday",
  },
  {
    title: "Staff On Duty",
    value: "8",
    change: "2 arriving",
    changeType: "neutral" as const,
    icon: Users,
    description: "at 2:00 PM",
  },
  {
    title: "Weekly Growth",
    value: "+18.3%",
    change: "+4.1%",
    changeType: "positive" as const,
    icon: TrendingUp,
    description: "vs last week",
  },
]

export function KpiCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {kpis.map((kpi) => (
        <Card key={kpi.title} className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                <kpi.icon className="h-5 w-5 text-muted-foreground" />
              </div>
              <span
                className={`text-xs font-medium ${
                  kpi.changeType === "positive"
                    ? "text-green-600"
                    : kpi.changeType === "negative"
                    ? "text-red-600"
                    : "text-muted-foreground"
                }`}
              >
                {kpi.change}
              </span>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold text-foreground">{kpi.value}</h3>
              <p className="text-sm text-muted-foreground">{kpi.title}</p>
              <p className="text-xs text-muted-foreground mt-1">{kpi.description}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
