// Telegram Integration Types

// ============================================
// INTENT DETECTION
// ============================================

export type IntentType =
  | "create_task"
  | "create_reminder"
  | "create_calendar_event"
  | "view_shifts"
  | "view_schedule"
  | "view_tasks"
  | "check_inventory"
  | "get_sales_report"
  | "manage_staff"
  | "unknown"

export interface DetectedIntent {
  type: IntentType
  confidence: number // 0-1
  entities: ExtractedEntity[]
  rawText: string
  suggestedAction: string
}

export interface ExtractedEntity {
  type: "date" | "time" | "person" | "task" | "priority" | "duration" | "location" | "item"
  value: string
  normalizedValue?: string | Date | number
  position: { start: number; end: number }
}

// ============================================
// MESSAGE TYPES
// ============================================

export interface TelegramUser {
  id: string
  telegramId: string
  username: string
  firstName: string
  lastName?: string
  isAuthorized: boolean
  role: "owner" | "manager" | "staff"
  permissions: TelegramPermission[]
  notificationPreferences: NotificationPreferences
  createdAt: Date
  lastActiveAt: Date
}

export type TelegramPermission =
  | "view_schedule"
  | "view_tasks"
  | "create_tasks"
  | "create_reminders"
  | "create_events"
  | "view_sales"
  | "view_inventory"
  | "manage_staff"
  | "admin"

export interface NotificationPreferences {
  shiftReminders: boolean
  shiftReminderMinutes: number // minutes before shift
  taskDeadlines: boolean
  dailySummary: boolean
  dailySummaryTime: string // HH:mm format
  lowInventoryAlerts: boolean
  salesMilestones: boolean
  staffUpdates: boolean
  quietHoursEnabled: boolean
  quietHoursStart: string // HH:mm
  quietHoursEnd: string // HH:mm
}

export interface TelegramMessage {
  id: string
  telegramMessageId: number
  chatId: string
  userId: string
  type: "incoming" | "outgoing"
  content: string
  timestamp: Date
  detectedIntent?: DetectedIntent
  actionTaken?: ActionResult
  metadata?: Record<string, unknown>
}

// ============================================
// ACTION EXECUTION
// ============================================

export interface ActionResult {
  success: boolean
  actionType: IntentType
  data?: {
    taskId?: string
    reminderId?: string
    eventId?: string
    reportData?: unknown
  }
  message: string
  suggestions?: string[]
  error?: string
}

export interface CommandContext {
  user: TelegramUser
  message: TelegramMessage
  intent: DetectedIntent
  sessionData?: Record<string, unknown>
}

// ============================================
// COMMAND PIPELINE
// ============================================

export interface PipelineStage {
  name: string
  status: "pending" | "processing" | "completed" | "failed"
  startTime?: Date
  endTime?: Date
  result?: unknown
  error?: string
}

export interface CommandPipeline {
  id: string
  stages: {
    receive: PipelineStage
    intentDetection: PipelineStage
    validation: PipelineStage
    execution: PipelineStage
    confirmation: PipelineStage
  }
  totalDuration?: number
  status: "processing" | "completed" | "failed"
}

// ============================================
// BOT CONFIGURATION
// ============================================

export interface TelegramBotConfig {
  botToken: string
  botUsername: string
  webhookUrl?: string
  isPolling: boolean
  isActive: boolean
  createdAt: Date
  lastVerifiedAt?: Date
}

export interface NotificationRule {
  id: string
  name: string
  description: string
  trigger: NotificationTrigger
  conditions: NotificationCondition[]
  actions: NotificationAction[]
  isActive: boolean
  targetUsers: "all" | "managers" | "staff" | string[] // specific user IDs
  createdAt: Date
  lastTriggeredAt?: Date
}

export type NotificationTrigger =
  | { type: "shift_start"; minutesBefore: number }
  | { type: "shift_end"; minutesBefore: number }
  | { type: "task_due"; minutesBefore: number }
  | { type: "inventory_low"; threshold: number }
  | { type: "sales_milestone"; amount: number }
  | { type: "schedule_published" }
  | { type: "shift_swap_request" }
  | { type: "daily_summary"; time: string }
  | { type: "weekly_summary"; dayOfWeek: number; time: string }

