import type { Dependency } from '../types/dependency'
import type { ChargingProgram, ProgramStatus, ReadinessTrendPoint } from '../types/program'
import type { Milestone, Team } from '../types/milestone'
import type { RiskCategory } from '../types/risk'
import type { ValidationIssue } from '../types/validationIssue'
import { clamp, REFERENCE_DATE } from './formatting'
import { calculateRiskExposure } from './riskScoring'

const phaseBaseline: Record<ChargingProgram['phase'], number> = {
  Concept: 36,
  Requirements: 46,
  EVT: 58,
  DVT: 69,
  PVT: 78,
  'Field Pilot': 85,
  'Launch Readiness': 91,
  'Production Release': 97,
}

const milestoneStatusWeight: Record<Milestone['status'], number> = {
  'Not Started': 0.45,
  'In Progress': 0.86,
  Complete: 1,
  Delayed: 0.58,
  Blocked: 0.28,
}

const issueSeverityPenalty: Record<ValidationIssue['severity'], number> = {
  Low: 0.8,
  Medium: 1.6,
  High: 3.2,
  Critical: 5,
}

const issueStatusWeight: Record<ValidationIssue['status'], number> = {
  Open: 1,
  'In Triage': 0.92,
  'Fix In Progress': 0.78,
  'Retest Scheduled': 0.45,
  Closed: 0,
}

const dependencyPenalty: Record<Dependency['status'], number> = {
  Open: 0.8,
  'In Progress': 0.6,
  Resolved: 0,
  Blocked: 2.5,
  Escalated: 3.4,
}

const relevantDimensions: Record<
  string,
  { teams: Team[]; riskCategories: RiskCategory[]; milestoneWeight?: number }
> = {
  design: {
    teams: ['Hardware Design', 'Reliability', 'Compliance'],
    riskCategories: ['Design', 'Schedule'],
  },
  validation: {
    teams: ['Validation', 'Reliability', 'Compliance'],
    riskCategories: ['Validation', 'Schedule'],
  },
  supplyChain: {
    teams: ['Supply Chain', 'Manufacturing'],
    riskCategories: ['Supply Chain', 'Manufacturing'],
  },
  firmware: {
    teams: ['Firmware / Software', 'System Integration'],
    riskCategories: ['Firmware', 'Schedule'],
  },
  manufacturing: {
    teams: ['Manufacturing', 'Supply Chain'],
    riskCategories: ['Manufacturing', 'Supply Chain', 'Schedule'],
  },
  fieldDeployment: {
    teams: ['Deployment / Field Operations', 'System Integration', 'Validation'],
    riskCategories: ['Field Deployment', 'Schedule'],
  },
}

