import { Card, CardContent } from "@/components/ui/card"
import { MessageCircle, Bot, CheckCircle, Clock } from "lucide-react"

const stats = [
  {
    title: "Messages Today",
    value: "24",
    subtitle: "Processed",
    icon: MessageCircle,
    color: "text-blue-600 bg-blue-100",
  },
  {
    title: "Bot Actions",
    value: "18",
    subtitle: "Automated tasks",
    icon: Bot,
    color: "text-purple-600 bg-purple-100",
  },
  {
    title: "Completed",
    value: "15",
    subtitle: "Reminders sent",
    icon: CheckCircle,
    color: "text-green-600 bg-green-100",
  },
  {
    title: "Pending",
    value: "3",
    subtitle: "Awaiting response",
    icon: Clock,
    color: "text-amber-600 bg-amber-100",
  },
]

export function TelegramStats() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground">{stat.value}</h3>
                <p className="text-sm font-medium text-foreground">{stat.title}</p>
                <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
