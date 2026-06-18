import {
  Employee,
  ShiftRequirement,
  ScheduleAssignment,
  ScheduleOptimizationWeights,
  ScheduleScore,
  DayOfWeek,
  SkillsMatrix,
  SkillLevel
} from "./types/employee"
import { peakHoursData, defaultOptimizationWeights } from "./sample-data"

// ============================================
// SCHEDULING ENGINE
// ============================================

export class SchedulingEngine {
  private employees: Employee[]
  private weights: ScheduleOptimizationWeights
  
  constructor(employees: Employee[], weights?: ScheduleOptimizationWeights) {
    this.employees = employees.filter(e => e.employment.status === "active")
    this.weights = weights || defaultOptimizationWeights
  }
  
  // ============================================
  // MAIN SCHEDULING METHODS
  // ============================================
  
  /**
   * Generate optimal schedule for given shift requirements
   */
  generateSchedule(requirements: ShiftRequirement[]): {
    assignments: ScheduleAssignment[]
    score: ScheduleScore
  } {
    const assignments: ScheduleAssignment[] = []
    const warnings: string[] = []
    const violations: string[] = []
    
    for (const req of requirements) {
      const shiftAssignments = this.assignShift(req, assignments)
      assignments.push(...shiftAssignments.assignments)
      warnings.push(...shiftAssignments.warnings)
      violations.push(...shiftAssignments.violations)
    }
    
    const score = this.calculateScheduleScore(assignments, requirements, warnings, violations)
    
    return { assignments, score }
  }
  
  /**
   * Assign employees to a single shift
   */
  private assignShift(
    requirement: ShiftRequirement,
    existingAssignments: ScheduleAssignment[]
  ): { assignments: ScheduleAssignment[], warnings: string[], violations: string[] } {
    const assignments: ScheduleAssignment[] = []
    const warnings: string[] = []
    const violations: string[] = []
    
    // Get eligible employees for this shift
    const eligibleEmployees = this.getEligibleEmployees(requirement, existingAssignments)
    
    // Score and rank employees
    const rankedEmployees = eligibleEmployees
      .map(emp => ({
        employee: emp,
        score: this.scoreEmployeeForShift(emp, requirement, existingAssignments)
      }))
      .sort((a, b) => b.score - a.score)
    
    // Check if we have enough staff
    if (rankedEmployees.length < requirement.min_staff) {
      violations.push(
        `Shift ${requirement.shift_type} on ${requirement.date}: Only ${rankedEmployees.length} eligible employees for minimum ${requirement.min_staff} required`
      )
    }
    
    // Assign top-ranked employees
    const staffToAssign = Math.min(requirement.ideal_staff, rankedEmployees.length)
    
    // First, ensure required roles are filled
    const rolesToFill = new Map(requirement.required_roles.map(r => [r.role, r.min_count]))
    const assignedEmployees = new Set<string>()
    
    // Pass 1: Fill required roles
    for (const { employee } of rankedEmployees) {
      if (assignedEmployees.size >= staffToAssign) break
      
      const empRole = employee.employment.role
      const roleNeeded = rolesToFill.get(empRole)
      
      if (roleNeeded && roleNeeded > 0) {
        assignments.push(this.createAssignment(employee, requirement))
        assignedEmployees.add(employee.id)
        rolesToFill.set(empRole, roleNeeded - 1)
      }
    }
    
    // Pass 2: Fill remaining spots with highest-scored employees
    for (const { employee } of rankedEmployees) {
      if (assignedEmployees.size >= staffToAssign) break
      
      if (!assignedEmployees.has(employee.id)) {
        assignments.push(this.createAssignment(employee, requirement))
        assignedEmployees.add(employee.id)
      }
    }
    
    // Check leadership requirement
    if (requirement.requires_leadership) {
      const hasLeader = assignments.some(a => {
        const emp = this.employees.find(e => e.id === a.employee_id)
        return emp && this.isLeadershipRole(emp)
      })
      
      if (!hasLeader) {
        warnings.push(
          `Shift ${requirement.shift_type} on ${requirement.date}: No leadership presence assigned`
        )
      }
    }
    
    // Check skill requirements
    for (const skillReq of requirement.required_skills) {
      const employeesWithSkill = assignments.filter(a => {
        const emp = this.employees.find(e => e.id === a.employee_id)
        return emp && emp.skills[skillReq.skill] >= skillReq.min_level
      })
      
      if (employeesWithSkill.length < skillReq.count) {
        warnings.push(
          `Shift ${requirement.shift_type} on ${requirement.date}: Insufficient ${skillReq.skill} coverage (need ${skillReq.count}, have ${employeesWithSkill.length})`
        )
      }
    }
    
    return { assignments, warnings, violations }
  }
  
