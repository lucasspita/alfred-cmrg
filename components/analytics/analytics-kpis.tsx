import { Card, CardContent } from "@/components/ui/card"
import { DollarSign, ShoppingBag, TrendingUp, Users } from "lucide-react"

const kpis = [
  {
    title: "Total Revenue",
    value: "$48,352",
    change: "+14.2%",
    changeType: "positive" as const,
    icon: DollarSign,
    period: "This month",
  },
  {
    title: "Total Orders",
    value: "2,847",
    change: "+8.7%",
    changeType: "positive" as const,
    icon: ShoppingBag,
    period: "This month",
  },
  {
    title: "Average Order",
    value: "$16.98",
    change: "+5.1%",
    changeType: "positive" as const,
    icon: TrendingUp,
    period: "vs last month",
  },
  {
    title: "Unique Customers",
    value: "1,243",
    change: "+22.4%",
    changeType: "positive" as const,
    icon: Users,
    period: "This month",
  },
]

export function AnalyticsKpis() {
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
              <p className="text-xs text-muted-foreground mt-1">{kpi.period}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
