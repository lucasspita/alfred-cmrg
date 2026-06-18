import DashboardLayout from "@/components/dashboard-layout"
import { TelegramStats } from "@/components/telegram/telegram-stats"
import { MessageHistory } from "@/components/telegram/message-history"
import { BotCommands } from "@/components/telegram/bot-commands"
import { QuickReplies } from "@/components/telegram/quick-replies"
import { TelegramNav } from "@/components/telegram/telegram-nav"

export default function TelegramPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header with Nav */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Telegram Assistant</h1>
            <p className="text-sm text-muted-foreground">
              Manage your coffee shop via natural language commands
            </p>
          </div>
          <TelegramNav />
        </div>

        {/* Stats Cards */}
        <TelegramStats />

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Message History - Takes 2 columns */}
          <div className="lg:col-span-2">
            <MessageHistory />
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <BotCommands />
            <QuickReplies />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
