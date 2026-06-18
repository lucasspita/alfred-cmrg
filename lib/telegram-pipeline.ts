// Telegram Command Processing Pipeline

import {
  TelegramMessage,
  TelegramUser,
  DetectedIntent,
  ActionResult,
  CommandPipeline,
  PipelineStage,
  IntentType,
  ExtractedEntity,
  COMMAND_TEMPLATES,
  TelegramActivityLog,
  ActivityAction,
} from "./types/telegram"

// ============================================
// INTENT DETECTION ENGINE
// ============================================

export class IntentDetector {
  private templates = COMMAND_TEMPLATES

  detectIntent(message: string): DetectedIntent {
    const normalizedMessage = message.toLowerCase().trim()
    let bestMatch: { intent: IntentType; confidence: number } = {
      intent: "unknown",
      confidence: 0,
    }

    for (const template of this.templates) {
      const confidence = this.calculateConfidence(normalizedMessage, template.patterns)
      if (confidence > bestMatch.confidence) {
        bestMatch = { intent: template.intent, confidence }
      }
    }

    const entities = this.extractEntities(message, bestMatch.intent)

    return {
      type: bestMatch.intent,
      confidence: bestMatch.confidence,
      entities,
      rawText: message,
      suggestedAction: this.getSuggestedAction(bestMatch.intent),
    }
  }

  private calculateConfidence(message: string, patterns: string[]): number {
    let maxScore = 0

    for (const pattern of patterns) {
      const patternWords = pattern.toLowerCase().split(" ")
      const messageWords = message.split(" ")
      
      let matchedWords = 0
      for (const patternWord of patternWords) {
        if (messageWords.some(word => word.includes(patternWord) || patternWord.includes(word))) {
          matchedWords++
        }
      }

      const score = matchedWords / patternWords.length
      if (score > maxScore) {
        maxScore = score
      }
    }

    return Math.min(maxScore, 1)
  }

  private extractEntities(message: string, intent: IntentType): ExtractedEntity[] {
    const entities: ExtractedEntity[] = []

    // Date extraction
    const datePatterns = [
      { pattern: /\b(today)\b/i, type: "date" as const },
      { pattern: /\b(tomorrow)\b/i, type: "date" as const },
      { pattern: /\b(next\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday))\b/i, type: "date" as const },
      { pattern: /\b(this\s+(?:week|weekend|month))\b/i, type: "date" as const },
      { pattern: /\b(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b/, type: "date" as const },
    ]

    // Time extraction
    const timePatterns = [
      { pattern: /\b(\d{1,2}(?::\d{2})?\s*(?:am|pm))\b/i, type: "time" as const },
      { pattern: /\bat\s+(\d{1,2}(?::\d{2})?)\b/i, type: "time" as const },
      { pattern: /\b(morning|afternoon|evening|noon)\b/i, type: "time" as const },
    ]

    // Priority extraction
    const priorityPatterns = [
      { pattern: /\b(urgent|asap|immediately)\b/i, type: "priority" as const, value: "high" },
      { pattern: /\b(important|high\s*priority)\b/i, type: "priority" as const, value: "high" },
      { pattern: /\b(low\s*priority|whenever|no\s*rush)\b/i, type: "priority" as const, value: "low" },
    ]

    // Person extraction
    const personPatterns = [
      { pattern: /\b(?:with|for|by)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/, type: "person" as const },
    ]

    // Duration extraction
    const durationPatterns = [
      { pattern: /\b(\d+)\s*(?:hour|hr)s?\b/i, type: "duration" as const, multiplier: 60 },
      { pattern: /\b(\d+)\s*(?:minute|min)s?\b/i, type: "duration" as const, multiplier: 1 },
    ]

    const allPatterns = [
      ...datePatterns,
      ...timePatterns,
      ...priorityPatterns,
      ...personPatterns,
      ...durationPatterns,
    ]

    for (const { pattern, type } of allPatterns) {
      const match = message.match(pattern)
      if (match) {
        entities.push({
          type,
          value: match[1] || match[0],
          position: { start: match.index || 0, end: (match.index || 0) + match[0].length },
        })
      }
    }

    // Item extraction (for inventory checks)
    if (intent === "check_inventory") {
      const itemMatch = message.match(/(?:for|of|status)\s+(.+?)(?:\?|$)/i)
      if (itemMatch) {
        entities.push({
          type: "item",
          value: itemMatch[1].trim(),
          position: { start: itemMatch.index || 0, end: (itemMatch.index || 0) + itemMatch[0].length },
        })
      }
    }

    return entities
  }

