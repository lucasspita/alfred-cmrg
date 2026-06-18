"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  MessageSquare,
  Bot,
} from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { sampleActivityLogs } from "@/lib/telegram-sample-data"
import type { TelegramActivityLog, ActivityAction } from "@/lib/types/telegram"

const actionLabels: Record<ActivityAction, { label: string; color: string }> = {
  message_received: { label: "Message", color: "bg-gray-100 text-gray-700" },
  intent_detected: { label: "Intent", color: "bg-purple-100 text-purple-700" },
  task_created: { label: "Task Created", color: "bg-green-100 text-green-700" },
  reminder_created: { label: "Reminder Created", color: "bg-blue-100 text-blue-700" },
  event_created: { label: "Event Created", color: "bg-indigo-100 text-indigo-700" },
  schedule_viewed: { label: "Schedule Viewed", color: "bg-cyan-100 text-cyan-700" },
  tasks_viewed: { label: "Tasks Viewed", color: "bg-teal-100 text-teal-700" },
  report_generated: { label: "Report Generated", color: "bg-amber-100 text-amber-700" },
  inventory_checked: { label: "Inventory Checked", color: "bg-orange-100 text-orange-700" },
  command_failed: { label: "Failed", color: "bg-red-100 text-red-700" },
  authorization_denied: { label: "Unauthorized", color: "bg-red-100 text-red-700" },
}

export function ActivityLogsTable() {
  const [logs] = useState(sampleActivityLogs)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "success" | "failed">("all")
  const [selectedLog, setSelectedLog] = useState<TelegramActivityLog | null>(null)

  const filteredLogs = logs
    .filter(log => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          log.username.toLowerCase().includes(query) ||
          log.messageContent.toLowerCase().includes(query) ||
          log.responseContent.toLowerCase().includes(query)
        )
      }
      return true
    })
    .filter(log => {
      if (statusFilter === "success") return log.success
      if (statusFilter === "failed") return !log.success
      return true
    })

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", { 
      hour: "numeric", 
      minute: "2-digit",
      hour12: true 
    })
  }

  const formatDate = (date: Date) => {
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return "Today"
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday"
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base">Activity Log</CardTitle>
            <CardDescription className="text-sm">
              Complete history of all Telegram interactions
            </CardDescription>
          </div>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search messages, users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
            <SelectTrigger className="w-[140px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="success">Success</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <ScrollArea className="h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">Status</TableHead>
                <TableHead className="w-[100px]">Time</TableHead>
                <TableHead className="w-[120px]">User</TableHead>
                <TableHead>Message</TableHead>
                <TableHead className="w-[140px]">Action</TableHead>
                <TableHead className="w-[80px]">Duration</TableHead>
                <TableHead className="w-[60px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map(log => (
                <TableRow key={log.id} className="cursor-pointer hover:bg-secondary/50">
                  <TableCell>
                    {log.success ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div className="font-medium">{formatTime(log.timestamp)}</div>
                      <div className="text-xs text-muted-foreground">{formatDate(log.timestamp)}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">@{log.username}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-foreground line-clamp-1 max-w-[300px]">
                      {log.messageContent}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="secondary" 
                      className={`text-xs ${actionLabels[log.action]?.color || ""}`}
                    >
                      {actionLabels[log.action]?.label || log.action}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {log.duration}ms
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => setSelectedLog(log)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>

        {/* Summary */}
        <div className="flex items-center justify-between pt-2 border-t border-border text-xs text-muted-foreground">
          <span>Showing {filteredLogs.length} of {logs.length} entries</span>
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>

        {/* Detail Dialog */}
        <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                Activity Detail
                {selectedLog?.success ? (
                  <Badge className="bg-green-100 text-green-700 text-xs">Success</Badge>
                ) : (
                  <Badge className="bg-red-100 text-red-700 text-xs">Failed</Badge>
                )}
              </DialogTitle>
            </DialogHeader>
            {selectedLog && (
              <div className="space-y-4">
                {/* Metadata */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Timestamp</p>
                    <p className="font-medium">{selectedLog.timestamp.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">User</p>
                    <p className="font-medium">@{selectedLog.username}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Intent</p>
                    <p className="font-medium">{selectedLog.intent || "Unknown"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Duration</p>
                    <p className="font-medium">{selectedLog.duration}ms</p>
                  </div>
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MessageSquare className="h-4 w-4" />
                    User Message
                  </div>
                  <div className="p-3 rounded-lg bg-secondary text-sm">
                    {selectedLog.messageContent}
                  </div>
                </div>

                {/* Response */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Bot className="h-4 w-4" />
                    Bot Response
                  </div>
                  <div className="p-3 rounded-lg bg-primary/10 text-sm whitespace-pre-line">
                    {selectedLog.responseContent}
                  </div>
                </div>

                {/* Metadata */}
                {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Additional Data</p>
                    <div className="p-3 rounded-lg bg-secondary font-mono text-xs">
                      {JSON.stringify(selectedLog.metadata, null, 2)}
                    </div>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
