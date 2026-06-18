"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import type { CalendarSyncConfig } from "@/lib/types/google-calendar"

// Neutral defaults for sync preferences. These are user-editable settings,
// not Google account data — no fake calendars or accounts are referenced.
const defaultSyncConfig: CalendarSyncConfig = {
  enabled: true,
  selectedCalendars: ["primary"],
  syncDirection: "both",
  autoSync: true,
  syncIntervalMinutes: 15,
  syncPastDays: 7,
  syncFutureDays: 30,
  conflictResolution: "google_wins",
  syncCategories: {
    meetings: true,
    tasks: true,
    reminders: true,
    shifts: true,
    personal: true,
  },
  notifications: {
    onSyncComplete: false,
    onSyncError: true,
    onConflict: true,
  },
}

export function SyncSettingsPanel() {
  const [config, setConfig] = useState<CalendarSyncConfig>(defaultSyncConfig)

  const updateConfig = <K extends keyof CalendarSyncConfig>(
    key: K,
    value: CalendarSyncConfig[K]
  ) => {
    setConfig({ ...config, [key]: value })
  }

  const updateSyncCategories = (category: keyof CalendarSyncConfig["syncCategories"], value: boolean) => {
    setConfig({
      ...config,
      syncCategories: { ...config.syncCategories, [category]: value },
    })
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-foreground">
          Sync Settings
        </CardTitle>
        <CardDescription>
          Configure how events are synchronized between systems.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Auto Sync */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="auto-sync">Auto Sync</Label>
            <p className="text-xs text-muted-foreground">
              Automatically sync events in the background
            </p>
          </div>
          <Switch
            id="auto-sync"
            checked={config.autoSync}
            onCheckedChange={(checked) => updateConfig("autoSync", checked)}
          />
        </div>

        {/* Sync Interval */}
        <div className="space-y-2">
          <Label>Sync Interval</Label>
          <Select
            value={config.syncIntervalMinutes.toString()}
            onValueChange={(value) => updateConfig("syncIntervalMinutes", parseInt(value))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">Every 5 minutes</SelectItem>
              <SelectItem value="15">Every 15 minutes</SelectItem>
              <SelectItem value="30">Every 30 minutes</SelectItem>
              <SelectItem value="60">Every hour</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Sync Direction */}
        <div className="space-y-2">
          <Label>Sync Direction</Label>
          <Select
            value={config.syncDirection}
            onValueChange={(value: CalendarSyncConfig["syncDirection"]) =>
              updateConfig("syncDirection", value)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="both">Bidirectional</SelectItem>
              <SelectItem value="google_to_local">Google to Brew & Assist only</SelectItem>
              <SelectItem value="local_to_google">Brew & Assist to Google only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Sync Range */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Past Events (days)</Label>
            <Input
              type="number"
              min={0}
              max={365}
              value={config.syncPastDays}
              onChange={(e) => updateConfig("syncPastDays", parseInt(e.target.value) || 0)}
            />
          </div>
          <div className="space-y-2">
            <Label>Future Events (days)</Label>
            <Input
              type="number"
              min={1}
              max={365}
              value={config.syncFutureDays}
              onChange={(e) => updateConfig("syncFutureDays", parseInt(e.target.value) || 30)}
            />
          </div>
        </div>

        <Separator />

        {/* Event Categories */}
        <div className="space-y-3">
          <Label>Event Categories to Sync</Label>
          <div className="space-y-2">
            {Object.entries(config.syncCategories).map(([category, enabled]) => (
              <div key={category} className="flex items-center justify-between">
                <span className="text-sm capitalize">{category}</span>
                <Switch
                  checked={enabled}
                  onCheckedChange={(checked) =>
                    updateSyncCategories(category as keyof CalendarSyncConfig["syncCategories"], checked)
                  }
                />
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Conflict Resolution */}
        <div className="space-y-2">
          <Label>Conflict Resolution</Label>
          <Select
            value={config.conflictResolution}
            onValueChange={(value: CalendarSyncConfig["conflictResolution"]) =>
              updateConfig("conflictResolution", value)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="google_wins">Google Calendar wins</SelectItem>
              <SelectItem value="local_wins">Brew & Assist wins</SelectItem>
              <SelectItem value="manual">Ask me each time</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            How to handle conflicts when the same event is modified in both places
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
