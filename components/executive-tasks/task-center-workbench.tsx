"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Sun, Inbox, CalendarRange, Grid2x2, Repeat } from "lucide-react"
import { TaskCenterStats } from "./task-center-stats"
import { TodayView } from "./today-view"
import { TaskInbox } from "./task-inbox"
import { WeeklyPlanner } from "./weekly-planner"
import { PriorityMatrix } from "./priority-matrix"
import { RecurringTasksPanel } from "./recurring-tasks-panel"
import { AlfredPriorityPanel } from "./alfred-priority-panel"
import { TaskFormDialog } from "./task-form-dialog"
import type { ExecutiveTask } from "@/lib/types/executive-task"

export function TaskCenterWorkbench() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<ExecutiveTask | null>(null)

  const openNew = () => {
    setEditing(null)
    setDialogOpen(true)
  }
  const openEdit = (task: ExecutiveTask) => {
    setEditing(task)
    setDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Centro de Tareas Ejecutivas</h1>
          <p className="text-sm text-muted-foreground">
            Comando central de tareas, recordatorios, prioridades y seguimientos de Café Martínez.
          </p>
        </div>
        <Button onClick={openNew} className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva tarea
        </Button>
      </div>

      <TaskCenterStats />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Tabs defaultValue="today" className="w-full">
            <TabsList className="flex h-auto flex-wrap justify-start gap-1">
              <TabsTrigger value="today" className="gap-1.5">
                <Sun className="h-4 w-4" /> Hoy
              </TabsTrigger>
              <TabsTrigger value="inbox" className="gap-1.5">
                <Inbox className="h-4 w-4" /> Bandeja
              </TabsTrigger>
              <TabsTrigger value="weekly" className="gap-1.5">
                <CalendarRange className="h-4 w-4" /> Semana
              </TabsTrigger>
              <TabsTrigger value="matrix" className="gap-1.5">
                <Grid2x2 className="h-4 w-4" /> Matriz
              </TabsTrigger>
              <TabsTrigger value="recurring" className="gap-1.5">
                <Repeat className="h-4 w-4" /> Recurrentes
              </TabsTrigger>
            </TabsList>

            <TabsContent value="today" className="mt-4">
              <TodayView onEdit={openEdit} />
            </TabsContent>
            <TabsContent value="inbox" className="mt-4">
              <TaskInbox onEdit={openEdit} />
            </TabsContent>
            <TabsContent value="weekly" className="mt-4">
              <WeeklyPlanner onEdit={openEdit} />
            </TabsContent>
            <TabsContent value="matrix" className="mt-4">
              <PriorityMatrix onEdit={openEdit} />
            </TabsContent>
            <TabsContent value="recurring" className="mt-4">
              <RecurringTasksPanel />
            </TabsContent>
          </Tabs>
        </div>

        <div className="lg:col-span-1">
          <AlfredPriorityPanel />
        </div>
      </div>

      <TaskFormDialog open={dialogOpen} onOpenChange={setDialogOpen} editing={editing} />
    </div>
  )
}
