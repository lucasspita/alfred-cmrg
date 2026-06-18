// Telegram Sample Data

import {
  TelegramUser,
  TelegramMessage,
  NotificationRule,
  TelegramBotConfig,
  TelegramActivityLog,
} from "./types/telegram"

// ============================================
// BOT CONFIGURATION
// ============================================

export const sampleBotConfig: TelegramBotConfig = {
  botToken: "••••••••••:XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  botUsername: "@BrewAssistantBot",
  webhookUrl: "https://brew-assist.vercel.app/api/telegram/webhook",
  isPolling: false,
  isActive: true,
  createdAt: new Date("2024-01-15"),
  lastVerifiedAt: new Date(),
}

// ============================================
// AUTHORIZED USERS
// ============================================

export const sampleTelegramUsers: TelegramUser[] = [
  {
    id: "tg_user_1",
    telegramId: "123456789",
    username: "juanowner",
    firstName: "Juan",
    lastName: "Martinez",
    isAuthorized: true,
    role: "owner",
    permissions: ["admin"],
    notificationPreferences: {
      shiftReminders: true,
      shiftReminderMinutes: 30,
      taskDeadlines: true,
      dailySummary: true,
      dailySummaryTime: "08:00",
      lowInventoryAlerts: true,
      salesMilestones: true,
      staffUpdates: true,
      quietHoursEnabled: true,
      quietHoursStart: "22:00",
      quietHoursEnd: "07:00",
    },
    createdAt: new Date("2024-01-15"),
    lastActiveAt: new Date(),
  },
  {
    id: "tg_user_2",
    telegramId: "234567890",
    username: "maria_santos",
    firstName: "Maria",
    lastName: "Santos",
    isAuthorized: true,
    role: "manager",
    permissions: [
      "view_schedule",
      "view_tasks",
      "create_tasks",
      "create_reminders",
      "create_events",
      "view_sales",
      "view_inventory",
      "manage_staff",
    ],
    notificationPreferences: {
      shiftReminders: true,
      shiftReminderMinutes: 60,
      taskDeadlines: true,
      dailySummary: true,
      dailySummaryTime: "07:00",
      lowInventoryAlerts: true,
      salesMilestones: true,
      staffUpdates: true,
      quietHoursEnabled: true,
      quietHoursStart: "23:00",
      quietHoursEnd: "06:00",
    },
    createdAt: new Date("2024-01-20"),
    lastActiveAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
  },
  {
    id: "tg_user_3",
    telegramId: "345678901",
    username: "carlos_r",
    firstName: "Carlos",
    lastName: "Rodriguez",
    isAuthorized: true,
    role: "staff",
    permissions: [
      "view_schedule",
      "view_tasks",
      "create_tasks",
      "create_reminders",
    ],
    notificationPreferences: {
      shiftReminders: true,
      shiftReminderMinutes: 45,
      taskDeadlines: true,
      dailySummary: false,
      dailySummaryTime: "08:00",
      lowInventoryAlerts: false,
      salesMilestones: false,
      staffUpdates: true,
      quietHoursEnabled: true,
      quietHoursStart: "21:00",
      quietHoursEnd: "08:00",
    },
    createdAt: new Date("2024-02-01"),
    lastActiveAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
  },
  {
    id: "tg_user_4",
    telegramId: "456789012",
    username: "ana_m",
    firstName: "Ana",
    lastName: "Martinez",
    isAuthorized: true,
    role: "staff",
    permissions: [
      "view_schedule",
      "view_tasks",
      "create_tasks",
      "create_reminders",
    ],
    notificationPreferences: {
      shiftReminders: true,
      shiftReminderMinutes: 30,
      taskDeadlines: true,
      dailySummary: false,
      dailySummaryTime: "08:00",
      lowInventoryAlerts: false,
      salesMilestones: false,
      staffUpdates: true,
      quietHoursEnabled: false,
      quietHoursStart: "22:00",
      quietHoursEnd: "07:00",
    },
    createdAt: new Date("2024-02-15"),
    lastActiveAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
  },
  {
    id: "tg_user_5",
    telegramId: "567890123",
    username: "pending_user",
    firstName: "Roberto",
    lastName: "Gonzalez",
    isAuthorized: false,
    role: "staff",
    permissions: [],
    notificationPreferences: {
      shiftReminders: true,
      shiftReminderMinutes: 30,
      taskDeadlines: true,
      dailySummary: false,
      dailySummaryTime: "08:00",
      lowInventoryAlerts: false,
      salesMilestones: false,
      staffUpdates: true,
      quietHoursEnabled: false,
      quietHoursStart: "22:00",
      quietHoursEnd: "07:00",
    },
    createdAt: new Date(),
    lastActiveAt: new Date(),
  },
]

// ============================================
// NOTIFICATION RULES
// ============================================