export interface NotificationCondition {
  field: string
  operator: "equals" | "not_equals" | "greater_than" | "less_than" | "contains"
  value: unknown
}

export interface NotificationAction {
  type: "send_message" | "send_report" | "create_task" | "log_activity"
  template?: string
  data?: Record<string, unknown>
}

// ============================================
// ACTIVITY LOGS
// ============================================

export interface TelegramActivityLog {
  id: string
  timestamp: Date
  userId: string
  username: string
  action: ActivityAction
  intent?: IntentType
  messageContent: string
  responseContent: string
  success: boolean
  duration: number // milliseconds
  metadata?: {
    taskId?: string
    reminderId?: string
    eventId?: string
    errorCode?: string
    errorMessage?: string
  }
}

export type ActivityAction =
  | "message_received"
  | "intent_detected"
  | "task_created"
  | "reminder_created"
  | "event_created"
  | "schedule_viewed"
  | "tasks_viewed"
  | "report_generated"
  | "inventory_checked"
  | "command_failed"
  | "authorization_denied"

// ============================================
// COMMAND TEMPLATES
// ============================================

export interface CommandTemplate {
  id: string
  name: string
  intent: IntentType
  patterns: string[] // Natural language patterns that match this command
  examples: string[]
  requiredPermissions: TelegramPermission[]
  parameters: CommandParameter[]
  responseTemplate: string
}

export interface CommandParameter {
  name: string
  type: "string" | "date" | "time" | "number" | "person" | "priority"
  required: boolean
  defaultValue?: unknown
  extractionHints: string[] // Words/patterns that help extract this parameter
}

// ============================================
// SAMPLE COMMAND TEMPLATES
// ============================================

