import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, FileSpreadsheet, FileText, Calendar, Users } from "lucide-react"

const actions = [
  {
    icon: FileSpreadsheet,
    label: "Upload Excel",
    description: "Import sales data",
    color: "bg-green-100 text-green-700",
  },
  {
    icon: FileText,
    label: "Upload PDF",
    description: "Add reports",
    color: "bg-blue-100 text-blue-700",
  },
  {
    icon: Calendar,
    label: "Schedule",
    description: "Plan shifts",
    color: "bg-amber-100 text-amber-700",
  },
  {
    icon: Users,
    label: "Staff",
    description: "Manage team",
    color: "bg-purple-100 text-purple-700",
  },
]

export function QuickActions() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-foreground">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => (
            <Button
              key={action.label}
              variant="outline"
              className="h-auto flex-col items-center gap-2 p-4 hover:bg-secondary"
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${action.color}`}>
                <action.icon className="h-5 w-5" />
              </div>
              <div className="text-center">
                <span className="text-sm font-medium text-foreground">{action.label}</span>
                <p className="text-xs text-muted-foreground">{action.description}</p>
              </div>
            </Button>
          ))}
        </div>
        <div className="mt-4 rounded-lg border-2 border-dashed border-border bg-secondary/30 p-6 text-center">
          <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium text-foreground">Drop files here</p>
          <p className="text-xs text-muted-foreground">Excel, PDF supported</p>
        </div>
      </CardContent>
    </Card>
  )
}
