import type { ChargingProgram, ScenarioInput, ScenarioResult } from '../types/program'
import { calculateProgramRiskPressure, recalculateProgram } from './readiness'
import { clamp } from './formatting'
import { calculateRiskScore, classifyRiskScore } from './riskScoring'

const addDays = (value: string, days: number) => {
  const date = new Date(value)
  date.setDate(date.getDate() + days)
  return date.toISOString()
}

export const applyScenario = (program: ChargingProgram, scenario: ScenarioInput): ScenarioResult => {
  const cloned = structuredClone(program) as ChargingProgram
  const severityFactor = 0.9 + scenario.severity * 0.18
  const scheduleSlip = Math.round(scenario.delayDays * severityFactor)

  const delayCriticalMilestone = (matcher: (name: string) => boolean) => {
    const target = cloned.milestones.find((milestone) => matcher(milestone.milestoneName))
    if (!target) {
      return 'Critical path milestone not found'
    }

    target.dueDate = addDays(target.dueDate, scheduleSlip)
    target.status = scheduleSlip > 8 ? 'Blocked' : 'Delayed'
    target.daysAheadBehind = Math.max(target.daysAheadBehind, scheduleSlip)
    target.percentComplete = Math.max(target.percentComplete - scenario.severity * 8, 20)
    return target.milestoneName
  }

  let newCriticalPathBlocker = 'Cross-functional launch gate pressure increased'
  let recommendedEscalation = 'Pull an owner-level review to lock mitigations and timing.'
  let weeklyUpdateAdjustment = 'Scenario pressure added to this week’s escalation queue.'

  switch (scenario.scenarioType) {
    case 'Supplier delay': {
      const dependency = cloned.dependencies.find((item) => item.team === 'Supply Chain') ?? cloned.dependencies[0]
      dependency.status = 'Escalated'
      dependency.escalationRequired = true
      dependency.notes = `Modeled supplier slip of ${scheduleSlip} days on tooling confirmation.`
      newCriticalPathBlocker = delayCriticalMilestone((name) => name.includes('Supplier') || name.includes('PVT'))
      recommendedEscalation = 'Escalate supplier recovery plan and confirm alternate tooling capacity this week.'
      weeklyUpdateAdjustment = `Supplier recovery slipped ${scheduleSlip} days; PVT readiness now requires executive attention.`
      break
    }
    case 'Validation failure': {
      const issue = cloned.validationIssues[0]
      issue.severity = scenario.severity >= 4 ? 'Critical' : 'High'
      issue.status = 'Fix In Progress'
      issue.targetRetestDate = addDays(issue.targetRetestDate, scheduleSlip)
      issue.triagePriorityScore = clamp(issue.triagePriorityScore + scenario.severity * 6, 0, 100)
      newCriticalPathBlocker = delayCriticalMilestone((name) => name.includes('Validation') || name.includes('DVT'))
      recommendedEscalation = 'Escalate validation containment and retest ownership before field-entry timing erodes.'
      weeklyUpdateAdjustment = `Validation escape increased retest pressure and delayed the next readiness gate by ${scheduleSlip} days.`
      break
    }
    case 'Firmware integration slip': {
      const issue = cloned.validationIssues.find((item) => item.team === 'Firmware / Software') ?? cloned.validationIssues[0]
      issue.status = 'Open'
      issue.severity = scenario.severity >= 4 ? 'Critical' : 'High'
      issue.targetRetestDate = addDays(issue.targetRetestDate, scheduleSlip)
      newCriticalPathBlocker = delayCriticalMilestone((name) => name.includes('Firmware') || name.includes('handshake'))
      recommendedEscalation = 'Escalate firmware and system integration staffing to protect field-pilot entry.'
      weeklyUpdateAdjustment = `Firmware handshake timing now threatens pilot start and should be highlighted in the weekly EPM memo.`
      break
    }
    case 'Extra design review': {
      newCriticalPathBlocker = delayCriticalMilestone((name) => name.includes('Design') || name.includes('Architecture'))
      recommendedEscalation = 'Use the added design review to force interface alignment and close open assumptions before exit.'
      weeklyUpdateAdjustment = `An added design review shifted the schedule but may reduce downstream rework if decisions are finalized now.`
      break
    }
    case 'Component shortage': {
      const dependency = cloned.dependencies.find((item) => item.dependentTeam === 'Manufacturing') ?? cloned.dependencies[0]
      dependency.status = 'Blocked'
      dependency.escalationRequired = true
      dependency.notes = `Synthetic component shortage modeled with ${scheduleSlip}-day recovery.`
      newCriticalPathBlocker = delayCriticalMilestone((name) => name.includes('Manufacturing') || name.includes('PVT'))
      recommendedEscalation = 'Escalate constrained-part recovery, alternate sourcing, and allocation prioritization immediately.'
      weeklyUpdateAdjustment = `Component availability now drives the launch date risk conversation for this program.`
      break
    }
    case 'Field pilot expansion': {
      newCriticalPathBlocker = delayCriticalMilestone((name) => name.includes('Field pilot') || name.includes('deployment'))
      recommendedEscalation = 'Escalate field-ops readiness and deployment sequencing before expanding pilot scope.'
      weeklyUpdateAdjustment = `Expanded pilot scope improved learning coverage but introduced schedule pressure and deployment complexity.`
      break
    }
    case 'Manufacturing fixture delay': {
      const dependency = cloned.dependencies.find((item) => item.team === 'Manufacturing') ?? cloned.dependencies[0]
      dependency.status = 'Blocked'
      dependency.escalationRequired = true
      newCriticalPathBlocker = delayCriticalMilestone((name) => name.includes('Manufacturing') || name.includes('Fixture'))
      recommendedEscalation = 'Escalate fixture build recovery and line-qualification sequencing before PVT timing compresses further.'
      weeklyUpdateAdjustment = `Manufacturing fixture timing is now the gating topic for the next build review.`
      break
    }
  }

  cloned.dependencies = cloned.dependencies.map((dependency, index) =>
    index === 0
      ? dependency
      : {
          ...dependency,
          dueDate: addDays(dependency.dueDate, Math.round(scheduleSlip * 0.18)),
        },
  )

  cloned.risks = cloned.risks.map((risk) => {
    const isAffected =
      risk.owningTeam === scenario.affectedTeam ||
      (scenario.scenarioType === 'Supplier delay' && risk.category === 'Supply Chain') ||
      (scenario.scenarioType === 'Validation failure' && risk.category === 'Validation') ||
      (scenario.scenarioType === 'Firmware integration slip' && risk.category === 'Firmware') ||
      (scenario.scenarioType === 'Component shortage' && risk.category === 'Supply Chain') ||
      (scenario.scenarioType === 'Manufacturing fixture delay' && risk.category === 'Manufacturing')

    if (!isAffected) {
      return risk
    }

    const probability = clamp(risk.probability + 1, 1, 5)
    const impact = clamp(risk.impact + (scenario.severity >= 4 ? 1 : 0), 1, 5)
    const daysToMilestone = Math.max(1, risk.daysToMilestone - scheduleSlip)
    const dependencyComplexity = clamp(risk.dependencyComplexity + 1, 1, 5)
    const riskScore = calculateRiskScore(probability, impact, daysToMilestone, dependencyComplexity)

    return {
      ...risk,
      probability,
      impact,
      daysToMilestone,
      dependencyComplexity,
      riskScore,
      escalationLevel: classifyRiskScore(riskScore),
      status: riskScore >= 80 ? 'Escalated' : 'Mitigating',
    }
  })

  cloned.weeklyProgressSummary = `${cloned.weeklyProgressSummary} Scenario modeled: ${scenario.scenarioType} introduced ${scheduleSlip} days of pressure on ${scenario.affectedTeam}.`
  cloned.executiveInsight = `${cloned.executiveInsight} Scenario impact centers on ${newCriticalPathBlocker.toLowerCase()}.`

  const updatedProgram = recalculateProgram(cloned)
  const readinessBefore = program.launchReadinessScore
  const readinessAfter = updatedProgram.launchReadinessScore
  const launchRiskBefore = calculateProgramRiskPressure(program)
  const launchRiskAfter = calculateProgramRiskPressure(updatedProgram)

  return {
    scenario,
    program: updatedProgram,
    readinessBefore,
    readinessAfter,
    launchRiskBefore,
    launchRiskAfter,
    daysBehindSchedule: scheduleSlip,
    newCriticalPathBlocker,
    recommendedEscalation,
    weeklyUpdateAdjustment,
    narrative: `If ${scenario.scenarioType.toLowerCase()} adds ${scenario.delayDays} days of nominal delay, ${program.programName} readiness moves from ${readinessBefore}% to ${readinessAfter}% and ${newCriticalPathBlocker.toLowerCase()} becomes the gating path.`,
  }
}
