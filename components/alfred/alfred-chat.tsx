"use client"

import { useState, useRef, useEffect } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AlfredAvatar } from "./alfred-avatar"
import { Send, Maximize2, Minimize2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { ALFRED_GREETING } from "@/lib/alfred/config"
import { useExecutiveTasks } from "@/lib/executive-tasks-store"
import {
  parseCommand,
  areaFromCommand,
  priorityFromCommand,
  taskRecurrenceFromCommand,
} from "@/lib/alfred-command-parser"
import { PRIORITY_LABELS } from "@/lib/types/executive-task"

interface AlfredChatProps {
  initialGreeting?: boolean
  className?: string
  onClose?: () => void
  isExpanded?: boolean
  onToggleExpand?: () => void
}

function getUIMessageText(parts: Array<{ type: string; text?: string }>): string {
  if (!parts || !Array.isArray(parts)) return ""
  return parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("")
}

export function AlfredChat({ 
  initialGreeting = true,
  className,
  onClose,
  isExpanded = false,
  onToggleExpand
}: AlfredChatProps) {
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)
  const { addTask } = useExecutiveTasks()

  const { messages, sendMessage, setMessages, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/alfred/chat" }),
  })

  const isLoading = status === "streaming" || status === "submitted"

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  // Detect a task-creating command, persist it to the shared Executive Tasks
  // store (so it appears immediately in the Task Center and survives refresh),
  // and return Alfred's confirmation text. Returns null when the message is not
  // a task command, so the caller can fall back to the AI conversation.
  const tryCreateTaskFromMessage = (text: string): string | null => {
    const parsed = parseCommand(text)
    // Intents that should create an actionable task from chat.
    const TASK_INTENTS = ["task", "supplier_followup", "staff_issue", "reminder"] as const
    if (!TASK_INTENTS.includes(parsed.intent as (typeof TASK_INTENTS)[number])) return null
    if (!parsed.title.trim()) return null

    const todayIso = new Date().toISOString().slice(0, 10)
    const area = areaFromCommand(parsed.intent, parsed.raw)
    const priority = priorityFromCommand(parsed, todayIso)
    const recurrence = taskRecurrenceFromCommand(parsed.recurrence)

    addTask({
      title: parsed.title,
      description: "Creada por Alfred desde el chat.",
      category:
        parsed.intent === "supplier_followup"
          ? "Proveedores"
          : parsed.intent === "staff_issue"
            ? "Personal"
            : "General",
      priority,
      status: "pending",
      assigned_to: "Lucas",
      area,
      due_date: parsed.date,
      due_time: parsed.time,
      reminder: {
        enabled: Boolean(parsed.date),
        date: parsed.date,
        time: parsed.time,
        channels: ["dashboard"],
      },
      recurrence,
      recurrence_interval_days: parsed.interval_days,
      notes: parsed.raw,
    })

    return `Entendido Lucas. Tarea creada: ${parsed.title}. Prioridad: ${PRIORITY_LABELS[priority]}.`
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (!text || isLoading) return

    const confirmation = tryCreateTaskFromMessage(text)
    if (confirmation) {
      // Deterministic, local task-creation flow: show the user's message and
      // Alfred's confirmation directly without round-tripping the AI route.
      const now = Date.now()
      setMessages((prev) => [
        ...prev,
        { id: `user_${now}`, role: "user", parts: [{ type: "text", text }] },
        { id: `alfred_${now}`, role: "assistant", parts: [{ type: "text", text: confirmation }] },
      ])
      setInput("")
      return
    }

    // General conversation falls back to Alfred's AI assistant.
    sendMessage({ text })
    setInput("")
  }

  // Show greeting if no messages
  const showGreeting = initialGreeting && messages.length === 0

  return (
    <Card className={cn(
      "flex flex-col bg-card border-border",
      isExpanded ? "h-[600px]" : "h-[450px]",
      className
    )}>
      <CardHeader className="pb-3 border-b border-border shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlfredAvatar size="md" showStatus status={isLoading ? "thinking" : "online"} />
            <div>
              <CardTitle className="text-base font-semibold text-foreground">Alfred</CardTitle>
              <p className="text-xs text-muted-foreground">
                {isLoading ? "Procesando..." : "Asistente Ejecutivo de Operaciones"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {onToggleExpand && (
              <Button variant="ghost" size="icon" onClick={onToggleExpand} className="h-8 w-8">
                {isExpanded ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </Button>
            )}
            {onClose && (
              <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0 min-h-0">
        <ScrollArea className="flex-1 px-4" ref={scrollRef}>
          <div className="space-y-4 py-4">
            {/* Initial greeting */}
            {showGreeting && (
              <div className="flex gap-3">
                <AlfredAvatar size="sm" showStatus status="online" />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">Alfred</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date().toLocaleTimeString("es-AR", { 
                        hour: "2-digit", 
                        minute: "2-digit" 
                      })}
                    </span>
                  </div>
                  <div className="rounded-lg bg-secondary/50 px-4 py-3 text-sm text-foreground whitespace-pre-wrap">
                    {ALFRED_GREETING.es}
                  </div>
                </div>
              </div>
            )}

            {/* Chat messages */}
            {messages.map((message) => (
              <div key={message.id} className={cn(
                "flex gap-3",
                message.role === "user" && "justify-end"
              )}>
                {message.role === "assistant" && (
                  <AlfredAvatar size="sm" showStatus status="online" />
                )}
                <div className={cn(
                  "space-y-1",
                  message.role === "user" ? "max-w-[80%]" : "flex-1"
                )}>
                  <div className={cn(
                    "flex items-center gap-2",
                    message.role === "user" && "justify-end"
                  )}>
                    {message.role === "user" && (
                      <span className="text-xs text-muted-foreground">
                        {new Date().toLocaleTimeString("es-AR", { 
                          hour: "2-digit", 
                          minute: "2-digit" 
                        })}
                      </span>
                    )}
                    <span className="text-sm font-semibold text-foreground">
                      {message.role === "assistant" ? "Alfred" : "Lucas"}
                    </span>
                    {message.role === "assistant" && (
                      <span className="text-xs text-muted-foreground">
                        {new Date().toLocaleTimeString("es-AR", { 
                          hour: "2-digit", 
                          minute: "2-digit" 
                        })}
                      </span>
                    )}
                  </div>
                  <div className={cn(
                    "rounded-lg px-4 py-3 text-sm whitespace-pre-wrap",
                    message.role === "assistant" 
                      ? "bg-secondary/50 text-foreground" 
                      : "bg-primary text-primary-foreground"
                  )}>
                    {getUIMessageText(message.parts)}
                  </div>
                </div>
              </div>
            ))}

            {/* Streaming indicator */}
            {isLoading && messages.length > 0 && messages[messages.length - 1].role === "user" && (
              <div className="flex gap-3">
                <AlfredAvatar size="sm" showStatus status="thinking" />
                <div className="flex-1 space-y-1">
                  <span className="text-sm font-semibold text-foreground">Alfred</span>
                  <div className="rounded-lg bg-secondary/50 px-4 py-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-2">
                      <span className="flex gap-1">
                        <span className="h-2 w-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="h-2 w-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="h-2 w-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                      </span>
                      <span>Pensando...</span>
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input form */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-border shrink-0">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe un mensaje..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
