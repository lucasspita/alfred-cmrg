"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Users, 
  UserPlus, 
  MoreVertical,
  Shield,
  ShieldCheck,
  Clock,
  Ban,
  CheckCircle2,
  Search,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { sampleTelegramUsers } from "@/lib/telegram-sample-data"
import type { TelegramUser, TelegramPermission } from "@/lib/types/telegram"

const allPermissions: { value: TelegramPermission; label: string }[] = [
  { value: "view_schedule", label: "View Schedule" },
  { value: "view_tasks", label: "View Tasks" },
  { value: "create_tasks", label: "Create Tasks" },
  { value: "create_reminders", label: "Create Reminders" },
  { value: "create_events", label: "Create Events" },
  { value: "view_sales", label: "View Sales" },
  { value: "view_inventory", label: "View Inventory" },
  { value: "manage_staff", label: "Manage Staff" },
  { value: "admin", label: "Full Admin Access" },
]

export function AuthorizedUsersPanel() {
  const [users, setUsers] = useState(sampleTelegramUsers)
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<TelegramUser | null>(null)

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (user.lastName?.toLowerCase() || "").includes(searchQuery.toLowerCase())
  )

  const handleAuthorize = (userId: string) => {
    setUsers(prev => prev.map(user =>
      user.id === userId ? { ...user, isAuthorized: true } : user
    ))
  }

  const handleRevoke = (userId: string) => {
    setUsers(prev => prev.map(user =>
      user.id === userId ? { ...user, isAuthorized: false } : user
    ))
  }

  const handleRemove = (userId: string) => {
    setUsers(prev => prev.filter(user => user.id !== userId))
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "owner": return "bg-amber-100 text-amber-700"
      case "manager": return "bg-blue-100 text-blue-700"
      case "staff": return "bg-gray-100 text-gray-700"
      default: return "bg-gray-100 text-gray-700"
    }
  }

  const getTimeAgo = (date: Date) => {
    const diff = Date.now() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-base">Authorized Users</CardTitle>
              <CardDescription className="text-sm">
                Manage who can use your Telegram bot
              </CardDescription>
            </div>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <UserPlus className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Telegram User</DialogTitle>
                <DialogDescription>
                  Add a new user to authorize them to use the bot.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Telegram Username</Label>
                  <Input placeholder="@username" />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select defaultValue="staff">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="owner">Owner</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Permissions</Label>
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    {allPermissions.map(perm => (
                      <div key={perm.value} className="flex items-center gap-2">
                        <Checkbox id={perm.value} />
                        <label htmlFor={perm.value} className="text-sm">
                          {perm.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setIsAddDialogOpen(false)}>
                  Add User
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* User List */}
        <ScrollArea className="h-[320px]">
          <div className="space-y-2">
            {filteredUsers.map(user => (
              <div
                key={user.id}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  user.isAuthorized ? "bg-card border-border" : "bg-amber-50/50 border-amber-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className={user.isAuthorized ? "bg-primary text-primary-foreground" : "bg-amber-200 text-amber-700"}>
                      {user.firstName[0]}{user.lastName?.[0] || ""}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-foreground">
                        {user.firstName} {user.lastName}
                      </span>
                      <Badge variant="secondary" className={`text-xs ${getRoleBadgeColor(user.role)}`}>
                        {user.role}
                      </Badge>
                      {!user.isAuthorized && (
                        <Badge variant="outline" className="text-xs border-amber-300 text-amber-700">
                          Pending
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>@{user.username}</span>
                      <span>•</span>
                      <Clock className="h-3 w-3" />
                      <span>{getTimeAgo(user.lastActiveAt)}</span>
                    </div>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setEditingUser(user)}>
                      <Shield className="h-4 w-4 mr-2" />
                      Edit Permissions
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {user.isAuthorized ? (
                      <DropdownMenuItem 
                        onClick={() => handleRevoke(user.id)}
                        className="text-amber-600"
                      >
                        <Ban className="h-4 w-4 mr-2" />
                        Revoke Access
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem 
                        onClick={() => handleAuthorize(user.id)}
                        className="text-green-600"
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Authorize
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem 
                      onClick={() => handleRemove(user.id)}
                      className="text-destructive"
                    >
                      <Ban className="h-4 w-4 mr-2" />
                      Remove User
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Summary */}
        <div className="flex items-center justify-between pt-2 border-t border-border text-xs text-muted-foreground">
          <span>
            {users.filter(u => u.isAuthorized).length} authorized, {users.filter(u => !u.isAuthorized).length} pending
          </span>
          <span>
            {users.filter(u => u.permissions.includes("admin")).length} admins
          </span>
        </div>

        {/* Edit Permissions Dialog */}
        <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Permissions</DialogTitle>
              <DialogDescription>
                Modify permissions for {editingUser?.firstName} {editingUser?.lastName}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Role</Label>
                <Select defaultValue={editingUser?.role}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="owner">Owner</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="staff">Staff</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Permissions</Label>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  {allPermissions.map(perm => (
                    <div key={perm.value} className="flex items-center gap-2">
                      <Checkbox 
                        id={`edit-${perm.value}`}
                        defaultChecked={editingUser?.permissions.includes(perm.value)}
                      />
                      <label htmlFor={`edit-${perm.value}`} className="text-sm">
                        {perm.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingUser(null)}>
                Cancel
              </Button>
              <Button onClick={() => setEditingUser(null)}>
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
