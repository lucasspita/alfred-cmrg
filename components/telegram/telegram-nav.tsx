"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Settings, Activity, MessageCircle } from "lucide-react"
import { cn } from "@/lib/utils"

const telegramNavItems = [
  { name: "Chat", href: "/telegram", icon: MessageCircle },
  { name: "Activity Logs", href: "/telegram/logs", icon: Activity },
  { name: "Settings", href: "/telegram/settings", icon: Settings },
]

export function TelegramNav() {
  const pathname = usePathname()

  return (
    <div className="flex items-center gap-1 rounded-lg bg-secondary p-1">
      {telegramNavItems.map((item) => {
        const isActive = pathname === item.href
        return (
          <Link key={item.href} href={item.href}>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "gap-2",
                isActive && "bg-card shadow-sm"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.name}
            </Button>
          </Link>
        )
      })}
    </div>
  )
}
