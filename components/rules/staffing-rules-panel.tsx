"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Users, Clock, Coffee, Save } from "lucide-react"
import { defaultStoreRules } from "@/lib/default-store-rules"
import type { StaffingRules, BreakRules, OvertimeRules } from "@/lib/types/scheduling-schema"

export function StaffingRulesPanel() {
  const [staffingRules, setStaffingRules] = useState<StaffingRules>(
    defaultStoreRules.staffingRules
  )
  const [breakRules, setBreakRules] = useState<BreakRules>(defaultStoreRules.breakRules)
  const [overtimeRules, setOvertimeRules] = useState<OvertimeRules>(
    defaultStoreRules.overtimeRules
  )
  const [hasChanges, setHasChanges] = useState(false)

  const updateStaffing = (key: keyof StaffingRules, value: number | boolean) => {
    setStaffingRules(prev => ({ ...prev, [key]: value }))
    setHasChanges(true)
  }

  const updateBreaks = (key: keyof BreakRules, value: number) => {
    setBreakRules(prev => ({ ...prev, [key]: value }))
    setHasChanges(true)
  }

  const updateOvertime = (key: keyof OvertimeRules, value: number | boolean) => {
    setOvertimeRules(prev => ({ ...prev, [key]: value }))
    setHasChanges(true)
  }

  const handleSave = () => {
    // In production, this would save to the database
    setHasChanges(false)
  }

  return (
    <div className="space-y-6">
      {/* Staffing Levels */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            Staffing Levels
          </CardTitle>
          <CardDescription>
            Configure minimum, target, and maximum staff for different demand levels
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Peak Hours */}
            <div>
              <h4 className="font-medium text-sm mb-3">Peak Hours (7-9am, 12-2pm)</h4>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>Minimum Staff</Label>
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    value={staffingRules.minimumStaffDuringPeak}
                    onChange={(e) =>
                      updateStaffing("minimumStaffDuringPeak", parseInt(e.target.value))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Target Staff</Label>
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    value={staffingRules.targetStaffDuringPeak}
                    onChange={(e) =>
                      updateStaffing("targetStaffDuringPeak", parseInt(e.target.value))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Maximum Staff</Label>
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    value={staffingRules.maximumStaffPerShift}
                    onChange={(e) =>
                      updateStaffing("maximumStaffPerShift", parseInt(e.target.value))
                    }
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Normal Hours */}
            <div>
              <h4 className="font-medium text-sm mb-3">Normal Hours</h4>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Minimum Staff</Label>
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    value={staffingRules.minimumStaffDuringNormal}
                    onChange={(e) =>
                      updateStaffing("minimumStaffDuringNormal", parseInt(e.target.value))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Target Staff</Label>
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    value={staffingRules.targetStaffDuringNormal}
                    onChange={(e) =>
                      updateStaffing("targetStaffDuringNormal", parseInt(e.target.value))
                    }
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Low Demand */}
            <div>
              <h4 className="font-medium text-sm mb-3">Low Demand Hours</h4>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>Minimum Staff</Label>
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    value={staffingRules.lowDemandMinimumStaff}
                    onChange={(e) =>
                      updateStaffing("lowDemandMinimumStaff", parseInt(e.target.value))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Target Staff</Label>
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    value={staffingRules.targetStaffDuringLow}
                    onChange={(e) =>
                      updateStaffing("targetStaffDuringLow", parseInt(e.target.value))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Duration (hours)</Label>
                  <Input
                    type="number"
                    min={1}
                    max={4}
                    value={staffingRules.lowDemandMaxDurationHours}
                    onChange={(e) =>
                      updateStaffing("lowDemandMaxDurationHours", parseInt(e.target.value))
                    }
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Role Requirements */}
            <div>
              <h4 className="font-medium text-sm mb-3">Role Requirements</h4>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium">Always require cashier</p>
                    <p className="text-sm text-muted-foreground">Every shift must have cashier coverage</p>
                  </div>
                  <Switch
                    checked={staffingRules.alwaysRequireCashier}
                    onCheckedChange={(checked) =>
                      updateStaffing("alwaysRequireCashier", checked)
                    }
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium">Always require barista</p>
                    <p className="text-sm text-muted-foreground">Every shift must have barista coverage</p>
                  </div>
                  <Switch
                    checked={staffingRules.alwaysRequireBarista}
                    onCheckedChange={(checked) =>
                      updateStaffing("alwaysRequireBarista", checked)
                    }
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium">Opening requires supervisor</p>
                    <p className="text-sm text-muted-foreground">Opening shift needs qualified supervisor</p>
                  </div>
                  <Switch
                    checked={staffingRules.openingRequiresSupervisor}
                    onCheckedChange={(checked) =>
                      updateStaffing("openingRequiresSupervisor", checked)
                    }
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium">Closing requires supervisor</p>
                    <p className="text-sm text-muted-foreground">Closing shift needs qualified supervisor</p>
                  </div>
                  <Switch
                    checked={staffingRules.closingRequiresSupervisor}
                    onCheckedChange={(checked) =>
                      updateStaffing("closingRequiresSupervisor", checked)
                    }
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Closing Minimum Staff</Label>
                <Input
                  type="number"
                  min={2}
                  max={10}
                  value={staffingRules.closingMinimumStaff}
                  onChange={(e) =>
                    updateStaffing("closingMinimumStaff", parseInt(e.target.value))
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Minimum employees required for closing shift
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Break Rules */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coffee className="h-5 w-5 text-amber-600" />
            Break Rules
          </CardTitle>
          <CardDescription>
            Configure break durations based on shift length
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>Min shift for break (hours)</Label>
              <Input
                type="number"
                min={2}
                max={8}
                value={breakRules.minShiftLengthForBreak}
                onChange={(e) =>
                  updateBreaks("minShiftLengthForBreak", parseInt(e.target.value))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Break under 6h (min)</Label>
              <Input
                type="number"
                min={10}
                max={60}
                value={breakRules.breakDurationUnder6Hours}
                onChange={(e) =>
                  updateBreaks("breakDurationUnder6Hours", parseInt(e.target.value))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Break over 6h (min)</Label>
              <Input
                type="number"
                min={15}
                max={60}
                value={breakRules.breakDurationOver6Hours}
                onChange={(e) =>
                  updateBreaks("breakDurationOver6Hours", parseInt(e.target.value))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Break over 8h (min)</Label>
              <Input
                type="number"
                min={30}
                max={90}
                value={breakRules.breakDurationOver8Hours}
                onChange={(e) =>
                  updateBreaks("breakDurationOver8Hours", parseInt(e.target.value))
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overtime Rules */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-red-600" />
            Overtime Rules
          </CardTitle>
          <CardDescription>
            Configure overtime thresholds and compensation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label>Weekly threshold (hours)</Label>
                <Input
                  type="number"
                  min={30}
                  max={50}
                  value={overtimeRules.weeklyOvertimeThreshold}
                  onChange={(e) =>
                    updateOvertime("weeklyOvertimeThreshold", parseInt(e.target.value))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Daily threshold (hours)</Label>
                <Input
                  type="number"
                  min={6}
                  max={12}
                  value={overtimeRules.dailyOvertimeThreshold}
                  onChange={(e) =>
                    updateOvertime("dailyOvertimeThreshold", parseInt(e.target.value))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Overtime multiplier</Label>
                <Input
                  type="number"
                  min={1}
                  max={3}
                  step={0.1}
                  value={overtimeRules.overtimeMultiplier}
                  onChange={(e) =>
                    updateOvertime("overtimeMultiplier", parseFloat(e.target.value))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Max overtime/week (hours)</Label>
                <Input
                  type="number"
                  min={0}
                  max={20}
                  value={overtimeRules.maxOvertimePerWeek}
                  onChange={(e) =>
                    updateOvertime("maxOvertimePerWeek", parseInt(e.target.value))
                  }
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-medium">Require manager approval for overtime</p>
                <p className="text-sm text-muted-foreground">
                  Overtime must be approved before scheduling
                </p>
              </div>
              <Switch
                checked={overtimeRules.requiresApproval}
                onCheckedChange={(checked) => updateOvertime("requiresApproval", checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      {hasChanges && (
        <div className="flex justify-end">
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </div>
      )}
    </div>
  )
}
