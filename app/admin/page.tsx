"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Database, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Users,
  Trash2,
  Download,
  Copy,
  ArrowLeft
} from "lucide-react"
import Link from "next/link"

interface DbStatus {
  connected: boolean
  tableExists: boolean
  employeeCount: number
  message: string
}

const SCHEMA_SQL = `-- ============================================
-- COFFEE SHOP SAAS - DATABASE SCHEMA
-- Café Martínez Río Gallegos - Operational Skills Model
-- ============================================

-- Enable UUID extension if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- EMPLOYEES TABLE WITH SCHEDULING ENGINE FIELDS
-- ============================================

CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Basic Info
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  initials TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  photo_url TEXT,
  
  -- Emergency Contact
  emergency_contact_name TEXT,
  emergency_contact_relationship TEXT,
  emergency_contact_phone TEXT,
  
  -- Employment Info
  role TEXT NOT NULL CHECK (role IN ('head_barista', 'barista', 'cashier', 'shift_supervisor', 'store_manager', 'trainee')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'on_leave', 'inactive', 'training')),
  hire_date DATE NOT NULL,
  hourly_rate DECIMAL(10, 2) NOT NULL,
  employment_type TEXT NOT NULL DEFAULT 'full_time' CHECK (employment_type IN ('full_time', 'part_time', 'seasonal')),
  department TEXT DEFAULT 'operations',
  
  -- Skills Matrix (0-5 scale) - Café Martínez Operational Skills
  skill_cash_register INTEGER DEFAULT 0 CHECK (skill_cash_register >= 0 AND skill_cash_register <= 5),
  skill_coffee_station INTEGER DEFAULT 0 CHECK (skill_coffee_station >= 0 AND skill_coffee_station <= 5),
  skill_floor_service INTEGER DEFAULT 0 CHECK (skill_floor_service >= 0 AND skill_floor_service <= 5),
  skill_opening_procedures INTEGER DEFAULT 0 CHECK (skill_opening_procedures >= 0 AND skill_opening_procedures <= 5),
  skill_closing_procedures INTEGER DEFAULT 0 CHECK (skill_closing_procedures >= 0 AND skill_closing_procedures <= 5),
  skill_store_supervision INTEGER DEFAULT 0 CHECK (skill_store_supervision >= 0 AND skill_store_supervision <= 5),
  skill_inventory_management INTEGER DEFAULT 0 CHECK (skill_inventory_management >= 0 AND skill_inventory_management <= 5),
  skill_team_coordination INTEGER DEFAULT 0 CHECK (skill_team_coordination >= 0 AND skill_team_coordination <= 5),
  skill_customer_service INTEGER DEFAULT 0 CHECK (skill_customer_service >= 0 AND skill_customer_service <= 5),
  skill_upselling INTEGER DEFAULT 0 CHECK (skill_upselling >= 0 AND skill_upselling <= 5),
  skill_administrative_tasks INTEGER DEFAULT 0 CHECK (skill_administrative_tasks >= 0 AND skill_administrative_tasks <= 5),
  skill_vendor_management INTEGER DEFAULT 0 CHECK (skill_vendor_management >= 0 AND skill_vendor_management <= 5),
  
  -- Performance Metrics (0.0 - 1.0 scale)
  reliability_score DECIMAL(3, 2) DEFAULT 0.5 CHECK (reliability_score >= 0 AND reliability_score <= 1),
  fatigue_risk DECIMAL(3, 2) DEFAULT 0.3 CHECK (fatigue_risk >= 0 AND fatigue_risk <= 1),
  customer_experience_score DECIMAL(3, 2) DEFAULT 0.5 CHECK (customer_experience_score >= 0 AND customer_experience_score <= 1),
  leadership_score DECIMAL(3, 2) DEFAULT 0.5 CHECK (leadership_score >= 0 AND leadership_score <= 1),
  flexibility_score DECIMAL(3, 2) DEFAULT 0.5 CHECK (flexibility_score >= 0 AND flexibility_score <= 1),
  operational_criticality DECIMAL(3, 2) DEFAULT 0.5 CHECK (operational_criticality >= 0 AND operational_criticality <= 1),
  
  -- Operational Capabilities (boolean flags)
  can_open BOOLEAN DEFAULT false,
  can_close BOOLEAN DEFAULT false,
  can_manage_cash BOOLEAN DEFAULT false,
  can_make_coffee BOOLEAN DEFAULT true,
  can_work_floor BOOLEAN DEFAULT true,
  can_supervise BOOLEAN DEFAULT false,
  
  -- Scheduling Preferences
  preferred_shift TEXT CHECK (preferred_shift IS NULL OR preferred_shift IN ('opening', 'mid', 'closing', 'split')),
  fixed_day_off TEXT CHECK (fixed_day_off IS NULL OR fixed_day_off IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')),
  split_shift_allowed BOOLEAN DEFAULT false,
  max_split_shifts_per_week INTEGER DEFAULT 0 CHECK (max_split_shifts_per_week >= 0 AND max_split_shifts_per_week <= 7),
  
  -- Workload Configuration
  minimum_hours INTEGER DEFAULT 0 CHECK (minimum_hours >= 0 AND minimum_hours <= 168),
  ideal_hours INTEGER DEFAULT 32 CHECK (ideal_hours >= 0 AND ideal_hours <= 168),
  maximum_hours INTEGER DEFAULT 40 CHECK (maximum_hours >= 0 AND maximum_hours <= 168),
  
  -- Notes and Restrictions
  scheduling_notes TEXT,
  operational_restrictions TEXT,
  
  -- Complex data as JSONB
  weekly_preferences JSONB DEFAULT '{}',
  scheduling_restrictions JSONB DEFAULT '{}',
  performance_details JSONB DEFAULT '{}',
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_employees_role ON employees(role);
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_employees_can_open ON employees(can_open) WHERE can_open = true;
CREATE INDEX IF NOT EXISTS idx_employees_can_close ON employees(can_close) WHERE can_close = true;
CREATE INDEX IF NOT EXISTS idx_employees_can_supervise ON employees(can_supervise) WHERE can_supervise = true;

-- Enable realtime (run this separately if it fails)
-- ALTER PUBLICATION supabase_realtime ADD TABLE employees;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for employees
DROP TRIGGER IF EXISTS update_employees_updated_at ON employees;
CREATE TRIGGER update_employees_updated_at
  BEFORE UPDATE ON employees
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();`