  // ============================================
  // EMPLOYEE ELIGIBILITY
  // ============================================
  
  /**
   * Get employees eligible for a shift based on hard constraints
   */
  private getEligibleEmployees(
    requirement: ShiftRequirement,
    existingAssignments: ScheduleAssignment[]
  ): Employee[] {
    const dayOfWeek = this.getDayOfWeek(requirement.date)
    
    return this.employees.filter(emp => {
      // Check if employee is active
      if (emp.employment.status !== "active") return false
      
      // Check unavailable dates
      if (emp.restrictions.unavailable_dates.includes(requirement.date)) return false
      
      // Check recurring unavailability
      const recurringBlock = emp.restrictions.recurring_unavailability.find(
        r => r.day === dayOfWeek
      )
      if (recurringBlock && !recurringBlock.time_range) return false
      
      // Check if shift type is restricted
      if (emp.restrictions.cannot_work_shifts.includes(requirement.shift_type)) return false
      
      // Check day availability in preferences
      if (!emp.preferences.weekly[dayOfWeek].available) return false
      
      // Check if already assigned to overlapping shift
      const alreadyAssigned = existingAssignments.find(a => 
        a.employee_id === emp.id && 
        a.date === requirement.date &&
        this.shiftsOverlap(a, requirement)
      )
      if (alreadyAssigned) return false
      
      // Check weekly hours limit
      const hoursThisWeek = this.getHoursThisWeek(emp.id, existingAssignments, requirement.date)
      const shiftHours = this.calculateShiftHours(requirement.start_time, requirement.end_time)
      if (hoursThisWeek + shiftHours > emp.restrictions.max_hours_per_week) return false
      
      // Check consecutive days
      const consecutiveDays = this.getConsecutiveDays(emp.id, existingAssignments, requirement.date)
      if (consecutiveDays >= emp.preferences.max_consecutive_days) return false
      
      // Check hours since last shift
      const hoursSinceLastShift = this.getHoursSinceLastShift(emp.id, existingAssignments, requirement)
      if (hoursSinceLastShift < emp.preferences.min_hours_between_shifts) return false
      
      return true
    })
  }
  
  // ============================================
  // EMPLOYEE SCORING
  // ============================================
  
