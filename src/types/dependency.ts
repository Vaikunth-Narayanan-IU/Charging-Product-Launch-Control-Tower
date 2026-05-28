import type { Team } from './milestone'

export type DependencyStatus = 'Open' | 'In Progress' | 'Resolved' | 'Blocked' | 'Escalated'

export interface Dependency {
  id: string
  programId: string
  dependencyName: string
  owner: string
  team: Team
  dependentTeam: Team
  dueDate: string
  status: DependencyStatus
  impact: string
  launchImpact: string
  escalationRequired: boolean
  notes: string
}