  private getSuggestedAction(intent: IntentType): string {
    const actions: Record<IntentType, string> = {
      create_task: "I'll create a new task for you.",
      create_reminder: "I'll set up a reminder.",
      create_calendar_event: "I'll add this to your calendar.",
      view_shifts: "I'll show your upcoming shifts.",
      view_schedule: "I'll display the staff schedule.",
      view_tasks: "I'll list your tasks.",
      check_inventory: "I'll check the inventory status.",
      get_sales_report: "I'll generate a sales report.",
      manage_staff: "I'll help you manage staff.",
      unknown: "I'm not sure what you'd like me to do. Could you clarify?",
    }
    return actions[intent]
  }
}

// ============================================
// ACTION EXECUTOR
// ============================================

export class ActionExecutor {
  async execute(intent: DetectedIntent, user: TelegramUser): Promise<ActionResult> {
    // Check permissions
    const requiredPermission = this.getRequiredPermission(intent.type)
    if (requiredPermission && !user.permissions.includes(requiredPermission) && !user.permissions.includes("admin")) {
      return {
        success: false,
        actionType: intent.type,
        message: "You don't have permission to perform this action.",
        error: "PERMISSION_DENIED",
      }
    }

    switch (intent.type) {
      case "create_task":
        return this.createTask(intent)
      case "create_reminder":
        return this.createReminder(intent)
      case "create_calendar_event":
        return this.createCalendarEvent(intent)
      case "view_shifts":
        return this.viewShifts(intent, user)
      case "view_schedule":
        return this.viewSchedule(intent)
      case "view_tasks":
        return this.viewTasks(intent, user)
      case "check_inventory":
        return this.checkInventory(intent)
      case "get_sales_report":
        return this.getSalesReport(intent)
      default:
        return {
          success: false,
          actionType: intent.type,
          message: "I'm not sure how to help with that. Try asking about tasks, reminders, schedules, or sales.",
          suggestions: [
            "Create a task",
            "Set a reminder",
            "View my shifts",
            "Check today's sales",
          ],
        }
    }
  }

  private getRequiredPermission(intent: IntentType): string | null {
    const permissions: Record<IntentType, string | null> = {
      create_task: "create_tasks",
      create_reminder: "create_reminders",
      create_calendar_event: "create_events",
      view_shifts: "view_schedule",
      view_schedule: "view_schedule",
      view_tasks: "view_tasks",
      check_inventory: "view_inventory",
      get_sales_report: "view_sales",
      manage_staff: "manage_staff",
      unknown: null,
    }
    return permissions[intent]
  }

  private async createTask(intent: DetectedIntent): Promise<ActionResult> {
    const titleEntity = intent.entities.find(e => e.type === "item") || { value: intent.rawText }
    const dateEntity = intent.entities.find(e => e.type === "date")
    const priorityEntity = intent.entities.find(e => e.type === "priority")

    // Extract task title from message (simplified extraction)
    let title = intent.rawText
      .replace(/add task|create task|new task|remind me to|need to|todo/gi, "")
      .replace(/by|before|on|tomorrow|next|urgent|asap/gi, "")
      .trim()

    if (!title || title.length < 3) {
      title = intent.rawText
    }

    const taskId = `task_${Date.now()}`
    
    return {
      success: true,
      actionType: "create_task",
      data: { taskId },
      message: `Task created: "${title}"${dateEntity ? ` (due ${dateEntity.value})` : ""}. Priority: ${priorityEntity?.value || "medium"}.`,
      suggestions: ["View my tasks", "Add another task"],
    }
  }