export const COMMAND_TEMPLATES: CommandTemplate[] = [
  {
    id: "create_task",
    name: "Create Task",
    intent: "create_task",
    patterns: [
      "add task",
      "create task",
      "new task",
      "remind me to",
      "need to",
      "add to tasks",
      "todo",
    ],
    examples: [
      "Add task to order more coffee beans",
      "Create task: clean espresso machine tomorrow",
      "Need to call supplier by Friday",
    ],
    requiredPermissions: ["create_tasks"],
    parameters: [
      {
        name: "title",
        type: "string",
        required: true,
        extractionHints: ["task", "to do", "need to"],
      },
      {
        name: "dueDate",
        type: "date",
        required: false,
        extractionHints: ["by", "before", "on", "tomorrow", "next"],
      },
      {
        name: "priority",
        type: "priority",
        required: false,
        defaultValue: "medium",
        extractionHints: ["urgent", "important", "high", "low", "asap"],
      },
    ],
    responseTemplate:
      "Task created: {{title}}{{#if dueDate}} (due {{dueDate}}){{/if}}. Priority: {{priority}}.",
  },
  {
    id: "create_reminder",
    name: "Create Reminder",
    intent: "create_reminder",
    patterns: [
      "remind me",
      "set reminder",
      "don't forget",
      "alert me",
      "notify me",
    ],
    examples: [
      "Remind me about staff meeting at 3pm",
      "Set reminder for inventory check tomorrow morning",
      "Alert me when it's time to close",
    ],
    requiredPermissions: ["create_reminders"],
    parameters: [
      {
        name: "message",
        type: "string",
        required: true,
        extractionHints: ["about", "for", "to"],
      },
      {
        name: "time",
        type: "time",
        required: true,
        extractionHints: ["at", "in", "before", "after"],
      },
      {
        name: "date",
        type: "date",
        required: false,
        defaultValue: "today",
        extractionHints: ["today", "tomorrow", "on"],
      },
    ],
    responseTemplate:
      "Reminder set for {{time}} {{date}}: {{message}}. I'll notify you 15 minutes before.",
  },
  {
    id: "create_event",
    name: "Create Calendar Event",
    intent: "create_calendar_event",
    patterns: [
      "schedule",
      "book",
      "add to calendar",
      "meeting",
      "appointment",
      "event",
    ],
    examples: [
      "Schedule team meeting for Friday at 2pm",
      "Book supplier visit for next Monday",
      "Add training session to calendar",
    ],
    requiredPermissions: ["create_events"],
    parameters: [
      {
        name: "title",
        type: "string",
        required: true,
        extractionHints: ["meeting", "event", "session"],
      },
      {
        name: "date",
        type: "date",
        required: true,
        extractionHints: ["on", "for", "next"],
      },
      {
        name: "time",
        type: "time",
        required: true,
        extractionHints: ["at", "from"],
      },
      {
        name: "duration",
        type: "number",
        required: false,
        defaultValue: 60,
        extractionHints: ["for", "minutes", "hours", "hour"],
      },
    ],
    responseTemplate:
      "Event scheduled: {{title}} on {{date}} at {{time}} ({{duration}} min).",
  },
  {
    id: "view_shifts",
    name: "View Shifts",
    intent: "view_shifts",
    patterns: [
      "my shifts",
      "when do I work",
      "my schedule",
      "upcoming shifts",
      "next shift",
    ],
    examples: [
      "What are my shifts this week?",
      "When do I work next?",
      "Show my upcoming shifts",
    ],
    requiredPermissions: ["view_schedule"],
    parameters: [
      {
        name: "period",
        type: "string",
        required: false,
        defaultValue: "week",
        extractionHints: ["today", "tomorrow", "this week", "next week"],
      },
    ],
    responseTemplate: "Your upcoming shifts:\n{{#each shifts}}• {{day}}: {{start}} - {{end}}\n{{/each}}",
  },
  {
    id: "view_schedule",
    name: "View Employee Schedule",
    intent: "view_schedule",
    patterns: [
      "who's working",
      "who is working",
      "staff schedule",
      "team schedule",
      "coverage",
    ],
    examples: [
      "Who's working tomorrow?",
      "Show me the staff schedule for Friday",
      "What's our coverage this weekend?",
    ],
    requiredPermissions: ["view_schedule"],
    parameters: [
      {
        name: "date",
        type: "date",
        required: false,
        defaultValue: "today",
        extractionHints: ["today", "tomorrow", "on"],
      },
    ],
    responseTemplate:
      "Staff schedule for {{date}}:\n{{#each staff}}• {{name}}: {{start}} - {{end}} ({{role}})\n{{/each}}",
  },
  {
    id: "view_tasks",
    name: "View Tasks",
    intent: "view_tasks",
    patterns: [
      "my tasks",
      "pending tasks",
      "what needs to be done",
      "todo list",
      "task list",
    ],
    examples: [
      "What are my pending tasks?",
      "Show my todo list",
      "What needs to be done today?",
    ],
    requiredPermissions: ["view_tasks"],
    parameters: [
      {
        name: "filter",
        type: "string",
        required: false,
        defaultValue: "pending",
        extractionHints: ["pending", "completed", "all", "today", "overdue"],
      },
    ],
    responseTemplate:
      "Your {{filter}} tasks:\n{{#each tasks}}• {{title}} ({{priority}}) - due {{dueDate}}\n{{/each}}",
  },
  {
    id: "check_inventory",
    name: "Check Inventory",
    intent: "check_inventory",
    patterns: [
      "inventory",
      "stock",
      "how much",
      "do we have",
      "supplies",
    ],
    examples: [
      "What's the inventory status for oat milk?",
      "How much coffee do we have?",
      "Check supplies",
    ],
    requiredPermissions: ["view_inventory"],
    parameters: [
      {
        name: "item",
        type: "string",
        required: false,
        extractionHints: ["for", "of", "status"],
      },
    ],
    responseTemplate:
      "{{item}} status: {{quantity}} {{unit}} remaining. Based on usage (avg {{dailyUsage}}/day), you'll run out in ~{{daysRemaining}} days.",
  },
  {
    id: "get_sales",
    name: "Get Sales Report",
    intent: "get_sales_report",
    patterns: [
      "sales",
      "revenue",
      "how much did we make",
      "earnings",
      "today's numbers",
    ],
    examples: [
      "What are today's sales?",
      "Show me this week's revenue",
      "How much did we make yesterday?",
    ],
    requiredPermissions: ["view_sales"],
    parameters: [
      {
        name: "period",
        type: "string",
        required: false,
        defaultValue: "today",
        extractionHints: ["today", "yesterday", "this week", "this month"],
      },
    ],
    responseTemplate:
      "{{period}} sales: ${{total}} from {{orderCount}} orders. {{comparison}}. Top seller: {{topProduct}}.",
  },
]
