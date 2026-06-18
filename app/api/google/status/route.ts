import { NextResponse } from "next/server"
import { getTokens, getEmail, getMeta } from "@/lib/google-token-store"

// Reports whether a Google account is connected, without exposing tokens.
export async function GET() {
  const tokens = await getTokens()
  if (!tokens) {
    return NextResponse.json({ isConnected: false })
  }

  const [email, meta] = await Promise.all([getEmail(), getMeta()])

  return NextResponse.json({
    isConnected: true,
    email: email ?? null,
    lastSyncAt: meta.lastSyncAt ?? null,
    selectedCalendars: meta.selectedCalendars ?? ["primary"],
    scope: tokens.scope,
  })
}
