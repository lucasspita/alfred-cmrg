// Google Calendar API Client
// Handles OAuth flow, API calls, and sync operations

import type {
  GoogleOAuthTokens,
  GoogleOAuthState,
  GoogleCalendar,
  GoogleCalendarEvent,
  CalendarEvent,
  CreateEventRequest,
  UpdateEventRequest,
  EventQueryParams,
  SyncOperation,
  SyncConflict,
  CalendarSyncConfig,
  DailyAgenda,
  WeeklyAgenda,
  TimeSlot,
} from "./types/google-calendar"

// ============================================
// OAUTH CONFIGURATION
// ============================================

const GOOGLE_OAUTH_CONFIG = {
  clientId: process.env.GOOGLE_CLIENT_ID || "",
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  redirectUri: process.env.GOOGLE_REDIRECT_URI || "http://localhost:3000/api/auth/google/callback",
  scopes: [
    "https://www.googleapis.com/auth/calendar",
    "https://www.googleapis.com/auth/calendar.events",
    "https://www.googleapis.com/auth/userinfo.email",
  ],
}

// ============================================
// OAUTH FLOW
// ============================================

// The OAuth callback path. The full redirect URI is built dynamically from the
// request origin so it works across the v0 preview and production deployments.
export const GOOGLE_CALLBACK_PATH = "/api/auth/google/callback"

// Builds the public origin + callback path from a request's forwarded headers.
// This must produce the exact same string for both the auth redirect and the
// token exchange, and must match an authorized redirect URI in Google Cloud.
export function redirectUriFromRequest(request: Request): string {
  const proto = request.headers.get("x-forwarded-proto") ?? "https"
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "localhost:3000"
  return `${proto}://${host}${GOOGLE_CALLBACK_PATH}`
}

export function getGoogleAuthUrl(state?: string, redirectUri?: string): string {
  const params = new URLSearchParams({
    client_id: GOOGLE_OAUTH_CONFIG.clientId,
    redirect_uri: redirectUri || GOOGLE_OAUTH_CONFIG.redirectUri,
    response_type: "code",
    scope: GOOGLE_OAUTH_CONFIG.scopes.join(" "),
    access_type: "offline",
    prompt: "consent",
    ...(state && { state }),
  })

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
}

export async function exchangeCodeForTokens(code: string, redirectUri?: string): Promise<GoogleOAuthTokens> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: GOOGLE_OAUTH_CONFIG.clientId,
      client_secret: GOOGLE_OAUTH_CONFIG.clientSecret,
      redirect_uri: redirectUri || GOOGLE_OAUTH_CONFIG.redirectUri,
      grant_type: "authorization_code",
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to exchange code: ${error.error_description || error.error}`)
  }

  const data = await response.json()

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: new Date(Date.now() + data.expires_in * 1000),
    scope: data.scope,
    tokenType: data.token_type,
  }
}

export async function refreshAccessToken(refreshToken: string): Promise<GoogleOAuthTokens> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: GOOGLE_OAUTH_CONFIG.clientId,
      client_secret: GOOGLE_OAUTH_CONFIG.clientSecret,
      grant_type: "refresh_token",
    }),
  })

  if (!response.ok) {
    throw new Error("Failed to refresh access token")
  }

  const data = await response.json()

  return {
    accessToken: data.access_token,
    refreshToken: refreshToken, // Refresh token stays the same
    expiresAt: new Date(Date.now() + data.expires_in * 1000),
    scope: data.scope,
    tokenType: data.token_type,
  }
}

export async function revokeTokens(accessToken: string): Promise<void> {
  await fetch(`https://oauth2.googleapis.com/revoke?token=${accessToken}`, {
    method: "POST",
  })
}

export async function getUserEmail(accessToken: string): Promise<string | undefined> {
  try {
    const response = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!response.ok) return undefined
    const data = await response.json()
    return data.email as string | undefined
  } catch {
    return undefined
  }
}