const average = (values: number[]) => {
  if (values.length === 0) {
    return 0
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length
}

const milestoneHealth = (milestone: Milestone) => {
  const behindPenalty = milestone.daysAheadBehind > 0 ? milestone.daysAheadBehind * 0.55 : milestone.daysAheadBehind * 0.1
  const base = milestone.percentComplete * milestoneStatusWeight[milestone.status]
  const criticalPathBonus = milestone.isCriticalPath && milestone.status === 'Complete' ? 6 : 0
  return clamp(base - behindPenalty + criticalPathBonus, 0, 100)
}

const getRelevantMilestones = (program: ChargingProgram, teams: Team[]) =>
  program.milestones.filter((milestone) => teams.includes(milestone.team))

const getRelevantDependencies = (program: ChargingProgram, teams: Team[]) =>
  program.dependencies.filter(
    (dependency) => teams.includes(dependency.team) || teams.includes(dependency.dependentTeam),
  )

const getRelevantIssues = (program: ChargingProgram, teams: Team[]) =>
  program.validationIssues.filter((issue) => teams.includes(issue.team))

const getRelevantRisks = (program: ChargingProgram, categories: RiskCategory[]) =>
  program.risks.filter((risk) => categories.includes(risk.category) && risk.status !== 'Closed')

const calculateDimension = (
  program: ChargingProgram,
  dimension: keyof typeof relevantDimensions,
) => {
  const config = relevantDimensions[dimension]
  const milestones = getRelevantMilestones(program, config.teams)
  const dependencies = getRelevantDependencies(program, config.teams)
  const issues = getRelevantIssues(program, config.teams)
  const risks = getRelevantRisks(program, config.riskCategories)

  const milestoneScore = milestones.length > 0 ? average(milestones.map(milestoneHealth)) : phaseBaseline[program.phase]
  const issuesPenalty =
    issues.reduce(
      (sum, issue) => sum + issueSeverityPenalty[issue.severity] * issueStatusWeight[issue.status],
      0,
    ) * 0.9
  const depPenalty = dependencies.reduce((sum, dependency) => sum + dependencyPenalty[dependency.status], 0) * 0.85
  const riskPenalty = average(risks.map((risk) => risk.riskScore)) * 0.08

  const score = phaseBaseline[program.phase] * 0.34 + milestoneScore * 0.66 - issuesPenalty - depPenalty - riskPenalty
  return Math.round(clamp(score, 24, 98))
}

const sortByDate = <T extends { dueDate: string }>(values: T[]) =>
  [...values].sort((left, right) => new Date(left.dueDate).getTime() - new Date(right.dueDate).getTime())

const getOverallStatus = (score: number, criticalBlockers: number, topRisk: number): ProgramStatus => {
  if (score < 55 || criticalBlockers >= 4 || topRisk >= 88) {
    return 'Critical'
  }
  if (score < 70 || criticalBlockers >= 2 || topRisk >= 74) {
    return 'At Risk'
  }
  if (score < 85 || criticalBlockers >= 1 || topRisk >= 58) {
    return 'Watch'
  }
  return 'On Track'
}

export const generateReadinessTrend = (current: {
  overall: number
  design: number
  validation: number
  supplyChain: number
  firmware: number
  manufacturing: number
  fieldDeployment: number
}): ReadinessTrendPoint[] => {
  const labels = ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'Now']
  return labels.map((label, index) => {
    const offset = labels.length - index - 1
    const swing = offset * 2.4
    return {
      label,
      overall: clamp(Math.round(current.overall - swing + (index % 2 === 0 ? 1 : -1) * 1.5), 36, 99),
      design: clamp(Math.round(current.design - swing * 0.7), 30, 99),
      validation: clamp(Math.round(current.validation - swing * 1.1), 28, 99),
      supplyChain: clamp(Math.round(current.supplyChain - swing * 0.8), 28, 99),
      firmware: clamp(Math.round(current.firmware - swing * 0.9), 28, 99),
      manufacturing: clamp(Math.round(current.manufacturing - swing * 0.75), 28, 99),
      fieldDeployment: clamp(Math.round(current.fieldDeployment - swing * 0.65), 28, 99),
    }
  })
}

