import { type NextRequest, NextResponse } from "next/server"
import { getGoogleAuthUrl, redirectUriFromRequest } from "@/lib/google-calendar"

// Canonical OAuth entry point. Redirects the browser to Google's consent screen.
// If credentials are missing, bounces back to settings with a descriptive error
// so the UI can explain exactly what needs to be configured.
export async function GET(request: NextRequest) {
  const hasClientId = !!process.env.GOOGLE_CLIENT_ID
  const hasClientSecret = !!process.env.GOOGLE_CLIENT_SECRET

  if (!hasClientId || !hasClientSecret) {
    const missing = [
      !hasClientId ? "GOOGLE_CLIENT_ID" : null,
      !hasClientSecret ? "GOOGLE_CLIENT_SECRET" : null,
    ]
      .filter(Boolean)
      .join(", ")
    return NextResponse.redirect(
      new URL(
        `/calendar/settings?error=${encodeURIComponent(`Missing environment variables: ${missing}`)}`,
        request.url,
      ),
    )
  }

  const redirectUri = redirectUriFromRequest(request)
  const authUrl = getGoogleAuthUrl(undefined, redirectUri)
  return NextResponse.redirect(authUrl)
}
