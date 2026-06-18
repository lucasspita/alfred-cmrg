import { NextResponse } from "next/server"
import { getTokens, getEmail } from "@/lib/google-token-store"
import { GoogleCalendarClient } from "@/lib/google-calendar"

// Runtime diagnostics for the Google Calendar connection. Performs a REAL
// Calendar API request so the debug panel reflects actual end-to-end health
// rather than configuration guesses. Never exposes token values.
export async function GET() {
  const tokens = await getTokens()

  const oauthAuthenticated = tokens !== null
  const accessTokenPresent = !!tokens?.accessToken

  if (!tokens) {
    return NextResponse.json({
      oauthAuthenticated: false,
      accessTokenPresent: false,
      calendarApiSuccessful: false,
      calendarCount: 0,
      email: null,
      error: null,
    })
  }

  let calendarApiSuccessful = false
  let calendarCount = 0
  let error: string | null = null
  let email: string | null = (await getEmail()) ?? null

  try {
    const client = new GoogleCalendarClient(tokens)
    const calendars = await client.listCalendars()
    calendarApiSuccessful = true
    calendarCount = calendars.length
  } catch (err) {
    error = err instanceof Error ? err.message : "calendar_api_request_failed"
  }

  return NextResponse.json({
    oauthAuthenticated,
    accessTokenPresent,
    calendarApiSuccessful,
    calendarCount,
    email,
    error,
  })
}
