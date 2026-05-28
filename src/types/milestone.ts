export type ProgramPhase =
  | 'Concept'
  | 'Requirements'
  | 'EVT'
  | 'DVT'
  | 'PVT'
  | 'Field Pilot'
  | 'Launch Readiness'
  | 'Production Release'

export type Team =
  | 'Hardware Design'
  | 'Supply Chain'
  | 'Validation'
  | 'Firmware / Software'
  | 'System Integration'
  | 'Manufacturing'
  | 'Deployment / Field Operations'
  | 'Reliability'
  | 'Compliance'

export type MilestoneStatus = 'Not Started' | 'In Progress' | 'Complete' | 'Delayed' | 'Blocked'
export type MilestoneRiskLevel = 'Low' | 'Medium' | 'High' | 'Critical'

export interface Milestone {
  id: string
  programId: string
  milestoneName: string
  phase: ProgramPhase
  owner: string
  team: Team
  dueDate: string
  plannedDate: string
  actualDate: string | null
  status: MilestoneStatus
  percentComplete: number
  dependencyIds: string[]
  riskLevel: MilestoneRiskLevel
  launchImpact: string
  daysAheadBehind: number
  isCriticalPath: boolean
}
