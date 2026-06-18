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
import { Shield, Plus, Pencil, Trash2, AlertCircle, CheckCircle2 } from "lucide-react"
import { defaultHardConstraints } from "@/lib/default-store-rules"
import type { HardConstraint, HardConstraintType } from "@/lib/types/scheduling-schema"

const constraintTypeLabels: Record<HardConstraintType, string> = {
  role_coverage: "Role Coverage",
  minimum_staff: "Minimum Staff",
  supervisor_required: "Supervisor Required",
  certification_required: "Certification Required",
  max_consecutive_days: "Max Consecutive Days",
  min_rest_between_shifts: "Min Rest Between Shifts",
  special_task_coverage: "Special Task Coverage",
}

const constraintTypeColors: Record<HardConstraintType, string> = {
  role_coverage: "bg-blue-100 text-blue-800",
  minimum_staff: "bg-green-100 text-green-800",
  supervisor_required: "bg-purple-100 text-purple-800",
  certification_required: "bg-amber-100 text-amber-800",
  max_consecutive_days: "bg-orange-100 text-orange-800",
  min_rest_between_shifts: "bg-red-100 text-red-800",
  special_task_coverage: "bg-cyan-100 text-cyan-800",
}

export function HardConstraintsPanel() {
  const [constraints, setConstraints] = useState<HardConstraint[]>(defaultHardConstraints)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingConstraint, setEditingConstraint] = useState<HardConstraint | null>(null)

  const toggleConstraint = (id: string) => {
    setConstraints(prev =>
      prev.map(c => (c.id === id ? { ...c, isActive: !c.isActive } : c))
    )
  }

  const deleteConstraint = (id: string) => {
    setConstraints(prev => prev.filter(c => c.id !== id))
  }

  const activeCount = constraints.filter(c => c.isActive).length

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-red-600" />
              Hard Constraints
            </CardTitle>
            <CardDescription>
              Rules that must be satisfied. Violations will prevent schedule generation.
            </CardDescription>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Constraint
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Hard Constraint</DialogTitle>
                <DialogDescription>
                  Create a new mandatory scheduling rule
                </DialogDescription>
              </DialogHeader>
              <ConstraintForm
                onSave={(constraint) => {
                  setConstraints(prev => [...prev, constraint])
                  setIsAddDialogOpen(false)
                }}
                onCancel={() => setIsAddDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <span>{activeCount} of {constraints.length} constraints active</span>
        </div>

        <div className="space-y-3">
          {constraints.map((constraint) => (
            <div
              key={constraint.id}
              className={`rounded-lg border p-4 transition-opacity ${
                !constraint.isActive ? "opacity-50" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{constraint.name}</h4>
                    <Badge 
                      variant="secondary" 
                      className={constraintTypeColors[constraint.type]}
                    >
                      {constraintTypeLabels[constraint.type]}
                    </Badge>
                    <Badge variant="outline">Priority {constraint.priority}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {constraint.description}
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {Object.entries(constraint.parameters).map(([key, value]) => (
                      <span
                        key={key}
                        className="rounded bg-muted px-2 py-1"
                      >
                        {key}: {String(value)}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={constraint.isActive}
                    onCheckedChange={() => toggleConstraint(constraint.id)}
                  />
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingConstraint(constraint)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Edit Constraint</DialogTitle>
                      </DialogHeader>
                      <ConstraintForm
                        constraint={editingConstraint || constraint}
                        onSave={(updated) => {
                          setConstraints(prev =>
                            prev.map(c => (c.id === updated.id ? updated : c))
                          )
                          setEditingConstraint(null)
                        }}
                        onCancel={() => setEditingConstraint(null)}
                      />
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => deleteConstraint(constraint.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function ConstraintForm({
  constraint,
  onSave,
  onCancel,
}: {
  constraint?: HardConstraint
  onSave: (constraint: HardConstraint) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState<Partial<HardConstraint>>(
    constraint || {
      id: `hc-${Date.now()}`,
      name: "",
      description: "",
      type: "role_coverage",
      parameters: {},
      isActive: true,
      priority: 1,
    }
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData as HardConstraint)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Constraint name"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <Select
            value={formData.type}
            onValueChange={(value) =>
              setFormData({ ...formData, type: value as HardConstraintType })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(constraintTypeLabels).map(([value, label]) => (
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
          placeholder="Describe this constraint"
          rows={2}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="priority">Priority (lower = higher priority)</Label>
          <Input
            id="priority"
            type="number"
            min={1}
            max={10}
            value={formData.priority}
            onChange={(e) =>
              setFormData({ ...formData, priority: parseInt(e.target.value) })
            }
          />
        </div>
        <div className="flex items-center gap-2 pt-6">
          <Switch
            id="active"
            checked={formData.isActive}
            onCheckedChange={(checked) =>
              setFormData({ ...formData, isActive: checked })
            }
          />
          <Label htmlFor="active">Active</Label>
        </div>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
        <div className="flex items-start gap-2">
          <AlertCircle className="h-5 w-5 text-amber-600" />
          <div className="text-sm text-amber-800">
            <p className="font-medium">Parameter Configuration</p>
            <p className="text-amber-700">
              Parameters are configured based on constraint type. Edit the JSON
              below or use the type-specific fields when available.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="parameters">Parameters (JSON)</Label>
        <Textarea
          id="parameters"
          value={JSON.stringify(formData.parameters, null, 2)}
          onChange={(e) => {
            try {
              setFormData({ ...formData, parameters: JSON.parse(e.target.value) })
            } catch {
              // Invalid JSON, ignore
            }
          }}
          rows={4}
          className="font-mono text-sm"
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save Constraint</Button>
      </div>
    </form>
  )
}
