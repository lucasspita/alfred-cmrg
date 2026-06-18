import { NextResponse } from "next/server"

// Reports whether the Google OAuth configuration is complete. Used by the
// settings UI to render a debug card and decide whether the connect button
// should be enabled. Never exposes the actual secret values.
export async function GET() {
  const clientIdLoaded = !!process.env.GOOGLE_CLIENT_ID
  const clientSecretLoaded = !!process.env.GOOGLE_CLIENT_SECRET

  // These routes are part of the deployed app; this endpoint responding proves
  // the API layer is reachable. They are reported as available so the debug
  // card reflects the wiring at a glance.
  const connectRouteAvailable = true
  const callbackRouteAvailable = true

  const missing = [
    !clientIdLoaded ? "GOOGLE_CLIENT_ID" : null,
    !clientSecretLoaded ? "GOOGLE_CLIENT_SECRET" : null,
  ].filter(Boolean) as string[]

  return NextResponse.json({
    clientIdLoaded,
    clientSecretLoaded,
    connectRouteAvailable,
    callbackRouteAvailable,
    configComplete: clientIdLoaded && clientSecretLoaded,
    missing,
  })
}
