"use client"

import { AlfredAvatar } from "./alfred-avatar"
import { cn } from "@/lib/utils"

interface AlfredMessageProps {
  content: string
  timestamp?: Date
  isStreaming?: boolean
  className?: string
}

export function AlfredMessage({ 
  content, 
  timestamp, 
  isStreaming = false,
  className 
}: AlfredMessageProps) {
  return (
    <div className={cn("flex gap-3", className)}>
      <AlfredAvatar 
        size="sm" 
        showStatus 
        status={isStreaming ? "thinking" : "online"} 
      />
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">Alfred</span>
          {timestamp && (
            <span className="text-xs text-muted-foreground">
              {timestamp.toLocaleTimeString("es-AR", { 
                hour: "2-digit", 
                minute: "2-digit" 
              })}
            </span>
          )}
        </div>
        <div className={cn(
          "rounded-lg bg-secondary/50 px-4 py-3 text-sm text-foreground",
          isStreaming && "animate-pulse"
        )}>
          <div className="whitespace-pre-wrap">{content}</div>
          {isStreaming && (
            <span className="inline-block w-2 h-4 ml-1 bg-amber-500 animate-pulse" />
          )}
        </div>
      </div>
    </div>
  )
}

interface UserMessageProps {
  content: string
  timestamp?: Date
  className?: string
}

export function UserMessage({ content, timestamp, className }: UserMessageProps) {
  return (
    <div className={cn("flex gap-3 justify-end", className)}>
      <div className="flex-1 max-w-[80%] space-y-1">
        <div className="flex items-center gap-2 justify-end">
          {timestamp && (
            <span className="text-xs text-muted-foreground">
              {timestamp.toLocaleTimeString("es-AR", { 
                hour: "2-digit", 
                minute: "2-digit" 
              })}
            </span>
          )}
          <span className="text-sm font-semibold text-foreground">Lucas</span>
        </div>
        <div className="rounded-lg bg-primary px-4 py-3 text-sm text-primary-foreground">
          <div className="whitespace-pre-wrap">{content}</div>
        </div>
      </div>
    </div>
  )
}
