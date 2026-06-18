"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RefreshCw, CheckCircle2, Settings } from "lucide-react"
import Link from "next/link"
import { useGoogleStatus, useGoogleActions } from "@/lib/use-google-calendar"
import { useToast } from "@/hooks/use-toast"

export function GoogleSyncStatus() {
  const { status, refresh } = useGoogleStatus()
  const { syncNow, isSyncing } = useGoogleActions()
  const { toast } = useToast()

  const handleSync = async () => {
    const result = await syncNow()
    if (result.error) {
      toast({ title: "Sync failed", description: result.error, variant: "destructive" })
    } else {
      toast({
        title: "Sync complete",
        description: `${result.pulled?.length ?? 0} event(s) pulled, ${result.pushed?.length ?? 0} pushed.`,
      })
      await refresh()
    }
  }

  const formatLastSync = (date?: string | null) => {
    if (!date) return "Never"
    const diff = Date.now() - new Date(date).getTime()
    const minutes = Math.floor(diff / 60000)
    if (minutes < 1) return "Just now"
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    return new Date(date).toLocaleDateString()
  }

  if (!status.isConnected) {
    return (
      <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border">
        <div className="flex items-center gap-3">
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          <span className="text-sm text-muted-foreground">
            Connect Google Calendar to sync your events
          </span>
        </div>
        <Link href="/calendar/settings">
          <Button size="sm">Connect</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-green-600" />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-green-700 dark:text-green-400">
            Google Calendar Connected
          </span>
          {status.email && (
            <Badge variant="secondary" className="text-xs">
              {status.email}
            </Badge>
          )}
          <span className="text-xs text-muted-foreground">
            Last sync: {formatLastSync(status.lastSyncAt)}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleSync} disabled={isSyncing}>
          <RefreshCw className={`h-4 w-4 mr-1 ${isSyncing ? "animate-spin" : ""}`} />
          {isSyncing ? "Syncing..." : "Sync"}
        </Button>
        <Link href="/calendar/settings">
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
            <span className="sr-only">Calendar settings</span>
          </Button>
        </Link>
      </div>
    </div>
  )
}
