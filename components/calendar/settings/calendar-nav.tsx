"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Calendar, Settings, Clock } from "lucide-react"

const navItems = [
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/calendar/agenda", label: "Agenda", icon: Clock },
  { href: "/calendar/settings", label: "Settings", icon: Settings },
]

export function CalendarSettingsNav() {
  const pathname = usePathname()

  return (
    <div className="flex items-center gap-2">
      {navItems.map((item) => {
        const Icon = item.icon
        const isActive = pathname === item.href
        return (
          <Link key={item.href} href={item.href}>
            <Button
              variant={isActive ? "default" : "outline"}
              size="sm"
              className="gap-2"
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Button>
          </Link>
        )
      })}
    </div>
  )
}