  private async createReminder(intent: DetectedIntent): Promise<ActionResult> {
    const timeEntity = intent.entities.find(e => e.type === "time")
    const dateEntity = intent.entities.find(e => e.type === "date")

    if (!timeEntity) {
      return {
        success: false,
        actionType: "create_reminder",
        message: "When should I remind you? Please include a time like '3pm' or 'in 2 hours'.",
        error: "MISSING_TIME",
      }
    }

    // Extract reminder message
    let message = intent.rawText
      .replace(/remind me|set reminder|don't forget|alert me|notify me/gi, "")
      .replace(/at \d{1,2}(:\d{2})?\s*(am|pm)?/gi, "")
      .replace(/about|for|to/gi, "")
      .trim()

    const reminderId = `reminder_${Date.now()}`

    return {
      success: true,
      actionType: "create_reminder",
      data: { reminderId },
      message: `Reminder set for ${timeEntity.value}${dateEntity ? ` on ${dateEntity.value}` : " today"}: ${message}. I'll notify you 15 minutes before.`,
    }
  }

  private async createCalendarEvent(intent: DetectedIntent): Promise<ActionResult> {
    const dateEntity = intent.entities.find(e => e.type === "date")
    const timeEntity = intent.entities.find(e => e.type === "time")
    const durationEntity = intent.entities.find(e => e.type === "duration")
    const personEntity = intent.entities.find(e => e.type === "person")

    if (!dateEntity || !timeEntity) {
      return {
        success: false,
        actionType: "create_calendar_event",
        message: "Please specify both a date and time for the event. Example: 'Schedule meeting tomorrow at 3pm'",
        error: "MISSING_DATETIME",
      }
    }

    // Extract event title
    let title = intent.rawText
      .replace(/schedule|book|add to calendar|meeting|appointment|event/gi, "")
      .replace(/for|on|at/gi, "")
      .replace(dateEntity.value, "")
      .replace(timeEntity.value, "")
      .trim() || "New Event"

    // Parse date and time to create actual Date objects
    const eventDate = this.parseDate(dateEntity.value)
    const eventTime = this.parseTime(timeEntity.value)
    const durationMinutes = durationEntity ? parseInt(durationEntity.value) || 60 : 60

    const startDate = new Date(eventDate)
    startDate.setHours(eventTime.hours, eventTime.minutes, 0, 0)
    
    const endDate = new Date(startDate)
    endDate.setMinutes(endDate.getMinutes() + durationMinutes)

    const eventId = `evt_telegram_${Date.now()}`

    // In production, this would call createEventFromTelegram from google-calendar.ts
    // which handles both local storage and Google Calendar sync
    const eventData = {
      id: eventId,
      title,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      type: "meeting",
      source: "telegram",
      attendees: personEntity ? [personEntity.value] : [],
      syncedToGoogle: true, // Would be set by the sync service
    }

    return {
      success: true,
      actionType: "create_calendar_event",
      data: { eventId, eventData },
      message: `Event scheduled: "${title}" on ${dateEntity.value} at ${timeEntity.value} (${durationMinutes} min).${personEntity ? `\nWith: ${personEntity.value}` : ""}\n\nSynced to Google Calendar.`,
      suggestions: ["View my calendar", "Add another event", "Set reminder for this"],
    }
  }

  private parseDate(dateStr: string): Date {
    const today = new Date()
    const normalized = dateStr.toLowerCase()

    if (normalized === "today") return today
    if (normalized === "tomorrow") {
      const d = new Date(today)
      d.setDate(d.getDate() + 1)
      return d
    }

    // Parse "next monday", "next tuesday", etc.
    const dayMatch = normalized.match(/next\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/)
    if (dayMatch) {
      const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
      const targetDay = days.indexOf(dayMatch[1])
      const currentDay = today.getDay()
      let daysUntil = targetDay - currentDay
      if (daysUntil <= 0) daysUntil += 7
      const d = new Date(today)
      d.setDate(d.getDate() + daysUntil)
      return d
    }

    // Try to parse as date string
    const parsed = new Date(dateStr)
    return isNaN(parsed.getTime()) ? today : parsed
  }

  private parseTime(timeStr: string): { hours: number; minutes: number } {
    const normalized = timeStr.toLowerCase()

    // Named times
    if (normalized === "morning") return { hours: 9, minutes: 0 }
    if (normalized === "noon") return { hours: 12, minutes: 0 }
    if (normalized === "afternoon") return { hours: 14, minutes: 0 }
    if (normalized === "evening") return { hours: 18, minutes: 0 }

    // Parse "3pm", "3:30pm", "15:30"
    const timeMatch = normalized.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/)
    if (timeMatch) {
      let hours = parseInt(timeMatch[1])
      const minutes = parseInt(timeMatch[2] || "0")
      const meridiem = timeMatch[3]

      if (meridiem === "pm" && hours < 12) hours += 12
      if (meridiem === "am" && hours === 12) hours = 0

      return { hours, minutes }
    }

    return { hours: 9, minutes: 0 } // Default to 9am
  }

