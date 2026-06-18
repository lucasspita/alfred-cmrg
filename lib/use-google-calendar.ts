"use client"

// Client-side data layer for the Google Calendar integration.
// All Google access goes through our API routes (tokens stay server-side);
// these hooks just fetch JSON from those routes via SWR.

import useSWR from "swr"
import { useState } from "react"
import type { CalendarEvent, GoogleCalendar } from "./types/google-calendar"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export interface GoogleStatus {
  isConnected: boolean
  email?: string | null
  lastSyncAt?: string | null
  selectedCalendars?: string[]
  scope?: string
}

export interface GoogleConfig {
  clientIdLoaded: boolean
  clientSecretLoaded: boolean
  connectRouteAvailable: boolean
  callbackRouteAvailable: boolean
  configComplete: boolean
  missing: string[]
}

export function useGoogleConfig() {
  const { data, error, isLoading } = useSWR<GoogleConfig>("/api/google/config", fetcher, {
    revalidateOnFocus: false,
  })
  return {
    config:
      data ?? {
        clientIdLoaded: false,
        clientSecretLoaded: false,
        connectRouteAvailable: false,
        callbackRouteAvailable: false,
        configComplete: false,
        missing: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
      },
    isLoading,
    error,
  }
}

export interface GoogleDiagnostics {
  oauthAuthenticated: boolean
  accessTokenPresent: boolean
  calendarApiSuccessful: boolean
  calendarCount: number
  email?: string | null
  error?: string | null
}

export function useGoogleDiagnostics() {
  const { data, error, isLoading, mutate } = useSWR<GoogleDiagnostics>(
    "/api/google/diagnostics",
    fetcher,
    { revalidateOnFocus: true },
  )
  return {
    diagnostics:
      data ?? {
        oauthAuthenticated: false,
        accessTokenPresent: false,
        calendarApiSuccessful: false,
        calendarCount: 0,
        email: null,
        error: null,
      },
    isLoading,
    error,
    refresh: mutate,
  }
}

export function useGoogleStatus() {
  const { data, error, isLoading, mutate } = useSWR<GoogleStatus>("/api/google/status", fetcher, {
    revalidateOnFocus: true,
  })
  return {
    status: data ?? { isConnected: false },
    isLoading,
    error,
    refresh: mutate,
  }
}

export function useGoogleCalendars(enabled: boolean) {
  const { data, error, isLoading, mutate } = useSWR<{
    calendars: GoogleCalendar[]
    selectedCalendars: string[]
  }>(enabled ? "/api/google/calendars" : null, fetcher)
  return {
    calendars: data?.calendars ?? [],
    selectedCalendars: data?.selectedCalendars ?? ["primary"],
    isLoading,
    error,
    refresh: mutate,
  }
}

// Revives the ISO date strings returned by the API back into Date objects.
function reviveEvent(e: CalendarEvent): CalendarEvent {
  return {
    ...e,
    startDate: new Date(e.startDate),
    endDate: new Date(e.endDate),
    createdAt: new Date(e.createdAt),
    updatedAt: new Date(e.updatedAt),
  }
}

export function useGoogleEvents(enabled: boolean, range?: { timeMin?: Date; timeMax?: Date }) {
  const params = new URLSearchParams()
  if (range?.timeMin) params.set("timeMin", range.timeMin.toISOString())
  if (range?.timeMax) params.set("timeMax", range.timeMax.toISOString())
  const key = enabled ? `/api/google/events?${params.toString()}` : null

  const { data, error, isLoading, mutate } = useSWR<{ events: CalendarEvent[] }>(key, fetcher, {
    revalidateOnFocus: false,
  })

  return {
    events: (data?.events ?? []).map(reviveEvent),
    isLoading,
    error,
    refresh: mutate,
  }
}

// Imperative actions.

export function connectGoogle() {
  window.location.href = "/api/google/calendar/connect"
}

export function useGoogleActions() {
  const [isSyncing, setIsSyncing] = useState(false)
  const [isDisconnecting, setIsDisconnecting] = useState(false)

  async function disconnect(): Promise<void> {
    setIsDisconnecting(true)
    try {
      await fetch("/api/google/disconnect", { method: "POST" })
    } finally {
      setIsDisconnecting(false)
    }
  }

  async function syncNow(localEvents?: unknown[]): Promise<{
    pulled?: CalendarEvent[]
    pushed?: { localId: string; googleEventId: string; googleCalendarId: string }[]
    lastSyncAt?: string
    error?: string
  }> {
    setIsSyncing(true)
    try {
      const res = await fetch("/api/google/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ direction: "both", localEvents: localEvents ?? [] }),
      })
      const json = await res.json()
      if (!res.ok) return { error: json.error ?? "sync_failed" }
      return {
        pulled: (json.pulled ?? []).map(reviveEvent),
        pushed: json.pushed ?? [],
        lastSyncAt: json.lastSyncAt,
      }
    } catch (err) {
      return { error: err instanceof Error ? err.message : "sync_failed" }
    } finally {
      setIsSyncing(false)
    }
  }

  return { syncNow, disconnect, isSyncing, isDisconnecting }
}