export const sampleNotificationRules: NotificationRule[] = [
  {
    id: "rule_1",
    name: "Shift Start Reminder",
    description: "Remind employees 30 minutes before their shift starts",
    trigger: { type: "shift_start", minutesBefore: 30 },
    conditions: [],
    actions: [
      {
        type: "send_message",
        template: "Your shift starts in 30 minutes at {{shiftStart}}. Don't forget to clock in!",
      },
    ],
    isActive: true,
    targetUsers: "all",
    createdAt: new Date("2024-01-15"),
    lastTriggeredAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: "rule_2",
    name: "Daily Sales Summary",
    description: "Send daily sales summary to managers at 9 PM",
    trigger: { type: "daily_summary", time: "21:00" },
    conditions: [],
    actions: [
      {
        type: "send_report",
        template: "Daily Sales Summary for {{date}}:\n\nTotal: ${{total}}\nOrders: {{orderCount}}\nTop Seller: {{topProduct}}\n\nCompared to yesterday: {{comparison}}",
      },
    ],
    isActive: true,
    targetUsers: "managers",
    createdAt: new Date("2024-01-15"),
    lastTriggeredAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: "rule_3",
    name: "Low Inventory Alert",
    description: "Alert when inventory items fall below threshold (3 days supply)",
    trigger: { type: "inventory_low", threshold: 3 },
    conditions: [],
    actions: [
      {
        type: "send_message",
        template: "Low inventory alert: {{item}} is running low ({{quantity}} {{unit}} remaining, ~{{daysLeft}} days). Consider reordering.",
      },
      {
        type: "create_task",
        data: { title: "Reorder {{item}}", priority: "high" },
      },
    ],
    isActive: true,
    targetUsers: "managers",
    createdAt: new Date("2024-01-20"),
    lastTriggeredAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
  },
  {
    id: "rule_4",
    name: "Task Due Reminder",
    description: "Remind about tasks due in 1 hour",
    trigger: { type: "task_due", minutesBefore: 60 },
    conditions: [],
    actions: [
      {
        type: "send_message",
        template: "Task reminder: \"{{taskTitle}}\" is due in 1 hour.",
      },
    ],
    isActive: true,
    targetUsers: "all",
    createdAt: new Date("2024-01-25"),
    lastTriggeredAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
  },
  {
    id: "rule_5",
    name: "Weekly Schedule Published",
    description: "Notify all staff when the new schedule is published",
    trigger: { type: "schedule_published" },
    conditions: [],
    actions: [
      {
        type: "send_message",
        template: "The schedule for {{weekRange}} has been published. Check your shifts in the app or ask me 'show my shifts'.",
      },
    ],
    isActive: true,
    targetUsers: "all",
    createdAt: new Date("2024-02-01"),
    lastTriggeredAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
  {
    id: "rule_6",
    name: "Sales Milestone",
    description: "Celebrate when daily sales exceed $3,000",
    trigger: { type: "sales_milestone", amount: 3000 },
    conditions: [],
    actions: [
      {
        type: "send_message",
        template: "Great job team! We've hit ${{amount}} in sales today! Keep up the excellent work!",
      },
    ],
    isActive: true,
    targetUsers: "all",
    createdAt: new Date("2024-02-10"),
    lastTriggeredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: "rule_7",
    name: "Shift Swap Request",
    description: "Notify managers when a shift swap is requested",
    trigger: { type: "shift_swap_request" },
    conditions: [],
    actions: [
      {
        type: "send_message",
        template: "Shift swap request: {{requesterName}} wants to swap their {{originalShift}} shift with {{targetName}}. Approve or deny in the app.",
      },
    ],
    isActive: true,
    targetUsers: "managers",
    createdAt: new Date("2024-02-15"),
  },
]

// ============================================
// ACTIVITY LOGS
// ============================================

export const sampleActivityLogs: TelegramActivityLog[] = [
  {
    id: "log_1",
    timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 min ago
    userId: "tg_user_1",
    username: "juanowner",
    action: "report_generated",
    intent: "get_sales_report",
    messageContent: "What are today's sales?",
    responseContent: "Today's sales: $2,847 from 156 orders. That's 12.5% higher than yesterday! Top seller: Espresso (87 orders).",
    success: true,
    duration: 245,
  },
  {
    id: "log_2",
    timestamp: new Date(Date.now() - 25 * 60 * 1000), // 25 min ago
    userId: "tg_user_2",
    username: "maria_santos",
    action: "task_created",
    intent: "create_task",
    messageContent: "Add task to order more oat milk by tomorrow",
    responseContent: "Task created: \"Order more oat milk\" (due tomorrow). Priority: high.",
    success: true,
    duration: 178,
    metadata: { taskId: "task_123" },
  },
  {
    id: "log_3",
    timestamp: new Date(Date.now() - 45 * 60 * 1000), // 45 min ago
    userId: "tg_user_3",
    username: "carlos_r",
    action: "schedule_viewed",
    intent: "view_shifts",
    messageContent: "What are my shifts this week?",
    responseContent: "Your upcoming shifts this week:\n\n• Monday: 7:00 AM - 3:00 PM\n• Wednesday: 7:00 AM - 3:00 PM\n• Friday: 12:00 PM - 8:00 PM\n• Saturday: 8:00 AM - 4:00 PM",
    success: true,
    duration: 156,
  },
  {
    id: "log_4",
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    userId: "tg_user_1",
    username: "juanowner",
    action: "inventory_checked",
    intent: "check_inventory",
    messageContent: "How much coffee do we have?",
    responseContent: "Coffee beans status: 15 kg remaining. Based on usage (avg 3 kg/day), you'll run out in ~5 days.",
    success: true,
    duration: 189,
  },
  {
    id: "log_5",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    userId: "tg_user_4",
    username: "ana_m",
    action: "reminder_created",
    intent: "create_reminder",
    messageContent: "Remind me about staff meeting at 3pm",
    responseContent: "Reminder set for 3:00 PM today: Staff meeting. I'll notify you 15 minutes before.",
    success: true,
    duration: 134,
    metadata: { reminderId: "reminder_456" },
  },
  {
    id: "log_6",
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
    userId: "tg_user_2",
    username: "mauro_gallardo",
    action: "schedule_viewed",
    intent: "view_schedule",
    messageContent: "¿Quién trabaja mañana?",
    responseContent: "Personal para mañana:\n\n• Laura Pugliese: 6:00 - 14:00 (Barista Principal)\n• Eduardo Ance: 6:00 - 14:00 (Mozo)\n• Mariana Armoa: 10:00 - 18:00 (Moza)\n• Dante Villa: 14:00 - 22:00 (Mozo)",
    success: true,
    duration: 201,
  },
  {
    id: "log_7",
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    userId: "tg_user_3",
    username: "carlos_r",
    action: "tasks_viewed",
    intent: "view_tasks",
    messageContent: "What are my pending tasks?",
    responseContent: "Your pending tasks:\n\n• Clean espresso machine (medium) - due Today\n• Restock cups (low) - due Tomorrow",
    success: true,
    duration: 145,
  },
  {
    id: "log_8",
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    userId: "tg_user_5",
    username: "pending_user",
    action: "authorization_denied",
    intent: "view_shifts",
    messageContent: "Show my shifts",
    responseContent: "You are not authorized to use this bot. Please contact your manager for access.",
    success: false,
    duration: 45,
    metadata: { errorCode: "UNAUTHORIZED", errorMessage: "User not authorized" },
  },
  {
    id: "log_9",
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    userId: "tg_user_1",
    username: "juanowner",
    action: "event_created",
    intent: "create_calendar_event",
    messageContent: "Schedule team meeting for Friday at 2pm",
    responseContent: "Event scheduled: \"Team meeting\" on Friday at 2:00 PM (60 min).",
    success: true,
    duration: 167,
    metadata: { eventId: "event_789" },
  },
  {
    id: "log_10",
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    userId: "tg_user_2",
    username: "maria_santos",
    action: "command_failed",
    intent: "unknown",
    messageContent: "blah blah random text",
    responseContent: "I'm not sure how to help with that. Try asking about tasks, reminders, schedules, or sales.",
    success: false,
    duration: 89,
    metadata: { errorCode: "UNKNOWN_INTENT" },
  },
]

// ============================================
// MESSAGE HISTORY (Enhanced)
// ============================================

export const sampleTelegramMessages: TelegramMessage[] = [
  {
    id: "msg_1",
    telegramMessageId: 1001,
    chatId: "chat_123",
    userId: "tg_user_1",
    type: "incoming",
    content: "Check today's sales report",
    timestamp: new Date(Date.now() - 10 * 60 * 1000),
    detectedIntent: {
      type: "get_sales_report",
      confidence: 0.92,
      entities: [{ type: "date", value: "today", position: { start: 6, end: 11 } }],
      rawText: "Check today's sales report",
      suggestedAction: "I'll generate a sales report.",
    },
    actionTaken: {
      success: true,
      actionType: "get_sales_report",
      message: "Today's sales: $2,847 from 156 orders.",
    },
  },
  {
    id: "msg_2",
    telegramMessageId: 1002,
    chatId: "chat_123",
    userId: "tg_user_1",
    type: "outgoing",
    content: "Today's sales: $2,847 from 156 orders. That's 12.5% higher than yesterday! Top seller: Espresso (87 orders). Want me to send the full report?",
    timestamp: new Date(Date.now() - 10 * 60 * 1000 + 500),
  },
  {
    id: "msg_3",
    telegramMessageId: 1003,
    chatId: "chat_123",
    userId: "tg_user_1",
    type: "incoming",
    content: "Remind me about staff meeting at 3pm",
    timestamp: new Date(Date.now() - 25 * 60 * 1000),
    detectedIntent: {
      type: "create_reminder",
      confidence: 0.95,
      entities: [
        { type: "time", value: "3pm", position: { start: 33, end: 36 } },
      ],
      rawText: "Remind me about staff meeting at 3pm",
      suggestedAction: "I'll set up a reminder.",
    },
  },
]