  /**
   * Score an employee for a specific shift (higher = better fit)
   */
  private scoreEmployeeForShift(
    employee: Employee,
    requirement: ShiftRequirement,
    existingAssignments: ScheduleAssignment[]
  ): number {
    let score = 0
    const dayOfWeek = this.getDayOfWeek(requirement.date)
    
    // 1. Preference alignment (max 20 points)
    const dayPref = employee.preferences.weekly[dayOfWeek]
    if (dayPref.preferred_shifts.includes(requirement.shift_type)) {
      score += 15
    }
    if (employee.preferences.preferred_shift_types.includes(requirement.shift_type)) {
      score += 5
    }
    
    // 2. Fatigue consideration (max 25 points) - lower fatigue = higher score
    const fatigueScore = employee.performance.fatigue.score
    score += Math.round((100 - fatigueScore) * 0.25)
    
    // 3. Customer experience score for peak hours (max 20 points)
    if (requirement.expected_demand === "peak" || requirement.expected_demand === "high") {
      score += Math.round(employee.performance.customer_experience.score * 0.20)
    } else {
      score += 10 // Baseline for non-peak
    }
    
    // 4. Leadership score for shifts requiring leadership (max 15 points)
    if (requirement.requires_leadership) {
      score += Math.round(employee.performance.leadership.score * 0.15)
    }
    
    // 5. Reliability score (max 10 points)
    score += Math.round(employee.performance.reliability.score * 0.10)
    
    // 6. Skill match bonus (max 10 points)
    let skillMatches = 0
    for (const skillReq of requirement.required_skills) {
      if (employee.skills[skillReq.skill] >= skillReq.min_level) {
        skillMatches++
      }
    }
    if (requirement.required_skills.length > 0) {
      score += Math.round((skillMatches / requirement.required_skills.length) * 10)
    }
    
    // 7. Fairness adjustment (reduce score if employee has many hours already)
    const currentHours = this.getHoursThisWeek(employee.id, existingAssignments, requirement.date)
    const idealHours = employee.preferences.preferred_weekly_hours.ideal
    if (currentHours > idealHours) {
      score -= (currentHours - idealHours) * 2
    }
    
    // 8. Coworker preference bonus
    const assignedToday = existingAssignments.filter(a => 
      a.date === requirement.date && 
      this.shiftsOverlap(a, requirement)
    )
    const preferredCoworkersOnShift = assignedToday.filter(a => 
      employee.preferences.preferred_coworkers.includes(a.employee_id)
    )
    score += preferredCoworkersOnShift.length * 3
    
    // Penalty for avoided coworkers
    const avoidedCoworkersOnShift = assignedToday.filter(a => 
      employee.preferences.avoid_coworkers.includes(a.employee_id)
    )
    score -= avoidedCoworkersOnShift.length * 10
    
    return Math.max(0, score)
  }
  
  // ============================================
  // SCHEDULE SCORING
  // ============================================
  
  /**
   * Calculate overall schedule quality score
   */
  private calculateScheduleScore(
    assignments: ScheduleAssignment[],
    requirements: ShiftRequirement[],
    warnings: string[],
    violations: string[]
  ): ScheduleScore {
    const breakdown = {
      peak_coverage: this.scorePeakCoverage(assignments, requirements),
      employee_wellbeing: this.scoreEmployeeWellbeing(assignments),
      customer_experience: this.scoreCustomerExperience(assignments, requirements),
      role_coverage: this.scoreRoleCoverage(assignments, requirements),
      leadership_presence: this.scoreLeadershipPresence(assignments, requirements),
      skill_coverage: this.scoreSkillCoverage(assignments, requirements),
      fairness: this.scoreFairness(assignments)
    }
    
    const total = Math.round(
      breakdown.peak_coverage * this.weights.peak_coverage +
      breakdown.employee_wellbeing * this.weights.employee_wellbeing +
      breakdown.customer_experience * this.weights.customer_experience +
      breakdown.role_coverage * this.weights.role_coverage +
      breakdown.leadership_presence * this.weights.leadership_presence +
      breakdown.skill_coverage * this.weights.skill_coverage +
      breakdown.fairness * this.weights.fairness
    )
    
    return { total, breakdown, warnings, violations }
  }
  
  private scorePeakCoverage(assignments: ScheduleAssignment[], requirements: ShiftRequirement[]): number {
    const peakRequirements = requirements.filter(r => 
      r.expected_demand === "peak" || r.expected_demand === "high"
    )
    
    if (peakRequirements.length === 0) return 100
    
    let coveredPeaks = 0
    for (const req of peakRequirements) {
      const shiftAssignments = assignments.filter(a => 
        a.date === req.date && a.shift_type === req.shift_type
      )
      if (shiftAssignments.length >= req.min_staff) {
        coveredPeaks++
      }
    }
    
    return Math.round((coveredPeaks / peakRequirements.length) * 100)
  }
  
