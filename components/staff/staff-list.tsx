"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Phone, Mail } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { realEmployees } from "@/lib/real-employees-data"

// Map real employees to staff display format
const staffMembers = realEmployees
  .filter(e => e.employment.status === "active")
  .slice(0, 6)
  .map((emp, idx) => ({
    id: idx + 1,
    name: `${emp.personal.first_name} ${emp.personal.last_name}`,
    initials: emp.personal.initials,
    role: emp.employment.role === "head_barista" ? "Barista Principal" :
          emp.employment.role === "barista" ? "Barista" :
          emp.employment.role === "cashier" ? "Cajero/a" :
          emp.employment.role === "shift_supervisor" ? "Supervisor de Turno" :
          emp.employment.role === "store_manager" ? "Gerente" : emp.employment.role,
    status: idx < 4 ? "on-duty" : "off-duty",
    hoursThisWeek: emp.performance.fatigue.hours_last_7_days,
    phone: emp.personal.phone,
  }))

const statusStyles = {
  "on-duty": "bg-green-100 text-green-700",
  "off-duty": "bg-gray-100 text-gray-700",
  "time-off": "bg-amber-100 text-amber-700",
}

const statusLabels = {
  "on-duty": "On Duty",
  "off-duty": "Off Duty",
  "time-off": "Time Off",
}

export function StaffList() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-foreground">Staff Members</CardTitle>
          <Button size="sm" variant="outline">
            Add Staff
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {staffMembers.map((member) => (
          <div
            key={member.id}
            className="flex items-center gap-3 rounded-lg bg-secondary/50 p-3"
          >
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary/10 text-primary text-sm">
                {member.initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-foreground truncate">{member.name}</p>
                <Badge
                  variant="secondary"
                  className={`text-xs ${statusStyles[member.status as keyof typeof statusStyles]}`}
                >
                  {statusLabels[member.status as keyof typeof statusLabels]}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{member.role}</p>
              <p className="text-xs text-muted-foreground">{member.hoursThisWeek}h this week</p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Phone className="mr-2 h-4 w-4" />
                  Call
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Mail className="mr-2 h-4 w-4" />
                  Message
                </DropdownMenuItem>
                <DropdownMenuItem>Edit Schedule</DropdownMenuItem>
                <DropdownMenuItem>View Profile</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
