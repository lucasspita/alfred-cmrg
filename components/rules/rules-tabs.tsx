"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { HardConstraintsPanel } from "./hard-constraints-panel"
import { SoftPreferencesPanel } from "./soft-preferences-panel"
import { OperationalTasksPanel } from "./operational-tasks-panel"
import { StaffingRulesPanel } from "./staffing-rules-panel"
import { PrioritiesPanel } from "./priorities-panel"

export function RulesTabs() {
  const [activeTab, setActiveTab] = useState("hard-constraints")

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
      <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
        <TabsTrigger value="hard-constraints">Hard Constraints</TabsTrigger>
        <TabsTrigger value="soft-preferences">Soft Preferences</TabsTrigger>
        <TabsTrigger value="staffing">Staffing Rules</TabsTrigger>
        <TabsTrigger value="tasks">Operational Tasks</TabsTrigger>
        <TabsTrigger value="priorities">Priorities</TabsTrigger>
      </TabsList>

      <TabsContent value="hard-constraints">
        <HardConstraintsPanel />
      </TabsContent>

      <TabsContent value="soft-preferences">
        <SoftPreferencesPanel />
      </TabsContent>

      <TabsContent value="staffing">
        <StaffingRulesPanel />
      </TabsContent>

      <TabsContent value="tasks">
        <OperationalTasksPanel />
      </TabsContent>

      <TabsContent value="priorities">
        <PrioritiesPanel />
      </TabsContent>
    </Tabs>
  )
}