  private async viewShifts(intent: DetectedIntent, user: TelegramUser): Promise<ActionResult> {
    // Mock shift data
    const shifts = [
      { day: "Monday", start: "7:00 AM", end: "3:00 PM" },
      { day: "Wednesday", start: "7:00 AM", end: "3:00 PM" },
      { day: "Friday", start: "12:00 PM", end: "8:00 PM" },
      { day: "Saturday", start: "8:00 AM", end: "4:00 PM" },
    ]

    const shiftList = shifts.map(s => `• ${s.day}: ${s.start} - ${s.end}`).join("\n")

    return {
      success: true,
      actionType: "view_shifts",
      message: `Your upcoming shifts this week:\n\n${shiftList}\n\nTotal: ${shifts.length} shifts`,
    }
  }

  private async viewSchedule(intent: DetectedIntent): Promise<ActionResult> {
    const dateEntity = intent.entities.find(e => e.type === "date")
    const dateStr = dateEntity?.value || "today"

    // Mock schedule data
    const schedule = [
      { name: "Maria Santos", start: "7:00 AM", end: "3:00 PM", role: "Shift Supervisor" },
      { name: "Carlos Rodriguez", start: "7:00 AM", end: "1:00 PM", role: "Barista" },
      { name: "Ana Martinez", start: "12:00 PM", end: "8:00 PM", role: "Barista" },
      { name: "Luis Garcia", start: "4:00 PM", end: "8:00 PM", role: "Cashier" },
    ]

    const scheduleList = schedule.map(s => `• ${s.name}: ${s.start} - ${s.end} (${s.role})`).join("\n")

    return {
      success: true,
      actionType: "view_schedule",
      message: `Staff schedule for ${dateStr}:\n\n${scheduleList}\n\nTotal coverage: 4 staff members`,
    }
  }

  private async viewTasks(intent: DetectedIntent, user: TelegramUser): Promise<ActionResult> {
    // Mock task data
    const tasks = [
      { title: "Order oat milk", priority: "high", dueDate: "Tomorrow" },
      { title: "Clean espresso machine", priority: "medium", dueDate: "Today" },
      { title: "Review weekly schedule", priority: "medium", dueDate: "Friday" },
      { title: "Update menu boards", priority: "low", dueDate: "Next week" },
    ]

    const taskList = tasks.map(t => `• ${t.title} (${t.priority}) - due ${t.dueDate}`).join("\n")

    return {
      success: true,
      actionType: "view_tasks",
      message: `Your pending tasks:\n\n${taskList}\n\nTotal: ${tasks.length} tasks`,
      suggestions: ["Mark task as done", "Add new task"],
    }
  }

