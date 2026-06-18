import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  FileText,
  Calendar,
  Package,
  Users,
  TrendingUp,
  Bell,
} from "lucide-react"

const commands = [
  {
    command: "/report",
    description: "Get sales report",
    icon: FileText,
  },
  {
    command: "/schedule",
    description: "View staff schedule",
    icon: Calendar,
  },
  {
    command: "/inventory",
    description: "Check stock levels",
    icon: Package,
  },
  {
    command: "/staff",
    description: "Staff on duty",
    icon: Users,
  },
  {
    command: "/analytics",
    description: "Quick insights",
    icon: TrendingUp,
  },
  {
    command: "/remind",
    description: "Set a reminder",
    icon: Bell,
  },
]

export function BotCommands() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-foreground">Bot Commands</CardTitle>
        <p className="text-sm text-muted-foreground">Quick actions via Telegram</p>
      </CardHeader>
      <CardContent className="space-y-2">
        {commands.map((cmd) => (
          <Button
            key={cmd.command}
            variant="outline"
            className="w-full justify-start h-auto py-3"
          >
            <cmd.icon className="h-4 w-4 mr-3 text-muted-foreground" />
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">{cmd.command}</p>
              <p className="text-xs text-muted-foreground">{cmd.description}</p>
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  )
}
