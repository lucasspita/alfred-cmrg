import { Card, CardContent } from "@/components/ui/card"
import { Users, Clock, UserCheck, UserX } from "lucide-react"

const summaryData = [
  {
    title: "Total Staff",
    value: "12",
    subtitle: "Active employees",
    icon: Users,
  },
  {
    title: "On Duty Now",
    value: "8",
    subtitle: "Currently working",
    icon: UserCheck,
  },
  {
    title: "Hours This Week",
    value: "284",
    subtitle: "Scheduled hours",
    icon: Clock,
  },
  {
    title: "Time Off",
    value: "2",
    subtitle: "Requests pending",
    icon: UserX,
  },
]

export function ShiftSummary() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {summaryData.map((item) => (
        <Card key={item.title} className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
                <item.icon className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground">{item.value}</h3>
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.subtitle}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
