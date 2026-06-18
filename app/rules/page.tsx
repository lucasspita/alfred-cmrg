"use client"

import DashboardLayout from "@/components/dashboard-layout"
import { RulesStats } from "@/components/rules/rules-stats"
import { RulesTabs } from "@/components/rules/rules-tabs"

export default function RulesPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Scheduling Rules</h1>
          <p className="text-muted-foreground">
            Configure hard constraints, soft preferences, and operational tasks
          </p>
        </div>

        <RulesStats />
        <RulesTabs />
      </div>
    </DashboardLayout>
  )
}
