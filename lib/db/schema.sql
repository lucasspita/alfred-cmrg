-- ============================================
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
  
  -- ============================================
  -- SCHEDULING ENGINE FIELDS
  -- ============================================
  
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
  EXECUTE FUNCTION update_updated_at_column();