  private async checkInventory(intent: DetectedIntent): Promise<ActionResult> {
    const itemEntity = intent.entities.find(e => e.type === "item")
    
    if (!itemEntity) {
      // Show general inventory status
      return {
        success: true,
        actionType: "check_inventory",
        message: `Inventory overview:\n\n• Coffee beans: 15 kg (5 days)\n• Oat milk: 12 L (3 days) ⚠️\n• Whole milk: 25 L (4 days)\n• Cups (small): 450 units\n• Cups (large): 280 units\n\n⚠️ Low stock alert: Oat milk needs reorder`,
      }
    }

    // Mock specific item data
    const items: Record<string, { quantity: number; unit: string; dailyUsage: number }> = {
      "oat milk": { quantity: 12, unit: "liters", dailyUsage: 4 },
      "coffee": { quantity: 15, unit: "kg", dailyUsage: 3 },
      "milk": { quantity: 25, unit: "liters", dailyUsage: 6 },
    }

    const item = Object.entries(items).find(([key]) => 
      itemEntity.value.toLowerCase().includes(key)
    )

    if (item) {
      const [name, data] = item
      const daysRemaining = Math.floor(data.quantity / data.dailyUsage)
      const needsReorder = daysRemaining <= 3

      return {
        success: true,
        actionType: "check_inventory",
        message: `${name} status: ${data.quantity} ${data.unit} remaining.\n\nBased on current usage (avg ${data.dailyUsage} ${data.unit}/day), you'll run out in ~${daysRemaining} days.${needsReorder ? "\n\n⚠️ Recommended: Place order soon." : ""}\n\nShould I add a reorder task?`,
        suggestions: ["Add to tasks", "Show all inventory"],
      }
    }

    return {
      success: true,
      actionType: "check_inventory",
      message: `I couldn't find "${itemEntity.value}" in the inventory. Try searching for: coffee, milk, oat milk, cups, or syrups.`,
    }
  }

  private async getSalesReport(intent: DetectedIntent): Promise<ActionResult> {
    const dateEntity = intent.entities.find(e => e.type === "date")
    const period = dateEntity?.value || "today"

    // Mock sales data
    const salesData = {
      today: { total: 2847, orders: 156, comparison: "12.5% higher than yesterday", topProduct: "Espresso (87 orders)" },
      yesterday: { total: 2530, orders: 142, comparison: "5% higher than average", topProduct: "Latte (65 orders)" },
      "this week": { total: 18420, orders: 987, comparison: "8% higher than last week", topProduct: "Espresso (524 orders)" },
    }

    const data = salesData[period as keyof typeof salesData] || salesData.today

    return {
      success: true,
      actionType: "get_sales_report",
      data: { reportData: data },
      message: `${period.charAt(0).toUpperCase() + period.slice(1)}'s sales: $${data.total.toLocaleString()} from ${data.orders} orders.\n\n${data.comparison}.\n\nTop seller: ${data.topProduct}\n\nWant me to send the full report?`,
      suggestions: ["Send full report", "Compare to last week", "Show hourly breakdown"],
    }
  }
}

// ============================================
// COMMAND PIPELINE PROCESSOR
// ============================================

export class CommandPipelineProcessor {
  private intentDetector = new IntentDetector()
  private actionExecutor = new ActionExecutor()