  private scoreEmployeeWellbeing(assignments: ScheduleAssignment[]): number {
    if (assignments.length === 0) return 100
    
    let totalWellbeing = 0
    const employeeAssignments = new Map<string, ScheduleAssignment[]>()
    
    for (const assignment of assignments) {
      const existing = employeeAssignments.get(assignment.employee_id) || []
      employeeAssignments.set(assignment.employee_id, [...existing, assignment])
    }
    
    for (const [empId, empAssignments] of employeeAssignments) {
      const employee = this.employees.find(e => e.id === empId)
      if (!employee) continue
      
      // Check against preferences
      let prefScore = 100
      
      // Fatigue consideration
      const fatigueImpact = employee.performance.fatigue.score
      prefScore -= fatigueImpact * 0.3
      
      // Check if hours are in preferred range
      const totalHours = empAssignments.reduce((sum, a) => 
        sum + this.calculateShiftHours(a.start_time, a.end_time), 0
      )
      const { min, max, ideal } = employee.preferences.preferred_weekly_hours
      
      if (totalHours < min) {
        prefScore -= (min - totalHours) * 2
      } else if (totalHours > max) {
        prefScore -= (totalHours - max) * 5
      } else if (Math.abs(totalHours - ideal) <= 2) {
        prefScore += 10
      }
      
      totalWellbeing += Math.max(0, Math.min(100, prefScore))
    }
    
    return Math.round(totalWellbeing / employeeAssignments.size)
  }
  
  private scoreCustomerExperience(assignments: ScheduleAssignment[], requirements: ShiftRequirement[]): number {
    if (assignments.length === 0) return 0
    
    let totalCXScore = 0
    let peakCount = 0
    
    for (const req of requirements) {
      if (req.expected_demand === "peak" || req.expected_demand === "high") {
        const shiftAssignments = assignments.filter(a => 
          a.date === req.date && a.shift_type === req.shift_type
        )
        
        for (const assignment of shiftAssignments) {
          const employee = this.employees.find(e => e.id === assignment.employee_id)
          if (employee) {
            totalCXScore += employee.performance.customer_experience.score
            peakCount++
          }
        }
      }
    }
    
    return peakCount > 0 ? Math.round(totalCXScore / peakCount) : 100
  }
  
  private scoreRoleCoverage(assignments: ScheduleAssignment[], requirements: ShiftRequirement[]): number {
    let totalRoleScore = 0
    
    for (const req of requirements) {
      const shiftAssignments = assignments.filter(a => 
        a.date === req.date && a.shift_type === req.shift_type
      )
      
      let rolesCovered = 0
      for (const roleReq of req.required_roles) {
        const assigned = shiftAssignments.filter(a => a.role_assigned === roleReq.role)
        if (assigned.length >= roleReq.min_count) {
          rolesCovered++
        }
      }
      
      if (req.required_roles.length > 0) {
        totalRoleScore += (rolesCovered / req.required_roles.length) * 100
      } else {
        totalRoleScore += 100
      }
    }
    
    return requirements.length > 0 ? Math.round(totalRoleScore / requirements.length) : 100
  }
  
  private scoreLeadershipPresence(assignments: ScheduleAssignment[], requirements: ShiftRequirement[]): number {
    const leadershipRequirements = requirements.filter(r => r.requires_leadership)
    
    if (leadershipRequirements.length === 0) return 100
    
    let leadershipCovered = 0
    for (const req of leadershipRequirements) {
      const shiftAssignments = assignments.filter(a => 
        a.date === req.date && a.shift_type === req.shift_type
      )
      
      const hasLeader = shiftAssignments.some(a => {
        const emp = this.employees.find(e => e.id === a.employee_id)
        return emp && this.isLeadershipRole(emp)
      })
      
      if (hasLeader) leadershipCovered++
    }
    
    return Math.round((leadershipCovered / leadershipRequirements.length) * 100)
  }
  
