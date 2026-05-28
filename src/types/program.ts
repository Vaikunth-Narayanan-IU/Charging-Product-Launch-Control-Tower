import type { Dependency } from './dependency'
import type { Milestone, ProgramPhase, Team } from './milestone'
import type { Risk } from './risk'
import type { ValidationIssue } from './validationIssue'

export type ProgramStatus = 'On Track' | 'Watch' | 'At Risk' | 'Critical'

export interface ActionItem {
  id: string
  programId: string
  title: string
  owner: string
  team: Team
  dueDate: string
  status: 'Open' | 'In Progress' | 'Closed'
  priority: 'P0' | 'P1' | 'P2'
}

export interface WeeklyProgressItem {
  title: string
  detail: string
  owner: string
  team: Team
}

export interface ReadinessTrendPoint {
  label: string
  overall: number
  design: number
  validation: number
  supplyChain: number
  firmware: number
  manufacturing: number
  fieldDeployment: number
}

export interface ChargingProgram {
  programId: string
  programName: string
  productLine: string
  phase: ProgramPhase
  launchDate: string
  programManager: string
  hardwareLead: string
  validationLead: string
  supplyChainLead: string
  systemIntegrationLead: string
  overallStatus: ProgramStatus
  launchReadinessScore: number
  designReadinessScore: number
  validationReadinessScore: number
  supplyChainReadinessScore: number
  firmwareIntegrationScore: number
  manufacturingReadinessScore: number
  fieldDeploymentReadinessScore: number
  openRisks: number
  criticalBlockers: number
  upcomingMilestones: Milestone[]
  delayedMilestones: Milestone[]
  completedMilestones: Milestone[]
  weeklyProgressSummary: string
  nextExecutiveDecision: string
  milestones: Milestone[]
  dependencies: Dependency[]
  validationIssues: ValidationIssue[]
  risks: Risk[]
  actionItems: ActionItem[]
  weeklyProgressItems: WeeklyProgressItem[]
  readinessTrend: ReadinessTrendPoint[]
  executiveInsight: string
  recommendedWeeklyFocus: string
  mainRisk: string
}

export type ScenarioType =
  | 'Supplier delay'
  | 'Validation failure'
  | 'Firmware integration slip'
  | 'Extra design review'
  | 'Component shortage'
  | 'Field pilot expansion'
  | 'Manufacturing fixture delay'

export interface ScenarioInput {
  scenarioType: ScenarioType
  delayDays: number
  severity: number
  affectedTeam: Team
}

export interface ScenarioResult {
  scenario: ScenarioInput
  program: ChargingProgram
  readinessBefore: number
  readinessAfter: number
  launchRiskBefore: number
  launchRiskAfter: number
  daysBehindSchedule: number
  newCriticalPathBlocker: string
  recommendedEscalation: string
  weeklyUpdateAdjustment: string
  narrative: string
}