// ============================================
// API CLIENT CLASS
// ============================================

export class GoogleCalendarClient {
  private tokens: GoogleOAuthTokens
  private onTokenRefresh?: (tokens: GoogleOAuthTokens) => void

  constructor(tokens: GoogleOAuthTokens, onTokenRefresh?: (tokens: GoogleOAuthTokens) => void) {
    this.tokens = tokens
    this.onTokenRefresh = onTokenRefresh
  }

  private async getValidAccessToken(): Promise<string> {
    // Check if token is expired or about to expire (within 5 minutes)
    const expiresIn = this.tokens.expiresAt.getTime() - Date.now()
    if (expiresIn < 5 * 60 * 1000) {
      const newTokens = await refreshAccessToken(this.tokens.refreshToken)
      this.tokens = newTokens
      this.onTokenRefresh?.(newTokens)
    }
    return this.tokens.accessToken
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const accessToken = await this.getValidAccessToken()

    const response = await fetch(`https://www.googleapis.com/calendar/v3${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: { message: response.statusText } }))
      throw new Error(error.error?.message || `API request failed: ${response.status}`)
    }

    if (response.status === 204) {
      return {} as T
    }

    return response.json()
  }

  // ============================================
  // CALENDAR LIST OPERATIONS
  // ============================================

  async listCalendars(): Promise<GoogleCalendar[]> {
    const data = await this.request<{ items: GoogleCalendar[] }>("/users/me/calendarList")
    return data.items || []
  }

  async getCalendar(calendarId: string): Promise<GoogleCalendar> {
    return this.request<GoogleCalendar>(`/users/me/calendarList/${encodeURIComponent(calendarId)}`)
  }

  // ============================================
  // EVENT OPERATIONS
  // ============================================

  async listEvents(
    calendarId: string,
    options: {
      timeMin?: Date
      timeMax?: Date
      maxResults?: number
      singleEvents?: boolean
      orderBy?: "startTime" | "updated"
      pageToken?: string
      syncToken?: string
    } = {}
  ): Promise<{ events: GoogleCalendarEvent[]; nextPageToken?: string; nextSyncToken?: string }> {
    const params = new URLSearchParams()

    if (options.timeMin) params.set("timeMin", options.timeMin.toISOString())
    if (options.timeMax) params.set("timeMax", options.timeMax.toISOString())
    if (options.maxResults) params.set("maxResults", options.maxResults.toString())
    if (options.singleEvents !== undefined) params.set("singleEvents", options.singleEvents.toString())
    if (options.orderBy) params.set("orderBy", options.orderBy)
    if (options.pageToken) params.set("pageToken", options.pageToken)
    if (options.syncToken) params.set("syncToken", options.syncToken)

    const data = await this.request<{
      items: GoogleCalendarEvent[]
      nextPageToken?: string
      nextSyncToken?: string
    }>(`/calendars/${encodeURIComponent(calendarId)}/events?${params.toString()}`)

    return {
      events: data.items || [],
      nextPageToken: data.nextPageToken,
      nextSyncToken: data.nextSyncToken,
    }
  }

  async getEvent(calendarId: string, eventId: string): Promise<GoogleCalendarEvent> {
    return this.request<GoogleCalendarEvent>(
      `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`
    )
  }

  async createEvent(
    calendarId: string,
    event: Partial<GoogleCalendarEvent>
  ): Promise<GoogleCalendarEvent> {
    return this.request<GoogleCalendarEvent>(
      `/calendars/${encodeURIComponent(calendarId)}/events`,
      {
        method: "POST",
        body: JSON.stringify(event),
      }
    )
  }

  async updateEvent(
    calendarId: string,
    eventId: string,
    event: Partial<GoogleCalendarEvent>
  ): Promise<GoogleCalendarEvent> {
    return this.request<GoogleCalendarEvent>(
      `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(event),
      }
    )
  }

  async deleteEvent(calendarId: string, eventId: string): Promise<void> {
    await this.request<void>(
      `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
      { method: "DELETE" }
    )
  }

  // ============================================
  // QUICK ADD (Natural Language)
  // ============================================

  async quickAddEvent(calendarId: string, text: string): Promise<GoogleCalendarEvent> {
    return this.request<GoogleCalendarEvent>(
      `/calendars/${encodeURIComponent(calendarId)}/events/quickAdd?text=${encodeURIComponent(text)}`,
      { method: "POST" }
    )
  }
}

// ============================================
// EVENT MAPPING HELPERS (shared)
// ============================================

// Converts a Google Calendar event into our local CalendarEvent shape.
export function mapGoogleToLocalEvent(
  googleEvent: GoogleCalendarEvent,
  calendarId: string,
): CalendarEvent {
  const startDate = googleEvent.start.dateTime
    ? new Date(googleEvent.start.dateTime)
    : new Date(googleEvent.start.date + "T00:00:00")

  const endDate = googleEvent.end.dateTime
    ? new Date(googleEvent.end.dateTime)
    : new Date(googleEvent.end.date + "T23:59:59")

  const isAllDay = !googleEvent.start.dateTime

  return {
    id: `google_${googleEvent.id}`,
    title: googleEvent.summary || "(No title)",
    description: googleEvent.description,
    location: googleEvent.location,
    startDate,
    endDate,
    isAllDay,
    type: "external",
    status: googleEvent.status === "cancelled" ? "cancelled" : "scheduled",
    color: googleEvent.colorId,
    source: "google_calendar",
    sourceId: googleEvent.id,
    googleEventId: googleEvent.id,
    googleCalendarId: calendarId,
    attendees: googleEvent.attendees?.map((a) => a.email) || [],
    reminders:
      googleEvent.reminders?.overrides?.map((r) => ({
        type: r.method === "email" ? ("email" as const) : ("notification" as const),
        minutesBefore: r.minutes,
        sent: false,
      })) || [],
    createdAt: googleEvent.created ? new Date(googleEvent.created) : new Date(),
    updatedAt: googleEvent.updated ? new Date(googleEvent.updated) : new Date(),
    createdBy: googleEvent.creator?.email || "unknown",
    createdVia: "google_sync",
  }
}

// Converts a local CalendarEvent into the Google event payload format.
export function mapLocalToGoogleEvent(event: {
  title: string
  description?: string
  location?: string
  startDate: Date
  endDate: Date
  isAllDay?: boolean
  status?: "scheduled" | "completed" | "cancelled"
  attendees?: string[]
  reminders?: { type: string; minutesBefore: number }[]
}): Partial<GoogleCalendarEvent> {
  const googleEvent: Partial<GoogleCalendarEvent> = {
    summary: event.title,
    description: event.description,
    location: event.location,
    status: event.status === "cancelled" ? "cancelled" : "confirmed",
  }

  if (event.isAllDay) {
    googleEvent.start = { date: event.startDate.toISOString().split("T")[0] }
    googleEvent.end = { date: event.endDate.toISOString().split("T")[0] }
  } else {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    googleEvent.start = { dateTime: event.startDate.toISOString(), timeZone }
    googleEvent.end = { dateTime: event.endDate.toISOString(), timeZone }
  }

  if (event.attendees?.length) {
    googleEvent.attendees = event.attendees.map((email) => ({ email }))
  }

  if (event.reminders?.length) {
    googleEvent.reminders = {
      useDefault: false,
      overrides: event.reminders.map((r) => ({
        method: r.type === "email" ? ("email" as const) : ("popup" as const),
        minutes: r.minutesBefore,
      })),
    }
  }

  return googleEvent
}

// ============================================
// CALENDAR SYNC SERVICE
// ============================================

export class CalendarSyncService {
  private client: GoogleCalendarClient
  private config: CalendarSyncConfig
  private syncTokens: Map<string, string> = new Map()

  constructor(client: GoogleCalendarClient, config: CalendarSyncConfig) {
    this.client = client
    this.config = config
  }

  // Convert Google event to local event
  private googleToLocal(googleEvent: GoogleCalendarEvent, calendarId: string): CalendarEvent {
    const startDate = googleEvent.start.dateTime
      ? new Date(googleEvent.start.dateTime)
      : new Date(googleEvent.start.date + "T00:00:00")

    const endDate = googleEvent.end.dateTime
      ? new Date(googleEvent.end.dateTime)
      : new Date(googleEvent.end.date + "T23:59:59")

    const isAllDay = !googleEvent.start.dateTime

    return {
      id: `google_${googleEvent.id}`,
      title: googleEvent.summary || "(No title)",
      description: googleEvent.description,
      location: googleEvent.location,
      startDate,
      endDate,
      isAllDay,
      type: "external",
      status: googleEvent.status === "cancelled" ? "cancelled" : "scheduled",
      color: googleEvent.colorId,
      source: "google_calendar",
      sourceId: googleEvent.id,
      googleEventId: googleEvent.id,
      googleCalendarId: calendarId,
      attendees: googleEvent.attendees?.map((a) => a.email) || [],
      reminders: googleEvent.reminders?.overrides?.map((r) => ({
        type: r.method === "email" ? "email" : "notification",
        minutesBefore: r.minutes,
        sent: false,
      })) || [],
      createdAt: new Date(googleEvent.created),
      updatedAt: new Date(googleEvent.updated),
      createdBy: googleEvent.creator?.email || "unknown",
      createdVia: "google_sync",
    }
  }

  // Convert local event to Google event format
  private localToGoogle(event: CalendarEvent): Partial<GoogleCalendarEvent> {
    const googleEvent: Partial<GoogleCalendarEvent> = {
      summary: event.title,
      description: event.description,
      location: event.location,
      status: event.status === "cancelled" ? "cancelled" : "confirmed",
    }

    if (event.isAllDay) {
      googleEvent.start = {
        date: event.startDate.toISOString().split("T")[0],
      }
      googleEvent.end = {
        date: event.endDate.toISOString().split("T")[0],
      }
    } else {
      googleEvent.start = {
        dateTime: event.startDate.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }
      googleEvent.end = {
        dateTime: event.endDate.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }
    }

    if (event.attendees?.length) {
      googleEvent.attendees = event.attendees.map((email) => ({ email }))
    }

    if (event.reminders?.length) {
      googleEvent.reminders = {
        useDefault: false,
        overrides: event.reminders.map((r) => ({
          method: r.type === "email" ? "email" : "popup",
          minutes: r.minutesBefore,
        })),
      }
    }

    return googleEvent
  }

  // Full sync from Google
  async syncFromGoogle(): Promise<SyncOperation> {
    const operation: SyncOperation = {
      id: `sync_${Date.now()}`,
      type: "full",
      status: "in_progress",
      startedAt: new Date(),
      eventsCreated: 0,
      eventsUpdated: 0,
      eventsDeleted: 0,
      conflictsFound: 0,
      errors: [],
    }

    try {
      const now = new Date()
      const timeMin = new Date(now.getTime() - this.config.syncPastDays * 24 * 60 * 60 * 1000)
      const timeMax = new Date(now.getTime() + this.config.syncFutureDays * 24 * 60 * 60 * 1000)

      for (const calendarId of this.config.selectedCalendars) {
        let pageToken: string | undefined

        do {
          const { events, nextPageToken } = await this.client.listEvents(calendarId, {
            timeMin,
            timeMax,
            singleEvents: true,
            orderBy: "startTime",
            maxResults: 250,
            pageToken,
          })

          for (const googleEvent of events) {
            try {
              const localEvent = this.googleToLocal(googleEvent, calendarId)
              // In real implementation, save to database
              operation.eventsCreated++
            } catch (error) {
              operation.errors.push({
                timestamp: new Date(),
                message: `Failed to sync event: ${googleEvent.summary}`,
                code: "SYNC_ERROR",
                eventId: googleEvent.id,
              })
            }
          }

          pageToken = nextPageToken
        } while (pageToken)
      }

      operation.status = "completed"
      operation.completedAt = new Date()
    } catch (error) {
      operation.status = "failed"
      operation.errors.push({
        timestamp: new Date(),
        message: error instanceof Error ? error.message : "Unknown sync error",
        code: "SYNC_FAILED",
      })
    }

    return operation
  }

  // Push local event to Google
  async pushToGoogle(event: CalendarEvent, calendarId?: string): Promise<GoogleCalendarEvent> {
    const targetCalendar = calendarId || this.config.selectedCalendars[0]
    const googleEvent = this.localToGoogle(event)

    if (event.googleEventId) {
      // Update existing event
      return this.client.updateEvent(targetCalendar, event.googleEventId, googleEvent)
    } else {
      // Create new event
      return this.client.createEvent(targetCalendar, googleEvent)
    }
  }

  // Delete from Google
  async deleteFromGoogle(event: CalendarEvent): Promise<void> {
    if (event.googleEventId && event.googleCalendarId) {
      await this.client.deleteEvent(event.googleCalendarId, event.googleEventId)
    }
  }
}

// ============================================
// AGENDA SERVICE
// ============================================

export class AgendaService {
  private events: CalendarEvent[]

  constructor(events: CalendarEvent[]) {
    this.events = events
  }

  getDailyAgenda(date: Date): DailyAgenda {
    const dayStart = new Date(date)
    dayStart.setHours(0, 0, 0, 0)
    const dayEnd = new Date(date)
    dayEnd.setHours(23, 59, 59, 999)

    const dayEvents = this.events
      .filter((e) => e.startDate >= dayStart && e.startDate <= dayEnd)
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())

    const summary = {
      totalEvents: dayEvents.length,
      meetings: dayEvents.filter((e) => e.type === "meeting").length,
      tasks: dayEvents.filter((e) => e.type === "task").length,
      reminders: dayEvents.filter((e) => e.type === "reminder").length,
      shifts: dayEvents.filter((e) => e.type === "shift").length,
    }

    // Calculate free slots (during working hours 8am-6pm)
    const freeSlots = this.calculateFreeSlots(dayEvents, dayStart)

    return {
      date,
      events: dayEvents,
      summary,
      freeSlots,
    }
  }

  getWeeklyAgenda(weekStart: Date): WeeklyAgenda {
    const days: DailyAgenda[] = []
    const currentDate = new Date(weekStart)

    for (let i = 0; i < 7; i++) {
      days.push(this.getDailyAgenda(new Date(currentDate)))
      currentDate.setDate(currentDate.getDate() + 1)
    }

    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 6)

    const totalEvents = days.reduce((sum, day) => sum + day.summary.totalEvents, 0)
    const busiestDay = days.reduce(
      (max, day) =>
        day.summary.totalEvents > max.count ? { date: day.date, count: day.summary.totalEvents } : max,
      { date: days[0].date, count: days[0].summary.totalEvents }
    )
    const quietestDay = days.reduce(
      (min, day) =>
        day.summary.totalEvents < min.count ? { date: day.date, count: day.summary.totalEvents } : min,
      { date: days[0].date, count: days[0].summary.totalEvents }
    )

    // Find upcoming deadlines (tasks with due dates in this week)
    const upcomingDeadlines = this.events
      .filter(
        (e) =>
          e.type === "task" &&
          e.endDate >= weekStart &&
          e.endDate <= weekEnd &&
          e.status !== "completed"
      )
      .sort((a, b) => a.endDate.getTime() - b.endDate.getTime())

    return {
      weekStart,
      weekEnd,
      days,
      summary: {
        totalEvents,
        busiestDay,
        quietestDay,
        upcomingDeadlines,
      },
    }
  }

  private calculateFreeSlots(dayEvents: CalendarEvent[], date: Date): TimeSlot[] {
    const workStart = new Date(date)
    workStart.setHours(8, 0, 0, 0)
    const workEnd = new Date(date)
    workEnd.setHours(18, 0, 0, 0)

    const freeSlots: TimeSlot[] = []
    let currentTime = workStart

    // Filter to non-all-day events during work hours
    const timedEvents = dayEvents
      .filter((e) => !e.isAllDay && e.startDate < workEnd && e.endDate > workStart)
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())

    for (const event of timedEvents) {
      const eventStart = event.startDate > currentTime ? event.startDate : currentTime

      if (currentTime < eventStart) {
        const durationMinutes = (eventStart.getTime() - currentTime.getTime()) / (1000 * 60)
        if (durationMinutes >= 30) {
          freeSlots.push({
            start: new Date(currentTime),
            end: new Date(eventStart),
            durationMinutes,
          })
        }
      }

      if (event.endDate > currentTime) {
        currentTime = event.endDate
      }
    }

    // Check for free time after last event
    if (currentTime < workEnd) {
      const durationMinutes = (workEnd.getTime() - currentTime.getTime()) / (1000 * 60)
      if (durationMinutes >= 30) {
        freeSlots.push({
          start: new Date(currentTime),
          end: new Date(workEnd),
          durationMinutes,
        })
      }
    }

    return freeSlots
  }
}

// ============================================
// TELEGRAM & TASK INTEGRATION
// ============================================

export async function createEventFromTelegram(
  request: CreateEventRequest,
  syncService?: CalendarSyncService
): Promise<CalendarEvent> {
  const event: CalendarEvent = {
    id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    title: request.title,
    description: request.description,
    location: request.location,
    startDate: request.startDate,
    endDate: request.endDate,
    isAllDay: request.isAllDay || false,
    type: request.type || "meeting",
    status: "scheduled",
    source: "telegram",
    attendees: request.attendees,
    reminders: request.reminders || [
      { type: "telegram", minutesBefore: 15, sent: false },
    ],
    recurrence: request.recurrence,
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: "telegram_bot",
    createdVia: "telegram",
  }

  // Sync to Google Calendar if enabled
  if (syncService && request.syncToGoogle !== false) {
    try {
      const googleEvent = await syncService.pushToGoogle(event, request.calendarId)
      event.googleEventId = googleEvent.id
      event.googleCalendarId = request.calendarId
    } catch (error) {
      console.error("Failed to sync event to Google Calendar:", error)
    }
  }

  return event
}

export async function createEventFromTask(
  task: {
    id: string
    title: string
    description?: string
    dueDate: Date
    priority: string
  },
  syncService?: CalendarSyncService
): Promise<CalendarEvent> {
  const event: CalendarEvent = {
    id: `evt_task_${task.id}`,
    title: task.title,
    description: task.description,
    startDate: task.dueDate,
    endDate: new Date(task.dueDate.getTime() + 30 * 60 * 1000), // 30 min duration
    isAllDay: false,
    type: "task",
    status: "scheduled",
    source: "task",
    sourceId: task.id,
    reminders: [
      { type: "notification", minutesBefore: 60, sent: false },
      { type: "telegram", minutesBefore: 15, sent: false },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: "system",
    createdVia: "api",
  }

  // Sync to Google Calendar if enabled
  if (syncService) {
    try {
      const googleEvent = await syncService.pushToGoogle(event)
      event.googleEventId = googleEvent.id
    } catch (error) {
      console.error("Failed to sync task event to Google Calendar:", error)
    }
  }

  return event
}
