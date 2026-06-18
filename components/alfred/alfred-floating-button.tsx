"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { AlfredAvatar } from "./alfred-avatar"
import { AlfredChat } from "./alfred-chat"
import { cn } from "@/lib/utils"

interface AlfredFloatingButtonProps {
  className?: string
}

export function AlfredFloatingButton({ className }: AlfredFloatingButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <>
      {/* Floating button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className={cn(
            "fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg",
            "bg-gradient-to-br from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600",
            "transition-all duration-200 hover:scale-105",
            className
          )}
        >
          <AlfredAvatar size="sm" className="border-0" />
        </Button>
      )}

      {/* Chat panel */}
      {isOpen && (
        <div className={cn(
          "fixed bottom-6 right-6 z-50 shadow-2xl rounded-lg",
          isExpanded ? "w-[500px]" : "w-[380px]",
          "transition-all duration-200"
        )}>
          <AlfredChat
            onClose={() => setIsOpen(false)}
            isExpanded={isExpanded}
            onToggleExpand={() => setIsExpanded(!isExpanded)}
          />
        </div>
      )}
    </>
  )
}