  private scoreSkillCoverage(assignments: ScheduleAssignment[], requirements: ShiftRequirement[]): number {
    let totalSkillScore = 0
    let reqCount = 0
    
    for (const req of requirements) {
      if (req.required_skills.length === 0) continue
      
      const shiftAssignments = assignments.filter(a => 
        a.date === req.date && a.shift_type === req.shift_type
      )
      
      let skillsMet = 0
      for (const skillReq of req.required_skills) {
        const employeesWithSkill = shiftAssignments.filter(a => {
          const emp = this.employees.find(e => e.id === a.employee_id)
          return emp && emp.skills[skillReq.skill] >= skillReq.min_level
        })
        
        if (employeesWithSkill.length >= skillReq.count) {
          skillsMet++
        }
      }
      
      totalSkillScore += (skillsMet / req.required_skills.length) * 100
      reqCount++
    }
    
    return reqCount > 0 ? Math.round(totalSkillScore / reqCount) : 100
  }
  
  private scoreFairness(assignments: ScheduleAssignment[]): number {
    if (assignments.length === 0) return 100
    
    // Calculate hours per employee
    const employeeHours = new Map<string, number>()
    
    for (const assignment of assignments) {
      const hours = this.calculateShiftHours(assignment.start_time, assignment.end_time)
      const current = employeeHours.get(assignment.employee_id) || 0
      employeeHours.set(assignment.employee_id, current + hours)
    }
    
    // Calculate variance from ideal hours
    let totalVariance = 0
    let count = 0
    
    for (const [empId, hours] of employeeHours) {
      const employee = this.employees.find(e => e.id === empId)
      if (employee) {
        const ideal = employee.preferences.preferred_weekly_hours.ideal
        const variance = Math.abs(hours - ideal) / ideal
        totalVariance += variance
        count++
      }
    }
    
    const avgVariance = count > 0 ? totalVariance / count : 0
    return Math.max(0, Math.round((1 - avgVariance) * 100))
  }
  
  // ============================================
  // HELPER METHODS
  // ============================================
  
  private createAssignment(employee: Employee, requirement: ShiftRequirement): ScheduleAssignment {
    return {
      employee_id: employee.id,
      date: requirement.date,
      shift_type: requirement.shift_type,
      start_time: requirement.start_time,
      end_time: requirement.end_time,
      role_assigned: employee.employment.role,
      break_times: this.calculateBreaks(requirement.start_time, requirement.end_time)
    }
  }
  
  private calculateBreaks(startTime: string, endTime: string): { start: string, end: string }[] {
    const hours = this.calculateShiftHours(startTime, endTime)
    const breaks: { start: string, end: string }[] = []
    
    if (hours >= 6) {
      // Add a 30-minute break roughly in the middle
      const startHour = parseInt(startTime.split(':')[0])
      const midpoint = startHour + Math.floor(hours / 2)
      breaks.push({
        start: `${midpoint.toString().padStart(2, '0')}:00`,
        end: `${midpoint.toString().padStart(2, '0')}:30`
      })
    }
    
    return breaks
  }
  
  private getDayOfWeek(dateStr: string): DayOfWeek {
    const date = new Date(dateStr)
    const days: DayOfWeek[] = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    return days[date.getDay()]
  }
  
  private calculateShiftHours(startTime: string, endTime: string): number {
    const [startH, startM] = startTime.split(':').map(Number)
    const [endH, endM] = endTime.split(':').map(Number)
    
    const startMinutes = startH * 60 + startM
    const endMinutes = endH * 60 + endM
    
    return (endMinutes - startMinutes) / 60
  }
  
  private shiftsOverlap(a: ScheduleAssignment | ShiftRequirement, b: ShiftRequirement): boolean {
    const aStart = this.timeToMinutes(a.start_time)
    const aEnd = this.timeToMinutes(a.end_time)
    const bStart = this.timeToMinutes(b.start_time)
    const bEnd = this.timeToMinutes(b.end_time)
    
    return aStart < bEnd && bStart < aEnd
  }
  