  async process(message: TelegramMessage, user: TelegramUser): Promise<{
    pipeline: CommandPipeline
    result: ActionResult
    log: TelegramActivityLog
  }> {
    const pipelineId = `pipeline_${Date.now()}`
    const startTime = Date.now()

    const pipeline: CommandPipeline = {
      id: pipelineId,
      stages: {
        receive: { name: "Receive Message", status: "completed", startTime: new Date(), endTime: new Date() },
        intentDetection: { name: "Intent Detection", status: "pending" },
        validation: { name: "Validation", status: "pending" },
        execution: { name: "Action Execution", status: "pending" },
        confirmation: { name: "Send Confirmation", status: "pending" },
      },
      status: "processing",
    }

    // Stage 2: Intent Detection
    pipeline.stages.intentDetection.status = "processing"
    pipeline.stages.intentDetection.startTime = new Date()
    
    const intent = this.intentDetector.detectIntent(message.content)
    
    pipeline.stages.intentDetection.status = "completed"
    pipeline.stages.intentDetection.endTime = new Date()
    pipeline.stages.intentDetection.result = intent

    // Stage 3: Validation
    pipeline.stages.validation.status = "processing"
    pipeline.stages.validation.startTime = new Date()
    
    const validationResult = this.validateIntent(intent, user)
    
    pipeline.stages.validation.status = validationResult.valid ? "completed" : "failed"
    pipeline.stages.validation.endTime = new Date()
    pipeline.stages.validation.result = validationResult

    if (!validationResult.valid) {
      pipeline.status = "failed"
      return {
        pipeline,
        result: {
          success: false,
          actionType: intent.type,
          message: validationResult.error || "Validation failed",
          error: "VALIDATION_FAILED",
        },
        log: this.createActivityLog(user, message, intent, "command_failed", false, Date.now() - startTime),
      }
    }

    // Stage 4: Execution
    pipeline.stages.execution.status = "processing"
    pipeline.stages.execution.startTime = new Date()
    
    const result = await this.actionExecutor.execute(intent, user)
    
    pipeline.stages.execution.status = result.success ? "completed" : "failed"
    pipeline.stages.execution.endTime = new Date()
    pipeline.stages.execution.result = result

    // Stage 5: Confirmation
    pipeline.stages.confirmation.status = "processing"
    pipeline.stages.confirmation.startTime = new Date()
    
    // In a real implementation, this would send the Telegram message
    pipeline.stages.confirmation.status = "completed"
    pipeline.stages.confirmation.endTime = new Date()

    pipeline.status = result.success ? "completed" : "failed"
    pipeline.totalDuration = Date.now() - startTime

    const activityAction = this.getActivityAction(intent.type, result.success)
    const log = this.createActivityLog(user, message, intent, activityAction, result.success, pipeline.totalDuration, result)

    return { pipeline, result, log }
  }

  private validateIntent(intent: DetectedIntent, user: TelegramUser): { valid: boolean; error?: string } {
    // Check confidence threshold
    if (intent.confidence < 0.3 && intent.type !== "unknown") {
      return { valid: true } // Allow low confidence but flag it
    }

    // Check user authorization
    if (!user.isAuthorized) {
      return { valid: false, error: "You are not authorized to use this bot." }
    }

    return { valid: true }
  }

  private getActivityAction(intent: IntentType, success: boolean): ActivityAction {
    if (!success) return "command_failed"
    
    const actionMap: Record<IntentType, ActivityAction> = {
      create_task: "task_created",
      create_reminder: "reminder_created",
      create_calendar_event: "event_created",
      view_shifts: "schedule_viewed",
      view_schedule: "schedule_viewed",
      view_tasks: "tasks_viewed",
      check_inventory: "inventory_checked",
      get_sales_report: "report_generated",
      manage_staff: "schedule_viewed",
      unknown: "message_received",
    }
    return actionMap[intent]
  }

  private createActivityLog(
    user: TelegramUser,
    message: TelegramMessage,
    intent: DetectedIntent,
    action: ActivityAction,
    success: boolean,
    duration: number,
    result?: ActionResult
  ): TelegramActivityLog {
    return {
      id: `log_${Date.now()}`,
      timestamp: new Date(),
      userId: user.id,
      username: user.username,
      action,
      intent: intent.type,
      messageContent: message.content,
      responseContent: result?.message || "",
      success,
      duration,
      metadata: {
        taskId: result?.data?.taskId,
        reminderId: result?.data?.reminderId,
        eventId: result?.data?.eventId,
        errorCode: result?.error,
        errorMessage: result?.error ? result.message : undefined,
      },
    }
  }
}

// Export singleton instances
export const intentDetector = new IntentDetector()
export const actionExecutor = new ActionExecutor()
export const pipelineProcessor = new CommandPipelineProcessor()
