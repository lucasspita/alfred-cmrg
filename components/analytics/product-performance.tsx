import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown } from "lucide-react"

const products = [
  {
    name: "Espresso",
    sales: 847,
    revenue: "$4,235",
    percentage: 92,
    trend: "up" as const,
    change: "+12%",
  },
  {
    name: "Cappuccino",
    sales: 634,
    revenue: "$3,804",
    percentage: 78,
    trend: "up" as const,
    change: "+8%",
  },
  {
    name: "Latte",
    sales: 512,
    revenue: "$2,816",
    percentage: 65,
    trend: "up" as const,
    change: "+15%",
  },
  {
    name: "Cold Brew",
    sales: 423,
    revenue: "$2,115",
    percentage: 54,
    trend: "down" as const,
    change: "-3%",
  },
  {
    name: "Americano",
    sales: 389,
    revenue: "$1,556",
    percentage: 48,
    trend: "up" as const,
    change: "+5%",
  },
]

export function ProductPerformance() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-foreground">Top Products</CardTitle>
        <p className="text-sm text-muted-foreground">Best performing items this month</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {products.map((product, index) => (
          <div key={product.name} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-muted-foreground w-5">
                  {index + 1}.
                </span>
                <span className="text-sm font-medium text-foreground">{product.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">{product.sales} sold</span>
                <span className="text-sm font-medium text-foreground">{product.revenue}</span>
                <div
                  className={`flex items-center gap-1 text-xs ${
                    product.trend === "up" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {product.trend === "up" ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {product.change}
                </div>
              </div>
            </div>
            <Progress value={product.percentage} className="h-2" />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
