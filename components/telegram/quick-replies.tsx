import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const quickReplies = [
  "Show today's sales",
  "Who's working now?",
  "Check inventory",
  "Schedule reminder",
  "Weekly summary",
  "Staff hours report",
]

export function QuickReplies() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-foreground">Quick Replies</CardTitle>
        <p className="text-sm text-muted-foreground">Common questions</p>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {quickReplies.map((reply) => (
            <Button
              key={reply}
              variant="secondary"
              size="sm"
              className="text-xs"
            >
              {reply}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
