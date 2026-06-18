import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Clock } from "lucide-react"

const activities = [
  {
    id: 1,
    user: "Maria S.",
    initials: "MS",
    action: "Completed morning inventory check",
    time: "10 min ago",
    type: "task",
  },
  {
    id: 2,
    user: "Carlos R.",
    initials: "CR",
    action: "Clocked in for afternoon shift",
    time: "25 min ago",
    type: "staff",
  },
  {
    id: 3,
    user: "System",
    initials: "AI",
    action: "Generated weekly sales report",
    time: "1 hour ago",
    type: "system",
  },
  {
    id: 4,
    user: "Ana L.",
    initials: "AL",
    action: "Uploaded supplier invoice PDF",
    time: "2 hours ago",
    type: "upload",
  },
  {
    id: 5,
    user: "Telegram Bot",
    initials: "TB",
    action: "Reminded: Restock oat milk",
    time: "3 hours ago",
    type: "bot",
  },
]

export function RecentActivity() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-foreground">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback
                className={`text-xs ${
                  activity.type === "system" || activity.type === "bot"
                    ? "bg-accent text-accent-foreground"
                    : "bg-secondary text-secondary-foreground"
                }`}
              >
                {activity.initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground">
                <span className="font-medium">{activity.user}</span>
              </p>
              <p className="text-sm text-muted-foreground truncate">{activity.action}</p>
              <div className="flex items-center gap-1 mt-1">
                <Clock className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{activity.time}</span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
