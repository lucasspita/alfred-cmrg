import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Send, Bot, User } from "lucide-react"

const messages = [
  {
    id: 1,
    type: "user",
    sender: "You",
    content: "Check today's sales report",
    time: "10:30 AM",
  },
  {
    id: 2,
    type: "bot",
    sender: "Brew Assistant",
    content: "Today's sales: $2,847 from 156 orders. That's 12.5% higher than yesterday! Top seller: Espresso (87 orders). Want me to send the full report?",
    time: "10:30 AM",
    action: "report_generated",
  },
  {
    id: 3,
    type: "user",
    sender: "You",
    content: "Remind me about staff meeting at 3pm",
    time: "11:15 AM",
  },
  {
    id: 4,
    type: "bot",
    sender: "Brew Assistant",
    content: "Reminder set for 3:00 PM today: Staff Meeting. I'll notify you 15 minutes before.",
    time: "11:15 AM",
    action: "reminder_set",
  },
  {
    id: 5,
    type: "user",
    sender: "You",
    content: "What's the inventory status for oat milk?",
    time: "2:45 PM",
  },
  {
    id: 6,
    type: "bot",
    sender: "Brew Assistant",
    content: "Oat milk status: 12 liters remaining. Based on current usage (avg 4L/day), you'll run out in ~3 days. Recommended: Place order tomorrow. Should I add it to your task list?",
    time: "2:45 PM",
    action: "inventory_check",
  },
  {
    id: 7,
    type: "user",
    sender: "You",
    content: "Yes, add to tasks",
    time: "2:46 PM",
  },
  {
    id: 8,
    type: "bot",
    sender: "Brew Assistant",
    content: "Done! Added 'Order oat milk' to your tasks with high priority, due tomorrow.",
    time: "2:46 PM",
    action: "task_created",
  },
]

const actionBadges = {
  report_generated: { label: "Report", color: "bg-blue-100 text-blue-700" },
  reminder_set: { label: "Reminder", color: "bg-green-100 text-green-700" },
  inventory_check: { label: "Inventory", color: "bg-amber-100 text-amber-700" },
  task_created: { label: "Task", color: "bg-purple-100 text-purple-700" },
}

export function MessageHistory() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold text-foreground">Brew Assistant</CardTitle>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                <span className="text-xs text-muted-foreground">Online</span>
              </div>
            </div>
          </div>
          <Badge variant="secondary" className="text-xs">Connected</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Messages */}
        <div className="space-y-4 h-[400px] overflow-y-auto mb-4 pr-2">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.type === "user" ? "flex-row-reverse" : ""}`}
            >
              <Avatar className="h-8 w-8 flex-shrink-0">
                <AvatarFallback
                  className={`text-xs ${
                    message.type === "bot"
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {message.type === "bot" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </AvatarFallback>
              </Avatar>
              <div
                className={`flex-1 max-w-[80%] ${message.type === "user" ? "text-right" : ""}`}
              >
                <div
                  className={`inline-block rounded-lg p-3 ${
                    message.type === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                </div>
                <div className={`flex items-center gap-2 mt-1 ${message.type === "user" ? "justify-end" : ""}`}>
                  <span className="text-xs text-muted-foreground">{message.time}</span>
                  {message.action && (
                    <Badge
                      variant="secondary"
                      className={`text-xs ${actionBadges[message.action as keyof typeof actionBadges]?.color}`}
                    >
                      {actionBadges[message.action as keyof typeof actionBadges]?.label}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="flex gap-2">
          <Input placeholder="Type a message..." className="flex-1" />
          <Button size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
