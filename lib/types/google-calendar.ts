// Google Calendar Integration Types

// ============================================
// OAUTH TYPES
// ============================================

export interface GoogleOAuthTokens {
  accessToken: string
  refreshToken: string
  expiresAt: Date
  scope: string
  tokenType: string
}

export interface GoogleOAuthState {
  isConnected: boolean
  email?: string
  tokens?: GoogleOAuthTokens
  lastSyncAt?: Date
  syncErrors: SyncError[]
}

export interface SyncError {
  timestamp: Date
  message: string
  code: string
  eventId?: string
}

// ============================================
// CALENDAR TYPES
// ============================================

export interface GoogleCalendar {
  id: string
  summary: string
  description?: string
  timeZone: string
  backgroundColor: string
  foregroundColor: string
  isPrimary: boolean
  accessRole: "owner" | "writer" | "reader" | "freeBusyReader"
  selected: boolean // Whether to sync this calendar
}

export interface GoogleCalendarEvent {
  id: string
  calendarId: string
  summary: string
  description?: string
  location?: string
  start: EventDateTime
  end: EventDateTime
  status: "confirmed" | "tentative" | "cancelled"
  creator: EventAttendee
  organizer: EventAttendee
  attendees?: EventAttendee[]
  recurrence?: string[]
  recurringEventId?: string
  reminders: EventReminders
  colorId?: string
  visibility?: "default" | "public" | "private" | "confidential"
  iCalUID: string
  htmlLink: string
  created: Date
  updated: Date
  source?: EventSource
  // Local tracking
  syncStatus: "synced" | "pending" | "error"
  localId?: string // ID in our system
}

export interface EventDateTime {
  dateTime?: string // RFC3339 timestamp
  date?: string // Date only (YYYY-MM-DD) for all-day events
  timeZone?: string
}

export interface EventAttendee {
  email: string
  displayName?: string
  responseStatus?: "needsAction" | "declined" | "tentative" | "accepted"
  self?: boolean
  organizer?: boolean
}

export interface EventReminders {
  useDefault: boolean
  overrides?: {
    method: "email" | "popup"
    minutes: number
  }[]
}

export interface EventSource {
  title: string
  url: string
}

// ============================================
// LOCAL CALENDAR EVENT
// ============================================

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  location?: string
  startDate: Date
  endDate: Date
  isAllDay: boolean
  type: "meeting" | "task" | "reminder" | "shift" | "personal" | "external"
  status: "scheduled" | "completed" | "cancelled"
  color?: string
  // Source tracking
  source: EventSourceType
  sourceId?: string // Original ID from source (task, telegram, google, etc.)
  googleEventId?: string
  googleCalendarId?: string
  // Metadata
  attendees?: string[]
  reminders: EventReminderConfig[]
  recurrence?: RecurrenceRule
  createdAt: Date
  updatedAt: Date
  createdBy: string
  createdVia: "web" | "telegram" | "api" | "google_sync"
}

export type EventSourceType = 
  | "manual" 
  | "task" 
  | "telegram" 
  | "google_calendar" 
  | "shift_schedule"

export interface EventReminderConfig {
  type: "notification" | "email" | "telegram"
  minutesBefore: number
  sent: boolean
}

export interface RecurrenceRule {
  frequency: "daily" | "weekly" | "monthly" | "yearly"
  interval: number
  daysOfWeek?: number[] // 0-6, Sunday = 0
  dayOfMonth?: number
  endDate?: Date
  count?: number
}

// ============================================
// SYNC CONFIGURATION
// ============================================

export interface CalendarSyncConfig {
  enabled: boolean
  selectedCalendars: string[] // Calendar IDs to sync
  syncDirection: "both" | "google_to_local" | "local_to_google"
  autoSync: boolean
  syncIntervalMinutes: number
  syncPastDays: number // How many days in the past to sync
  syncFutureDays: number // How many days in the future to sync
  conflictResolution: "google_wins" | "local_wins" | "manual"
  syncCategories: {
    meetings: boolean
    tasks: boolean
    reminders: boolean
    shifts: boolean
    personal: boolean
  }
  notifications: {
    onSyncComplete: boolean
    onSyncError: boolean
    onConflict: boolean
  }
}

// ============================================
// SYNC OPERATIONS
// ============================================

export interface SyncOperation {
  id: string
  type: "full" | "incremental" | "manual"
  status: "pending" | "in_progress" | "completed" | "failed"
  startedAt: Date
  completedAt?: Date
  eventsCreated: number
  eventsUpdated: number
  eventsDeleted: number
  conflictsFound: number
  errors: SyncError[]
}

export interface SyncConflict {
  id: string
  localEvent: CalendarEvent
  googleEvent: GoogleCalendarEvent
  conflictType: "title" | "time" | "description" | "attendees" | "deleted"
  detectedAt: Date
  resolvedAt?: Date
  resolution?: "keep_local" | "keep_google" | "merge" | "ignore"
  resolvedBy?: string
}

// ============================================
// API REQUEST/RESPONSE TYPES
// ============================================

export interface CreateEventRequest {
  title: string
  description?: string
  location?: string
  startDate: Date
  endDate: Date
  isAllDay?: boolean
  type?: CalendarEvent["type"]
  attendees?: string[]
  reminders?: EventReminderConfig[]
  recurrence?: RecurrenceRule
  syncToGoogle?: boolean
  calendarId?: string // Google Calendar ID if syncing
}

export interface UpdateEventRequest extends Partial<CreateEventRequest> {
  id: string
}

export interface EventQueryParams {
  startDate?: Date
  endDate?: Date
  types?: CalendarEvent["type"][]
  sources?: EventSourceType[]
  searchQuery?: string
  includeRecurring?: boolean
  includeGoogleEvents?: boolean
}

// ============================================
// AGENDA VIEWS
// ============================================

export interface DailyAgenda {
  date: Date
  events: CalendarEvent[]
  summary: {
    totalEvents: number
    meetings: number
    tasks: number
    reminders: number
    shifts: number
  }
  freeSlots: TimeSlot[]
}

export interface WeeklyAgenda {
  weekStart: Date
  weekEnd: Date
  days: DailyAgenda[]
  summary: {
    totalEvents: number
    busiestDay: { date: Date; count: number }
    quietestDay: { date: Date; count: number }
    upcomingDeadlines: CalendarEvent[]
  }
}

export interface TimeSlot {
  start: Date
  end: Date
  durationMinutes: number
}

// ============================================
// WEBHOOK TYPES (for real-time sync)
// ============================================

export interface GoogleCalendarWebhook {
  id: string
  calendarId: string
  resourceId: string
  channelToken: string
  expiration: Date
  isActive: boolean
}

export interface WebhookNotification {
  channelId: string
  resourceId: string
  resourceState: "sync" | "exists" | "not_exists"
  resourceUri: string
  expiration?: string
}