export default function AdminPage() {
  const [status, setStatus] = useState<DbStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const fetchStatus = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/db-status')
      const data = await res.json()
      setStatus(data)
    } catch {
      setStatus({
        connected: false,
        tableExists: false,
        employeeCount: 0,
        message: 'Failed to fetch status'
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStatus()
  }, [])

  const handleSeed = async () => {
    setActionLoading('seed')
    setMessage(null)
    try {
      const res = await fetch('/api/admin/seed', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        setMessage({ type: 'success', text: data.message })
        fetchStatus()
      } else {
        setMessage({ type: 'error', text: data.message })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to seed database' })
    } finally {
      setActionLoading(null)
    }
  }

  const handleClear = async () => {
    if (!confirm('Are you sure you want to delete ALL employees? This cannot be undone.')) {
      return
    }
    setActionLoading('clear')
    setMessage(null)
    try {
      const res = await fetch('/api/admin/clear', { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        setMessage({ type: 'success', text: data.message })
        fetchStatus()
      } else {
        setMessage({ type: 'error', text: data.message })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to clear database' })
    } finally {
      setActionLoading(null)
    }
  }

  const copySchema = () => {
    navigator.clipboard.writeText(SCHEMA_SQL)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const downloadSchema = () => {
    const blob = new Blob([SCHEMA_SQL], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'schema.sql'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Database Admin</h1>
              <p className="text-muted-foreground">Manage your Supabase database</p>
            </div>
          </div>
          <Button onClick={fetchStatus} variant="outline" disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Status
          </Button>
        </div>

        {/* Status Message */}
        {message && (
          <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
            {message.type === 'error' ? <XCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
            <AlertTitle>{message.type === 'error' ? 'Error' : 'Success'}</AlertTitle>
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        {/* Status Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Connection</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-8 animate-pulse rounded bg-muted" />
              ) : (
                <div className="flex items-center gap-2">
                  {status?.connected ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                      <span className="text-lg font-semibold">Connected</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-red-500" />
                      <span className="text-lg font-semibold">Disconnected</span>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Table Status</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-8 animate-pulse rounded bg-muted" />
              ) : (
                <div className="flex items-center gap-2">
                  {status?.tableExists ? (
                    <Badge variant="default" className="bg-green-500">Exists</Badge>
                  ) : (
                    <Badge variant="destructive">Not Created</Badge>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Employees</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-8 animate-pulse rounded bg-muted" />
              ) : (
                <div className="text-2xl font-bold">{status?.employeeCount || 0}</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="actions" className="space-y-4">
          <TabsList>
            <TabsTrigger value="actions">Quick Actions</TabsTrigger>
            <TabsTrigger value="schema">Database Schema</TabsTrigger>
          </TabsList>

          <TabsContent value="actions" className="space-y-4">
            {/* Setup Instructions */}
            {!status?.tableExists && status?.connected && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Setup Required</AlertTitle>
                <AlertDescription>
                  The employees table does not exist. Go to the Schema tab and copy the SQL to run in your Supabase SQL Editor.
                </AlertDescription>
              </Alert>
            )}

            {/* Action Cards */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Seed Database
                  </CardTitle>
                  <CardDescription>
                    Populate the database with sample employee data including all scheduling engine fields.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    onClick={handleSeed} 
                    disabled={actionLoading === 'seed' || !status?.tableExists}
                    className="w-full"
                  >
                    {actionLoading === 'seed' ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Seeding...
                      </>
                    ) : (
                      'Seed Sample Employees'
                    )}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <Trash2 className="h-5 w-5" />
                    Clear Database
                  </CardTitle>
                  <CardDescription>
                    Delete all employee records from the database. This action cannot be undone.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    variant="destructive" 
                    onClick={handleClear}
                    disabled={actionLoading === 'clear' || !status?.tableExists || status?.employeeCount === 0}
                    className="w-full"
                  >
                    {actionLoading === 'clear' ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Clearing...
                      </>
                    ) : (
                      'Clear All Employees'
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Employee Management Link */}
            {status?.tableExists && status.employeeCount > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Employee Management</CardTitle>
                  <CardDescription>
                    View and edit employee scheduling fields, capabilities, and performance metrics.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/admin/employees">
                    <Button className="w-full">
                      Manage Employees
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="schema" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Database Schema SQL</CardTitle>
                    <CardDescription>
                      Copy this SQL and run it in your Supabase SQL Editor to create the employees table.
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={copySchema}>
                      <Copy className="mr-2 h-4 w-4" />
                      {copied ? 'Copied!' : 'Copy'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={downloadSchema}>
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <pre className="max-h-[500px] overflow-auto rounded-lg bg-muted p-4 text-xs">
                  <code>{SCHEMA_SQL}</code>
                </pre>
              </CardContent>
            </Card>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>How to Apply Schema</AlertTitle>
              <AlertDescription className="space-y-2">
                <ol className="list-inside list-decimal space-y-1 text-sm">
                  <li>Copy the SQL above or download the file</li>
                  <li>Go to your Supabase project dashboard</li>
                  <li>Navigate to SQL Editor</li>
                  <li>Paste the SQL and click &quot;Run&quot;</li>
                  <li>Return here and refresh the status</li>
                </ol>
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
