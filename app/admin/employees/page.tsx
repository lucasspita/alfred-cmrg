"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  ArrowLeft, 
  MoreHorizontal, 
  Search, 
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Users
} from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import type { DbEmployee } from "@/lib/supabase/database.types"
import type { RealtimeChannel } from "@supabase/supabase-js"

const roleColors: Record<string, string> = {
  head_barista: "bg-purple-500",
  barista: "bg-blue-500",
  cashier: "bg-green-500",
  shift_supervisor: "bg-orange-500",
  store_manager: "bg-red-500",
  trainee: "bg-gray-500"
}

const statusColors: Record<string, string> = {
  active: "bg-green-500",
  on_leave: "bg-yellow-500",
  inactive: "bg-gray-500",
  training: "bg-blue-500"
}

function formatRole(role: string): string {
  return role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

export default function EmployeesAdminPage() {
  const [employees, setEmployees] = useState<DbEmployee[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [deleting, setDeleting] = useState<string | null>(null)

  const fetchEmployees = useCallback(async () => {
    setLoading(true)
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('last_name', { ascending: true })
      
      if (error) throw error
      setEmployees(data || [])
    } catch (error) {
      console.error('Failed to fetch employees:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchEmployees()

    // Set up real-time subscription
    const supabase = createClient()
    let channel: RealtimeChannel | null = null

    const setupSubscription = () => {
      channel = supabase
        .channel('employees-admin-changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'employees' },
          () => {
            fetchEmployees()
          }
        )
        .subscribe()
    }

    setupSubscription()

    return () => {
      if (channel) {
        supabase.removeChannel(channel)
      }
    }
  }, [fetchEmployees])

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this employee?')) return
    
    setDeleting(id)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      // Real-time will update the list
    } catch (error) {
      console.error('Failed to delete employee:', error)
      alert('Failed to delete employee')
    } finally {
      setDeleting(null)
    }
  }

  const filteredEmployees = employees.filter(emp => {
    const query = searchQuery.toLowerCase()
    return (
      emp.first_name.toLowerCase().includes(query) ||
      emp.last_name.toLowerCase().includes(query) ||
      emp.email.toLowerCase().includes(query) ||
      emp.role.toLowerCase().includes(query)
    )
  })

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Employee Management</h1>
              <p className="text-muted-foreground">Edit employee scheduling fields and capabilities</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={fetchEmployees} variant="outline" disabled={loading}>
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Link href="/admin/employees/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Employee
              </Button>
            </Link>
          </div>
        </div>

        {/* Search and Stats */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search employees..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            {filteredEmployees.length} employees
          </div>
        </div>

        {/* Employees Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Employees</CardTitle>
            <CardDescription>
              Click on an employee to edit their scheduling fields, capabilities, and performance metrics.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Users className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {searchQuery ? 'No employees match your search' : 'No employees found'}
                </p>
                {!searchQuery && (
                  <Link href="/admin" className="mt-4">
                    <Button variant="outline">Seed Sample Data</Button>
                  </Link>
                )}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Capabilities</TableHead>
                    <TableHead>Hours</TableHead>
                    <TableHead>Reliability</TableHead>
                    <TableHead className="w-[70px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmployees.map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {employee.first_name} {employee.last_name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {employee.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={roleColors[employee.role] || 'bg-gray-500'}>
                          {formatRole(employee.role)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`${statusColors[employee.status]} text-white`}>
                          {employee.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {employee.can_open && <Badge variant="secondary" className="text-xs">Open</Badge>}
                          {employee.can_close && <Badge variant="secondary" className="text-xs">Close</Badge>}
                          {employee.can_supervise && <Badge variant="secondary" className="text-xs">Supervise</Badge>}
                          {employee.can_manage_cash && <Badge variant="secondary" className="text-xs">Cash</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {employee.minimum_hours}-{employee.maximum_hours}h
                          <span className="text-muted-foreground ml-1">(ideal: {employee.ideal_hours})</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-16 rounded-full bg-muted overflow-hidden">
                            <div 
                              className="h-full bg-green-500" 
                              style={{ width: `${Number(employee.reliability_score) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm">{Math.round(Number(employee.reliability_score) * 100)}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" disabled={deleting === employee.id}>
                              {deleting === employee.id ? (
                                <RefreshCw className="h-4 w-4 animate-spin" />
                              ) : (
                                <MoreHorizontal className="h-4 w-4" />
                              )}
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <Link href={`/admin/employees/${employee.id}`}>
                              <DropdownMenuItem>
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                            </Link>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => handleDelete(employee.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
