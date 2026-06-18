"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { CheckCircle2, XCircle, RefreshCw, LogOut, ExternalLink, AlertTriangle } from "lucide-react"
import {
  useGoogleStatus,
  useGoogleActions,
  useGoogleConfig,
  useGoogleDiagnostics,
  connectGoogle,
} from "@/lib/use-google-calendar"
import { useToast } from "@/hooks/use-toast"

export function GoogleConnectionPanel() {
  const { status, isLoading, refresh } = useGoogleStatus()
  const { config, isLoading: isConfigLoading } = useGoogleConfig()
  const { diagnostics, refresh: refreshDiagnostics } = useGoogleDiagnostics()
  const { syncNow, disconnect, isSyncing, isDisconnecting } = useGoogleActions()
  const { toast } = useToast()
  const [isConnecting, setIsConnecting] = useState(false)

  // Surface the ?success / ?error returned by the OAuth callback redirect.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get("success") === "connected") {
      toast({ title: "Google Calendar connected", description: "Your account is now linked." })
      refresh()
      refreshDiagnostics()
      window.history.replaceState({}, "", window.location.pathname)
    } else if (params.get("error")) {
      toast({
        title: "Connection failed",
        description: decodeURIComponent(params.get("error")!),
        variant: "destructive",
      })
      window.history.replaceState({}, "", window.location.pathname)
    }
  }, [toast, refresh, refreshDiagnostics])

  const handleConnect = () => {
    setIsConnecting(true)
    connectGoogle()
  }

  const handleDisconnect = async () => {
    await disconnect()
    await refresh()
    await refreshDiagnostics()
    toast({ title: "Disconnected", description: "Google Calendar has been unlinked." })
  }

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
    if (minutes < 60) return `${minutes} minutes ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours} hours ago`
    return new Date(date).toLocaleDateString()
  }

  const connected = status.isConnected

  return (
    <div className="space-y-4">
    <Card className="border-border bg-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-foreground">
              Google Calendar Connection
            </CardTitle>
            <CardDescription>
              Connect your Google Calendar to sync events bidirectionally.
            </CardDescription>
          </div>
          <Badge
            variant={connected ? "default" : "secondary"}
            className={connected ? "bg-green-600" : ""}
          >
            {connected ? (
              <>
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Connected
              </>
            ) : (
              <>
                <XCircle className="mr-1 h-3 w-3" />
                Not Connected
              </>
            )}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {connected ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {(status.email ?? "G").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-foreground">{status.email ?? "Google account"}</p>
                  <p className="text-sm text-muted-foreground">
                    Last synced: {formatLastSync(status.lastSyncAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleSync} disabled={isSyncing}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? "animate-spin" : ""}`} />
                  {isSyncing ? "Syncing..." : "Sync Now"}
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="text-destructive" disabled={isDisconnecting}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Disconnect
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Disconnect Google Calendar?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will stop syncing events between Brew & Assist and your Google Calendar.
                        Your existing events will be preserved in both systems.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDisconnect}
                        className="bg-destructive text-destructive-foreground"
                      >
                        Disconnect
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-6 rounded-lg border border-dashed border-border text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-4">
                <svg className="h-6 w-6" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              </div>
              <h3 className="font-medium text-foreground mb-2">Connect Google Calendar</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Sync your events, create calendar entries from tasks and commands, and keep
                everything in one place.
              </p>

              {!isConfigLoading && !config.configComplete && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-left"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                  <div className="text-sm">
                    <p className="font-medium text-destructive">OAuth configuration incomplete</p>
                    <p className="text-muted-foreground">
                      {`The following environment variable${config.missing.length > 1 ? "s are" : " is"} missing: `}
                      <span className="font-mono text-foreground">{config.missing.join(", ")}</span>
                      {". Add them in Project Settings, then reload this page."}
                    </p>
                  </div>
                </div>
              )}

              <Button onClick={handleConnect} disabled={isConnecting || !config.configComplete}>
                {isConnecting ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Redirecting...
                  </>
                ) : (
                  <>
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Connect with Google Calendar
                  </>
                )}
              </Button>
            </div>

            <div className="text-xs text-muted-foreground">
              <p>By connecting, you authorize Brew & Assist to:</p>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>View and manage your calendar events</li>
                <li>Create new events on your behalf</li>
                <li>Access your calendar list</li>
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-foreground">
            Connection Debug
          </CardTitle>
          <CardDescription>Live diagnostic of the real Google Calendar connection.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-2 text-sm">
            <DebugRow label="OAuth authenticated" ok={diagnostics.oauthAuthenticated} />
            <DebugRow label="Google access token present" ok={diagnostics.accessTokenPresent} />
            <DebugRow label="Calendar API request successful" ok={diagnostics.calendarApiSuccessful} />
            <li className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Number of calendars returned</span>
              <span className="font-medium text-foreground tabular-nums">
                {diagnostics.calendarCount}
              </span>
            </li>
            {diagnostics.email && (
              <li className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Authenticated Google email</span>
                <span className="font-medium text-foreground truncate max-w-[60%]">
                  {diagnostics.email}
                </span>
              </li>
            )}
          </ul>

          {diagnostics.error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <div className="text-sm">
                <p className="font-medium text-destructive">Calendar API error</p>
                <p className="font-mono text-xs text-muted-foreground break-all">
                  {diagnostics.error}
                </p>
              </div>
            </div>
          )}

          <div className="border-t border-border pt-3">
            <p className="mb-2 text-xs font-medium text-muted-foreground">OAuth configuration</p>
            <ul className="space-y-2 text-sm">
              <DebugRow label="GOOGLE_CLIENT_ID loaded" ok={config.clientIdLoaded} />
              <DebugRow label="GOOGLE_CLIENT_SECRET loaded" ok={config.clientSecretLoaded} />
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function DebugRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <li className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={`inline-flex items-center gap-1 font-medium ${ok ? "text-green-600" : "text-destructive"}`}
      >
        {ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
        {ok ? "YES" : "NO"}
      </span>
    </li>
  )
}