  private timeToMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number)
    return h * 60 + m
  }
  
  private getHoursThisWeek(
    employeeId: string, 
    assignments: ScheduleAssignment[], 
    currentDate: string
  ): number {
    const current = new Date(currentDate)
    const weekStart = new Date(current)
    weekStart.setDate(current.getDate() - current.getDay())
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 6)
    
    return assignments
      .filter(a => {
        if (a.employee_id !== employeeId) return false
        const date = new Date(a.date)
        return date >= weekStart && date <= weekEnd
      })
      .reduce((sum, a) => sum + this.calculateShiftHours(a.start_time, a.end_time), 0)
  }
  
  private getConsecutiveDays(
    employeeId: string, 
    assignments: ScheduleAssignment[], 
    currentDate: string
  ): number {
    const dates = assignments
      .filter(a => a.employee_id === employeeId)
      .map(a => a.date)
      .sort()
    
    if (dates.length === 0) return 0
    
    let consecutive = 1
    const current = new Date(currentDate)
    
    for (let i = dates.length - 1; i >= 0; i--) {
      const prev = new Date(dates[i])
      const diff = Math.abs(current.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
      
      if (diff === consecutive) {
        consecutive++
      } else {
        break
      }
    }
    
    return consecutive
  }
  
  private getHoursSinceLastShift(
    employeeId: string,
    assignments: ScheduleAssignment[],
    requirement: ShiftRequirement
  ): number {
    const empAssignments = assignments
      .filter(a => a.employee_id === employeeId && a.date <= requirement.date)
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date)
        return b.end_time.localeCompare(a.end_time)
      })
    
    if (empAssignments.length === 0) return 999 // No previous shift
    
    const lastShift = empAssignments[0]
    
    // If same day, calculate from end of last shift to start of this one
    if (lastShift.date === requirement.date) {
      return (this.timeToMinutes(requirement.start_time) - this.timeToMinutes(lastShift.end_time)) / 60
    }
    
    // Different days
    const lastEnd = new Date(`${lastShift.date}T${lastShift.end_time}`)
    const nextStart = new Date(`${requirement.date}T${requirement.start_time}`)
    
    return (nextStart.getTime() - lastEnd.getTime()) / (1000 * 60 * 60)
  }
  
  private isLeadershipRole(employee: Employee): boolean {
    return ['head_barista', 'shift_supervisor', 'store_manager'].includes(employee.employment.role)
  }
  
  // ============================================
  // PUBLIC UTILITY METHODS
  // ============================================
  
  /**
   * Get scheduling suggestions for an employee
   */
  getEmployeeSuggestions(employeeId: string): {
    optimalShifts: string[]
    warnings: string[]
    fatigueAlert: boolean
  } {
    const employee = this.employees.find(e => e.id === employeeId)
    if (!employee) return { optimalShifts: [], warnings: [], fatigueAlert: false }
    
    const optimalShifts: string[] = []
    const warnings: string[] = []
    
    // Check fatigue
    const fatigueAlert = employee.performance.fatigue.score > 70
    if (fatigueAlert) {
      warnings.push("Employee fatigue is high - consider reducing hours this week")
    }
    
    // Find optimal shift types based on preferences and performance
    for (const shiftType of employee.preferences.preferred_shift_types) {
      optimalShifts.push(shiftType)
    }
    
    // Check expiring certifications
    for (const cert of employee.restrictions.certifications) {
      if (cert.expires) {
        const expiresDate = new Date(cert.expires)
        const now = new Date()
        const daysUntilExpiry = Math.ceil((expiresDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        
        if (daysUntilExpiry <= 30) {
          warnings.push(`${cert.name} certification expires in ${daysUntilExpiry} days`)
        }
      }
    }
    
    return { optimalShifts, warnings, fatigueAlert }
  }
  
  /**
   * Update optimization weights
   */
  setWeights(weights: ScheduleOptimizationWeights): void {
    this.weights = weights
  }
  
  /**
   * Get current weights
   */
  getWeights(): ScheduleOptimizationWeights {
    return { ...this.weights }
  }
}

// ============================================
// FACTORY FUNCTION
// ============================================

export function createSchedulingEngine(
  employees: Employee[], 
  weights?: ScheduleOptimizationWeights
): SchedulingEngine {
  return new SchedulingEngine(employees, weights)
}
