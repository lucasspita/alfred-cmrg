import { NextResponse } from "next/server"
import { revokeTokens } from "@/lib/google-calendar"
import { getTokens, clearAll } from "@/lib/google-token-store"

// Revokes the Google grant and clears all stored credentials.
export async function POST() {
  const tokens = await getTokens()
  if (tokens) {
    try {
      await revokeTokens(tokens.accessToken)
    } catch (err) {
      console.error("[v0] Failed to revoke Google tokens:", err)
    }
  }
  await clearAll()
  return NextResponse.json({ isConnected: false })
}
