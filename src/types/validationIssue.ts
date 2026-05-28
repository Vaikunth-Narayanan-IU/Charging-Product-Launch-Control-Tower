import type { ProgramPhase, Team } from './milestone'

export type IssueSeverity = 'Low' | 'Medium' | 'High' | 'Critical'
export type ValidationIssueStatus = 'Open' | 'In Triage' | 'Fix In Progress' | 'Retest Scheduled' | 'Closed'

export interface ValidationIssue {
  issueId: string
  programId: string
  testPhase: ProgramPhase
  severity: IssueSeverity
  issueTitle: string
  description: string
  suspectedRootCause: string
  owner: string
  team: Team
  openedDate: string
  targetRetestDate: string
  status: ValidationIssueStatus
  launchImpact: string
  recurrenceRisk: 'Low' | 'Medium' | 'High'
  triagePriorityScore: number
  recommendedAction: string
}
