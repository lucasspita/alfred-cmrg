"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ClipboardList, Plus, Pencil, Trash2, Clock, Calendar, Users } from "lucide-react"
import { defaultOperationalTasks } from "@/lib/default-store-rules"
import type { OperationalTask, TaskCategory, TaskFrequency, DayOfWeek } from "@/lib/types/scheduling-schema"

const categoryLabels: Record<TaskCategory, string> = {
  opening: "Opening",
  closing: "Closing",
  inventory: "Inventory",
  cleaning: "Cleaning",
  maintenance: "Maintenance",
  administrative: "Administrative",
  training: "Training",
}

const categoryColors: Record<TaskCategory, string> = {
  opening: "bg-amber-100 text-amber-800",
  closing: "bg-indigo-100 text-indigo-800",
  inventory: "bg-green-100 text-green-800",
  cleaning: "bg-blue-100 text-blue-800",
  maintenance: "bg-orange-100 text-orange-800",
  administrative: "bg-purple-100 text-purple-800",
  training: "bg-cyan-100 text-cyan-800",
}

const frequencyLabels: Record<TaskFrequency, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  one_time: "One-time",
  as_needed: "As needed",
}

export function OperationalTasksPanel() {
  const [tasks, setTasks] = useState<OperationalTask[]>(defaultOperationalTasks)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, isActive: !t.isActive } : t)))
  }

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  const groupedTasks = tasks.reduce((acc, task) => {
    if (!acc[task.frequency]) {
      acc[task.frequency] = []
    }
    acc[task.frequency].push(task)
    return acc
  }, {} as Record<TaskFrequency, OperationalTask[]>)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-blue-600" />
              Operational Tasks
            </CardTitle>
            <CardDescription>
              Recurring tasks that must be assigned during scheduling
            </CardDescription>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Operational Task</DialogTitle>
                <DialogDescription>
                  Create a new recurring operational task
                </DialogDescription>
              </DialogHeader>
              <TaskForm
                onSave={(task) => {
                  setTasks(prev => [...prev, task])
                  setIsAddDialogOpen(false)
                }}
                onCancel={() => setIsAddDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {(["daily", "weekly", "monthly"] as TaskFrequency[]).map((frequency) => {
            const frequencyTasks = groupedTasks[frequency]
            if (!frequencyTasks?.length) return null

            return (
              <div key={frequency}>
                <h3 className="mb-3 text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  {frequencyLabels[frequency]} Tasks
                </h3>
                <div className="space-y-3">
                  {frequencyTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`rounded-lg border p-4 transition-opacity ${
                        !task.isActive ? "opacity-50" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-medium">{task.name}</h4>
                            <Badge
                              variant="secondary"
                              className={categoryColors[task.category]}
                            >
                              {categoryLabels[task.category]}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {task.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{task.estimatedDuration} min</span>
                            </div>
                            {task.dayOfWeek && (
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                <span className="capitalize">{task.dayOfWeek}</span>
                              </div>
                            )}
                            {task.mustCompleteBy && (
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                <span>By {task.mustCompleteBy}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              <span>
                                {task.requiredRoles.map(r => r.replace(/_/g, ' ')).join(', ')}
                              </span>
                            </div>
                          </div>
                          {task.requiredSkills.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {task.requiredSkills.map((skill) => (
                                <Badge key={skill.skill} variant="outline" className="text-xs">
                                  {skill.skill} ({skill.minLevel}+)
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={task.isActive}
                            onCheckedChange={() => toggleTask(task.id)}
                          />
                          <Button variant="ghost" size="icon">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => deleteTask(task.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

function TaskForm({
  task,
  onSave,
  onCancel,
}: {
  task?: OperationalTask
  onSave: (task: OperationalTask) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState<Partial<OperationalTask>>(
    task || {
      id: `task-${Date.now()}`,
      storeId: "store-001",
      name: "",
      description: "",
      category: "cleaning",
      frequency: "daily",
      requiredRoles: [],
      requiredCertifications: [],
      requiredSkills: [],
      estimatedDuration: 30,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData as OperationalTask)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Task Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Task name"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select
            value={formData.category}
            onValueChange={(value) =>
              setFormData({ ...formData, category: value as TaskCategory })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(categoryLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Describe this task"
          rows={2}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="frequency">Frequency</Label>
          <Select
            value={formData.frequency}
            onValueChange={(value) =>
              setFormData({ ...formData, frequency: value as TaskFrequency })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(frequencyLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {formData.frequency === "weekly" && (
          <div className="space-y-2">
            <Label htmlFor="dayOfWeek">Day of Week</Label>
            <Select
              value={formData.dayOfWeek}
              onValueChange={(value) =>
                setFormData({ ...formData, dayOfWeek: value as DayOfWeek })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select day" />
              </SelectTrigger>
              <SelectContent>
                {["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].map((day) => (
                  <SelectItem key={day} value={day} className="capitalize">
                    {day}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="duration">Duration (minutes)</Label>
          <Input
            id="duration"
            type="number"
            min={5}
            value={formData.estimatedDuration}
            onChange={(e) =>
              setFormData({ ...formData, estimatedDuration: parseInt(e.target.value) })
            }
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="mustCompleteBy">Must Complete By (optional)</Label>
          <Input
            id="mustCompleteBy"
            type="time"
            value={formData.mustCompleteBy || ""}
            onChange={(e) =>
              setFormData({ ...formData, mustCompleteBy: e.target.value || undefined })
            }
          />
        </div>
        <div className="flex items-center gap-2 pt-6">
          <Switch
            id="active"
            checked={formData.isActive}
            onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
          />
          <Label htmlFor="active">Active</Label>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save Task</Button>
      </div>
    </form>
  )
}
