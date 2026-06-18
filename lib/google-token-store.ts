// Server-side Google OAuth token storage using httpOnly cookies.
// Tokens never reach the client; the browser talks to our API routes,
// which use these helpers to make authenticated Google Calendar calls.

import { cookies } from "next/headers"
import {
  GoogleCalendarClient,
  refreshAccessToken,
} from "./google-calendar"
import type { GoogleOAuthTokens, CalendarSyncConfig } from "./types/google-calendar"

const TOKENS_COOKIE = "gcal_tokens"
const EMAIL_COOKIE = "gcal_email"
const META_COOKIE = "gcal_meta"

const SIXTY_DAYS = 60 * 60 * 24 * 60

export interface CalendarMeta {
  lastSyncAt?: string
  selectedCalendars?: string[]
  config?: Partial<CalendarSyncConfig>
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  }
}

export async function saveTokens(tokens: GoogleOAuthTokens): Promise<void> {
  const store = await cookies()
  store.set(
    TOKENS_COOKIE,
    JSON.stringify({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresAt: tokens.expiresAt.toISOString(),
      scope: tokens.scope,
      tokenType: tokens.tokenType,
    }),
    cookieOptions(SIXTY_DAYS),
  )
}

export async function getTokens(): Promise<GoogleOAuthTokens | null> {
  const store = await cookies()
  const raw = store.get(TOKENS_COOKIE)?.value
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (!parsed.accessToken || !parsed.refreshToken) return null
    return {
      accessToken: parsed.accessToken,
      refreshToken: parsed.refreshToken,
      expiresAt: new Date(parsed.expiresAt),
      scope: parsed.scope,
      tokenType: parsed.tokenType,
    }
  } catch {
    return null
  }
}

export async function saveEmail(email: string): Promise<void> {
  const store = await cookies()
  store.set(EMAIL_COOKIE, email, cookieOptions(SIXTY_DAYS))
}

export async function getEmail(): Promise<string | undefined> {
  const store = await cookies()
  return store.get(EMAIL_COOKIE)?.value
}

export async function getMeta(): Promise<CalendarMeta> {
  const store = await cookies()
  const raw = store.get(META_COOKIE)?.value
  if (!raw) return {}
  try {
    return JSON.parse(raw) as CalendarMeta
  } catch {
    return {}
  }
}

export async function saveMeta(meta: CalendarMeta): Promise<void> {
  const store = await cookies()
  const current = await getMeta()
  store.set(META_COOKIE, JSON.stringify({ ...current, ...meta }), cookieOptions(SIXTY_DAYS))
}

export async function clearAll(): Promise<void> {
  const store = await cookies()
  store.delete(TOKENS_COOKIE)
  store.delete(EMAIL_COOKIE)
  store.delete(META_COOKIE)
}

export async function isConnected(): Promise<boolean> {
  return (await getTokens()) !== null
}

/**
 * Returns an authenticated Google Calendar client, proactively refreshing the
 * access token (and persisting it) when it is close to expiry. Returns null
 * when the user has not connected their Google account.
 */
export async function getAuthedClient(): Promise<GoogleCalendarClient | null> {
  let tokens = await getTokens()
  if (!tokens) return null

  if (tokens.expiresAt.getTime() - Date.now() < 5 * 60 * 1000) {
    try {
      tokens = await refreshAccessToken(tokens.refreshToken)
      await saveTokens(tokens)
    } catch {
      return null
    }
  }

  return new GoogleCalendarClient(tokens, (refreshed) => {
    void saveTokens(refreshed)
  })
}
