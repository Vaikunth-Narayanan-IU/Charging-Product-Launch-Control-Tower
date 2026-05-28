import type { DependencyStatus } from '../types/dependency'
import type { ProgramStatus } from '../types/program'
import type { MilestoneRiskLevel, MilestoneStatus, Team } from '../types/milestone'
import type { RiskCategory } from '../types/risk'
import type { IssueSeverity, ValidationIssueStatus } from '../types/validationIssue'

export const REFERENCE_DATE = new Date('2026-05-28T12:00:00')

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))

export const formatPercent = (value: number) => `${Math.round(value)}%`

export const formatCompactNumber = (value: number) =>
  new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value)

export const daysUntil = (value: string) => {
  const diff = new Date(value).getTime() - REFERENCE_DATE.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export const formatDaysLabel = (days: number) => {
  if (days === 0) {
    return 'Today'
  }

  if (days > 0) {
    return `${days} days to launch`
  }

  return `${Math.abs(days)} days past target`
}

export const teamTone: Record<Team, string> = {
  'Hardware Design': 'text-slate-100',
  'Supply Chain': 'text-amber-100',
  Validation: 'text-emerald-100',
  'Firmware / Software': 'text-cyan-100',
  'System Integration': 'text-rose-100',
  Manufacturing: 'text-orange-100',
  'Deployment / Field Operations': 'text-violet-100',
  Reliability: 'text-lime-100',
  Compliance: 'text-blue-100',
}

export const statusTone: Record<ProgramStatus | MilestoneStatus | DependencyStatus | ValidationIssueStatus, 'default' | 'success' | 'warning' | 'danger'> = {
  'On Track': 'success',
  Watch: 'warning',
  'At Risk': 'danger',
  Critical: 'danger',
  'Not Started': 'default',
  'In Progress': 'warning',
  Complete: 'success',
  Delayed: 'warning',
  Blocked: 'danger',
  Open: 'default',
  Resolved: 'success',
  Escalated: 'danger',
  'In Triage': 'warning',
  'Fix In Progress': 'warning',
  'Retest Scheduled': 'default',
  Closed: 'success',
}

export const severityTone: Record<IssueSeverity | MilestoneRiskLevel, 'default' | 'success' | 'warning' | 'danger'> = {
  Low: 'success',
  Medium: 'warning',
  High: 'danger',
  Critical: 'danger',
}

export const riskCategoryTone: Record<RiskCategory, string> = {
  Schedule: 'from-white/10 to-white/5',
  Design: 'from-slate-500/20 to-slate-300/10',
  Validation: 'from-emerald-500/20 to-emerald-300/10',
  'Supply Chain': 'from-amber-500/20 to-amber-300/10',
  Firmware: 'from-cyan-500/20 to-cyan-300/10',
  Manufacturing: 'from-orange-500/20 to-orange-300/10',
  'Field Deployment': 'from-rose-500/20 to-rose-300/10',
}
