"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

interface AlfredAvatarProps {
  size?: "sm" | "md" | "lg" | "xl"
  className?: string
  showStatus?: boolean
  status?: "online" | "thinking" | "offline"
}

const sizeClasses = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
  xl: "h-16 w-16",
}

const textSizeClasses = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
  xl: "text-lg",
}

export function AlfredAvatar({ 
  size = "md", 
  className,
  showStatus = false,
  status = "online"
}: AlfredAvatarProps) {
  return (
    <div className="relative">
      <Avatar className={cn(sizeClasses[size], "border-2 border-amber-500/30", className)}>
        <AvatarImage src="/alfred-avatar.png" alt="Alfred" />
        <AvatarFallback className={cn(
          "bg-gradient-to-br from-amber-600 to-amber-700 text-white font-semibold",
          textSizeClasses[size]
        )}>
          AF
        </AvatarFallback>
      </Avatar>
      {showStatus && (
        <span className={cn(
          "absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-background",
          size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3",
          status === "online" && "bg-emerald-500",
          status === "thinking" && "bg-amber-500 animate-pulse",
          status === "offline" && "bg-muted-foreground"
        )} />
      )}
    </div>
  )
}
