import type { Team } from './milestone'

export type RiskCategory =
  | 'Schedule'
  | 'Design'
  | 'Validation'
  | 'Supply Chain'
  | 'Firmware'
  | 'Manufacturing'
  | 'Field Deployment'

export type RiskStatus = 'Open' | 'Mitigating' | 'Watch' | 'Escalated' | 'Closed'

export interface Risk {
  riskId: string
  programId: string
  riskTitle: string
  category: RiskCategory
  probability: number
  impact: number
  detectionConfidence: number
  daysToMilestone: number
  dependencyComplexity: number
  riskScore: number
  escalationLevel: 'Low Risk' | 'Monitor Closely' | 'Needs Owner Update' | 'Critical Escalation'
  owner: string
  mitigationPlan: string
  status: RiskStatus
  owningTeam: Team
}
