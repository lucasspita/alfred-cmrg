import { type NextRequest, NextResponse } from "next/server"
import { getGoogleAuthUrl, redirectUriFromRequest } from "@/lib/google-calendar"

// Kicks off the OAuth flow by redirecting the browser to Google's consent screen.
export async function GET(request: NextRequest) {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return NextResponse.redirect(
      new URL("/calendar/settings?error=missing_credentials", request.url),
    )
  }

  const redirectUri = redirectUriFromRequest(request)
  const authUrl = getGoogleAuthUrl(undefined, redirectUri)
  return NextResponse.redirect(authUrl)
}
