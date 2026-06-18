import DashboardLayout from "@/components/dashboard-layout"
import { TelegramSettingsStats } from "@/components/telegram/settings/settings-stats"
import { BotConfigPanel } from "@/components/telegram/settings/bot-config-panel"
import { AuthorizedUsersPanel } from "@/components/telegram/settings/authorized-users-panel"
import { NotificationRulesPanel } from "@/components/telegram/settings/notification-rules-panel"
import { TelegramNav } from "@/components/telegram/telegram-nav"

export default function TelegramSettingsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header with Nav */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Telegram Settings</h1>
            <p className="text-sm text-muted-foreground">
              Configure your Telegram bot, manage authorized users, and set up notification rules.
            </p>
          </div>
          <TelegramNav />
        </div>

        {/* Stats Cards */}
        <TelegramSettingsStats />

        {/* Settings Panels */}
        <div className="grid gap-6 lg:grid-cols-2">
          <BotConfigPanel />
          <AuthorizedUsersPanel />
        </div>

        {/* Notification Rules - Full Width */}
        <NotificationRulesPanel />
      </div>
    </DashboardLayout>
  )
}
