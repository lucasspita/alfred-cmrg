"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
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
import { Settings2, Plus, Pencil, Trash2 } from "lucide-react"
import { defaultSoftPreferences } from "@/lib/default-store-rules"
import type { SoftPreference, SoftPreferenceType } from "@/lib/types/scheduling-schema"

const preferenceTypeLabels: Record<SoftPreferenceType, string> = {
  employee_preference: "Employee Preference",
  skill_match: "Skill Match",
  fatigue_balance: "Fatigue Balance",
  hour_fairness: "Hour Fairness",
  team_chemistry: "Team Chemistry",
  experience_mix: "Experience Mix",
}

const preferenceTypeColors: Record<SoftPreferenceType, string> = {
  employee_preference: "bg-blue-100 text-blue-800",
  skill_match: "bg-green-100 text-green-800",
  fatigue_balance: "bg-red-100 text-red-800",
  hour_fairness: "bg-purple-100 text-purple-800",
  team_chemistry: "bg-amber-100 text-amber-800",
  experience_mix: "bg-cyan-100 text-cyan-800",
}

export function SoftPreferencesPanel() {
  const [preferences, setPreferences] = useState<SoftPreference[]>(defaultSoftPreferences)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const togglePreference = (id: string) => {
    setPreferences(prev =>
      prev.map(p => (p.id === id ? { ...p, isActive: !p.isActive } : p))
    )
  }

  const updateWeight = (id: string, weight: number) => {
    setPreferences(prev =>
      prev.map(p => (p.id === id ? { ...p, weight } : p))
    )
  }

  const deletePreference = (id: string) => {
    setPreferences(prev => prev.filter(p => p.id !== id))
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-amber-600" />
              Soft Preferences
            </CardTitle>
            <CardDescription>
              Optimization goals that the scheduler will try to satisfy. Adjust weights to prioritize.
            </CardDescription>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Preference
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Soft Preference</DialogTitle>
                <DialogDescription>
                  Create a new optimization preference
                </DialogDescription>
              </DialogHeader>
              <PreferenceForm
                onSave={(preference) => {
                  setPreferences(prev => [...prev, preference])
                  setIsAddDialogOpen(false)
                }}
                onCancel={() => setIsAddDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {preferences.map((preference) => (
            <div
              key={preference.id}
              className={`rounded-lg border p-4 transition-opacity ${
                !preference.isActive ? "opacity-50" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{preference.name}</h4>
                    <Badge
                      variant="secondary"
                      className={preferenceTypeColors[preference.type]}
                    >
                      {preferenceTypeLabels[preference.type]}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {preference.description}
                  </p>
                  
                  {preference.isActive && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Weight</span>
                        <span className="font-medium">{preference.weight}%</span>
                      </div>
                      <Slider
                        value={[preference.weight]}
                        onValueChange={([value]) => updateWeight(preference.id, value)}
                        min={0}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 text-xs">
                    {Object.entries(preference.parameters).map(([key, value]) => (
                      <span key={key} className="rounded bg-muted px-2 py-1">
                        {key}: {String(value)}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={preference.isActive}
                    onCheckedChange={() => togglePreference(preference.id)}
                  />
                  <Button variant="ghost" size="icon">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => deletePreference(preference.id)}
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

function PreferenceForm({
  preference,
  onSave,
  onCancel,
}: {
  preference?: SoftPreference
  onSave: (preference: SoftPreference) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState<Partial<SoftPreference>>(
    preference || {
      id: `sp-${Date.now()}`,
      name: "",
      description: "",
      type: "employee_preference",
      weight: 50,
      parameters: {},
      isActive: true,
    }
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData as SoftPreference)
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
            placeholder="Preference name"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <Select
            value={formData.type}
            onValueChange={(value) =>
              setFormData({ ...formData, type: value as SoftPreferenceType })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(preferenceTypeLabels).map(([value, label]) => (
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
          placeholder="Describe this preference"
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Weight</Label>
          <span className="text-sm font-medium">{formData.weight}%</span>
        </div>
        <Slider
          value={[formData.weight || 50]}
          onValueChange={([value]) => setFormData({ ...formData, weight: value })}
          min={0}
          max={100}
          step={5}
        />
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
              // Invalid JSON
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
        <Button type="submit">Save Preference</Button>
      </div>
    </form>
  )
}