export const recalculateProgram = (program: ChargingProgram) => {
  const designReadinessScore = calculateDimension(program, 'design')
  const validationReadinessScore = calculateDimension(program, 'validation')
  const supplyChainReadinessScore = calculateDimension(program, 'supplyChain')
  const firmwareIntegrationScore = calculateDimension(program, 'firmware')
  const manufacturingReadinessScore = calculateDimension(program, 'manufacturing')
  const fieldDeploymentReadinessScore = calculateDimension(program, 'fieldDeployment')

  const openRisks = program.risks.filter((risk) => risk.status !== 'Closed').length
  const highSeverityIssues = program.validationIssues.filter(
    (issue) => issue.status !== 'Closed' && (issue.severity === 'High' || issue.severity === 'Critical'),
  ).length
  const escalatedSupplyChainDependencies = program.dependencies.filter(
    (dependency) =>
      dependency.escalationRequired &&
      (dependency.status === 'Blocked' || dependency.status === 'Escalated') &&
      (dependency.team === 'Supply Chain' || dependency.dependentTeam === 'Supply Chain'),
  ).length
  const delayedCriticalPathMilestones = program.milestones.filter(
    (milestone) => milestone.isCriticalPath && (milestone.status === 'Delayed' || milestone.status === 'Blocked'),
  ).length
  const criticalBlockers =
    program.milestones.filter((milestone) => milestone.status === 'Blocked' && milestone.isCriticalPath).length +
    program.validationIssues.filter(
      (issue) => issue.status !== 'Closed' && issue.severity === 'Critical',
    ).length +
    program.dependencies.filter((dependency) => dependency.status === 'Escalated' || dependency.status === 'Blocked')
      .length

  const weighted =
    designReadinessScore * 0.2 +
    validationReadinessScore * 0.25 +
    supplyChainReadinessScore * 0.15 +
    firmwareIntegrationScore * 0.15 +
    manufacturingReadinessScore * 0.15 +
    fieldDeploymentReadinessScore * 0.1

  const launchReadinessScore = Math.round(
    clamp(
      weighted -
        criticalBlockers * 2.4 -
        delayedCriticalPathMilestones * 1.8 -
        highSeverityIssues * 1.2 -
        escalatedSupplyChainDependencies * 1.5,
      18,
      98,
    ),
  )

  const upcomingMilestones = sortByDate(
    program.milestones.filter(
      (milestone) =>
        milestone.status !== 'Complete' && new Date(milestone.dueDate).getTime() >= REFERENCE_DATE.getTime(),
    ),
  )
  const delayedMilestones = sortByDate(
    program.milestones.filter((milestone) => milestone.status === 'Delayed' || milestone.status === 'Blocked'),
  )
  const completedMilestones = sortByDate(program.milestones.filter((milestone) => milestone.status === 'Complete'))
  const topRiskScore = calculateRiskExposure(program.risks.filter((risk) => risk.status !== 'Closed').map((risk) => risk.riskScore))
  const topRisk = [...program.risks]
    .filter((risk) => risk.status !== 'Closed')
    .sort((left, right) => right.riskScore - left.riskScore)[0]

  const weakestDimension = [
    { label: 'Design', value: designReadinessScore },
    { label: 'Validation', value: validationReadinessScore },
    { label: 'Supply Chain', value: supplyChainReadinessScore },
    { label: 'Firmware / System Integration', value: firmwareIntegrationScore },
    { label: 'Manufacturing', value: manufacturingReadinessScore },
    { label: 'Field Deployment', value: fieldDeploymentReadinessScore },
  ].sort((left, right) => left.value - right.value)[0]

  return {
    ...program,
    overallStatus: getOverallStatus(launchReadinessScore, criticalBlockers, topRiskScore),
    launchReadinessScore,
    designReadinessScore,
    validationReadinessScore,
    supplyChainReadinessScore,
    firmwareIntegrationScore,
    manufacturingReadinessScore,
    fieldDeploymentReadinessScore,
    openRisks,
    criticalBlockers,
    upcomingMilestones: upcomingMilestones.slice(0, 5),
    delayedMilestones: delayedMilestones.slice(0, 5),
    completedMilestones: completedMilestones.slice(-5).reverse(),
    mainRisk: topRisk?.riskTitle ?? 'No open risks',
    recommendedWeeklyFocus: `Drive ${weakestDimension.label.toLowerCase()} readiness by closing blocked actions before the next cross-functional review.`,
    readinessTrend:
      program.readinessTrend.length > 0
        ? program.readinessTrend
        : generateReadinessTrend({
            overall: launchReadinessScore,
            design: designReadinessScore,
            validation: validationReadinessScore,
            supplyChain: supplyChainReadinessScore,
            firmware: firmwareIntegrationScore,
            manufacturing: manufacturingReadinessScore,
            fieldDeployment: fieldDeploymentReadinessScore,
          }),
  }
}

export const calculateProgramRiskPressure = (program: ChargingProgram) => {
  const topRiskScore = calculateRiskExposure(program.risks.filter((risk) => risk.status !== 'Closed').map((risk) => risk.riskScore))
  const delayedCriticalMilestones = program.milestones.filter(
    (milestone) => milestone.isCriticalPath && (milestone.status === 'Delayed' || milestone.status === 'Blocked'),
  ).length
  return clamp(Math.round(topRiskScore * 0.72 + delayedCriticalMilestones * 9 + program.criticalBlockers * 6), 0, 100)
}
