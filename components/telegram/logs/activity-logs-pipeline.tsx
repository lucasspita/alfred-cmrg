"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  MessageSquare, 
  Brain, 
  CheckSquare, 
  Send,
  ArrowRight,
  CheckCircle2,
} from "lucide-react"

const pipelineStages = [
  {
    id: "receive",
    name: "Receive",
    description: "Telegram webhook receives message",
    icon: MessageSquare,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    id: "detect",
    name: "AI Intent",
    description: "Detect intent & extract entities",
    icon: Brain,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  {
    id: "execute",
    name: "Execute",
    description: "Perform requested action",
    icon: CheckSquare,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
  },
  {
    id: "confirm",
    name: "Confirm",
    description: "Send confirmation message",
    icon: Send,
    color: "text-green-600",
    bgColor: "bg-green-50",
  },
]

export function ActivityLogsPipeline() {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-base">Command Processing Pipeline</CardTitle>
        <CardDescription className="text-sm">
          How messages flow through the system
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          {pipelineStages.map((stage, index) => (
            <div key={stage.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div className={`flex h-12 w-12 items-center justify-center rounded-full ${stage.bgColor} relative`}>
                  <stage.icon className={`h-6 w-6 ${stage.color}`} />
                  <CheckCircle2 className="absolute -bottom-1 -right-1 h-4 w-4 text-green-500 bg-white rounded-full" />
                </div>
                <div className="mt-2 text-center">
                  <p className="text-sm font-medium text-foreground">{stage.name}</p>
                  <p className="text-xs text-muted-foreground max-w-[120px]">{stage.description}</p>
                </div>
              </div>
              {index < pipelineStages.length - 1 && (
                <ArrowRight className="h-5 w-5 text-muted-foreground mx-4" />
              )}
            </div>
          ))}
        </div>

        {/* Example Flow */}
        <div className="mt-6 pt-4 border-t border-border">
          <p className="text-xs font-medium text-muted-foreground mb-3">Example Flow</p>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="font-mono text-xs">
              &quot;Remind me about meeting at 3pm&quot;
            </Badge>
            <ArrowRight className="h-3 w-3 text-muted-foreground" />
            <Badge variant="secondary" className="text-xs bg-purple-50 text-purple-700">
              create_reminder (95% confidence)
            </Badge>
            <ArrowRight className="h-3 w-3 text-muted-foreground" />
            <Badge variant="secondary" className="text-xs bg-amber-50 text-amber-700">
              Reminder created
            </Badge>
            <ArrowRight className="h-3 w-3 text-muted-foreground" />
            <Badge variant="secondary" className="text-xs bg-green-50 text-green-700">
              Confirmation sent
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
