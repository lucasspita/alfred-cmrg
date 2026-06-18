"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Clock } from "lucide-react"
import { useGoogleStatus } from "@/lib/use-google-calendar"

export function SyncHistoryPanel() {
  const { status } = useGoogleStatus()

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(date))
  }

  const hasSynced = status.isConnected && !!status.lastSyncAt

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-foreground">Sync History</CardTitle>
        <CardDescription>
          Recent synchronization activity with your Google Calendar.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!status.isConnected ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p>No sync history yet.</p>
            <p className="text-sm">Connect your Google account to start syncing.</p>
          </div>
        ) : !hasSynced ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p>No syncs run yet.</p>
            <p className="text-sm">Use &quot;Sync Now&quot; to pull and push events.</p>
          </div>
        ) : (
          <div className="flex items-center gap-4 p-3 rounded-lg border border-border">
            <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-500" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm text-foreground">Last sync</span>
                <Badge variant="default" className="text-xs">
                  completed
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{formatDate(status.lastSyncAt!)}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
