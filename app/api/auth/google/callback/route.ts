import { type NextRequest, NextResponse } from "next/server"
import {
  exchangeCodeForTokens,
  getUserEmail,
  redirectUriFromRequest,
} from "@/lib/google-calendar"
import { saveTokens, saveEmail, saveMeta } from "@/lib/google-token-store"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get("code")
  const error = searchParams.get("error")

  if (error) {
    console.error("[v0] Google OAuth error:", error)
    return NextResponse.redirect(
      new URL(`/calendar/settings?error=${encodeURIComponent(error)}`, request.url),
    )
  }

  if (!code) {
    return NextResponse.redirect(new URL("/calendar/settings?error=missing_code", request.url))
  }

  try {
    // The redirect URI used here must match the one used to start the flow.
    const redirectUri = redirectUriFromRequest(request)
    const tokens = await exchangeCodeForTokens(code, redirectUri)

    // Identify the connected account and persist everything server-side.
    const email = await getUserEmail(tokens.accessToken)
    await saveTokens(tokens)
    if (email) await saveEmail(email)
    await saveMeta({
      lastSyncAt: undefined,
      selectedCalendars: ["primary"],
    })

    return NextResponse.redirect(new URL("/calendar/settings?success=connected", request.url))
  } catch (err) {
    console.error("[v0] Failed to exchange code for tokens:", err)
    return NextResponse.redirect(
      new URL(
        `/calendar/settings?error=${encodeURIComponent(
          err instanceof Error ? err.message : "token_exchange_failed",
        )}`,
        request.url,
      ),
    )
  }
}
