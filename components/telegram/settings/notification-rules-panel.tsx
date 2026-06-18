"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Bell, 
  Plus, 
  MoreVertical,
  Clock,
  Edit,
  Trash2,
  Copy,
  Play,
  Pause,
  AlertTriangle,
  Calendar,
  DollarSign,
  Package,
  ClipboardList,
  Users,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { sampleNotificationRules } from "@/lib/telegram-sample-data"
import type { NotificationRule, NotificationTrigger } from "@/lib/types/telegram"

const triggerIcons: Record<string, React.ElementType> = {
  shift_start: Clock,
  shift_end: Clock,
  task_due: ClipboardList,
  inventory_low: Package,
  sales_milestone: DollarSign,
  schedule_published: Calendar,
  shift_swap_request: Users,
  daily_summary: Calendar,
  weekly_summary: Calendar,
}

const triggerLabels: Record<string, string> = {
  shift_start: "Shift Start",
  shift_end: "Shift End",
  task_due: "Task Due",
  inventory_low: "Low Inventory",
  sales_milestone: "Sales Milestone",
  schedule_published: "Schedule Published",
  shift_swap_request: "Shift Swap Request",
  daily_summary: "Daily Summary",
  weekly_summary: "Weekly Summary",
}

export function NotificationRulesPanel() {
  const [rules, setRules] = useState(sampleNotificationRules)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingRule, setEditingRule] = useState<NotificationRule | null>(null)

  const handleToggleRule = (ruleId: string) => {
    setRules(prev => prev.map(rule =>
      rule.id === ruleId ? { ...rule, isActive: !rule.isActive } : rule
    ))
  }

  const handleDeleteRule = (ruleId: string) => {
    setRules(prev => prev.filter(rule => rule.id !== ruleId))
  }

  const handleDuplicateRule = (rule: NotificationRule) => {
    const newRule: NotificationRule = {
      ...rule,
      id: `rule_${Date.now()}`,
      name: `${rule.name} (Copy)`,
      isActive: false,
      createdAt: new Date(),
      lastTriggeredAt: undefined,
    }
    setRules(prev => [...prev, newRule])
  }

  const getTriggerDescription = (trigger: NotificationTrigger) => {
    switch (trigger.type) {
      case "shift_start":
        return `${trigger.minutesBefore} min before shift`
      case "shift_end":
        return `${trigger.minutesBefore} min before end`
      case "task_due":
        return `${trigger.minutesBefore} min before due`
      case "inventory_low":
        return `Below ${trigger.threshold} days supply`
      case "sales_milestone":
        return `Sales exceed $${trigger.amount.toLocaleString()}`
      case "schedule_published":
        return "When schedule is published"
      case "shift_swap_request":
        return "When swap is requested"
      case "daily_summary":
        return `Daily at ${trigger.time}`
      case "weekly_summary":
        return `Weekly on day ${trigger.dayOfWeek} at ${trigger.time}`
      default:
        return "Unknown trigger"
    }
  }

  const getTimeAgo = (date?: Date) => {
    if (!date) return "Never"
    const diff = Date.now() - date.getTime()
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (hours < 1) return "Just now"
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50">
              <Bell className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <CardTitle className="text-base">Notification Rules</CardTitle>
              <CardDescription className="text-sm">
                Configure automated notifications and alerts
              </CardDescription>
            </div>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Rule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Create Notification Rule</DialogTitle>
                <DialogDescription>
                  Set up automated notifications based on triggers.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Rule Name</Label>
                  <Input placeholder="e.g., Morning Shift Reminder" />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea 
                    placeholder="What does this rule do?"
                    className="resize-none"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Trigger Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select trigger" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="shift_start">Shift Start</SelectItem>
                        <SelectItem value="shift_end">Shift End</SelectItem>
                        <SelectItem value="task_due">Task Due</SelectItem>
                        <SelectItem value="inventory_low">Low Inventory</SelectItem>
                        <SelectItem value="sales_milestone">Sales Milestone</SelectItem>
                        <SelectItem value="schedule_published">Schedule Published</SelectItem>
                        <SelectItem value="shift_swap_request">Shift Swap Request</SelectItem>
                        <SelectItem value="daily_summary">Daily Summary</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Target Users</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select target" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Users</SelectItem>
                        <SelectItem value="managers">Managers Only</SelectItem>
                        <SelectItem value="staff">Staff Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Message Template</Label>
                  <Textarea 
                    placeholder="Use {{variables}} for dynamic content"
                    className="resize-none font-mono text-sm"
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground">
                    Available: {"{{shiftStart}}, {{shiftEnd}}, {{employeeName}}, {{taskTitle}}, {{date}}"}
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setIsAddDialogOpen(false)}>
                  Create Rule
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40px]">Active</TableHead>
                <TableHead>Rule</TableHead>
                <TableHead>Trigger</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Last Triggered</TableHead>
                <TableHead className="w-[60px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rules.map(rule => {
                const TriggerIcon = triggerIcons[rule.trigger.type] || AlertTriangle
                return (
                  <TableRow key={rule.id}>
                    <TableCell>
                      <Switch 
                        checked={rule.isActive}
                        onCheckedChange={() => handleToggleRule(rule.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium text-sm text-foreground">{rule.name}</div>
                        <div className="text-xs text-muted-foreground line-clamp-1">
                          {rule.description}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded bg-secondary">
                          <TriggerIcon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div>
                          <div className="text-sm font-medium">
                            {triggerLabels[rule.trigger.type]}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {getTriggerDescription(rule.trigger)}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        {typeof rule.targetUsers === "string" 
                          ? rule.targetUsers.charAt(0).toUpperCase() + rule.targetUsers.slice(1)
                          : `${rule.targetUsers.length} users`
                        }
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {getTimeAgo(rule.lastTriggeredAt)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditingRule(rule)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Rule
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDuplicateRule(rule)}>
                            <Copy className="h-4 w-4 mr-2" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleRule(rule.id)}>
                            {rule.isActive ? (
                              <>
                                <Pause className="h-4 w-4 mr-2" />
                                Disable
                              </>
                            ) : (
                              <>
                                <Play className="h-4 w-4 mr-2" />
                                Enable
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleDeleteRule(rule.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Rule
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </ScrollArea>

        {/* Summary */}
        <div className="flex items-center justify-between pt-4 border-t border-border text-xs text-muted-foreground">
          <span>
            {rules.filter(r => r.isActive).length} active rules
          </span>
          <span>
            {rules.filter(r => r.lastTriggeredAt && r.lastTriggeredAt > new Date(Date.now() - 24 * 60 * 60 * 1000)).length} triggered today
          </span>
        </div>

        {/* Edit Rule Dialog */}
        <Dialog open={!!editingRule} onOpenChange={() => setEditingRule(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Edit Notification Rule</DialogTitle>
              <DialogDescription>
                Modify the notification rule settings.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Rule Name</Label>
                <Input defaultValue={editingRule?.name} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea 
                  defaultValue={editingRule?.description}
                  className="resize-none"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Trigger Type</Label>
                  <Select defaultValue={editingRule?.trigger.type}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="shift_start">Shift Start</SelectItem>
                      <SelectItem value="shift_end">Shift End</SelectItem>
                      <SelectItem value="task_due">Task Due</SelectItem>
                      <SelectItem value="inventory_low">Low Inventory</SelectItem>
                      <SelectItem value="sales_milestone">Sales Milestone</SelectItem>
                      <SelectItem value="schedule_published">Schedule Published</SelectItem>
                      <SelectItem value="shift_swap_request">Shift Swap Request</SelectItem>
                      <SelectItem value="daily_summary">Daily Summary</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Target Users</Label>
                  <Select defaultValue={
                    typeof editingRule?.targetUsers === "string" 
                      ? editingRule.targetUsers 
                      : "custom"
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="managers">Managers Only</SelectItem>
                      <SelectItem value="staff">Staff Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Message Template</Label>
                <Textarea 
                  defaultValue={editingRule?.actions[0]?.template}
                  className="resize-none font-mono text-sm"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingRule(null)}>
                Cancel
              </Button>
              <Button onClick={() => setEditingRule(null)}>
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
