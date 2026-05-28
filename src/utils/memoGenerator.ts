import type { ChargingProgram, ScenarioResult } from '../types/program'
import { formatDate } from './formatting'

export interface LaunchPlanBucket {
  horizon: '30 days' | '60 days' | '90 days'
  focus: string
  actions: string[]
}

export const buildLaunchPlan = (program: ChargingProgram): LaunchPlanBucket[] => {
  const phaseFocus: Record<ChargingProgram['phase'], string> = {
    Concept: 'Lock requirements, design intent, and launch assumptions before major spend begins.',
    Requirements: 'Freeze interfaces, trace dependencies, and align owners before prototype commitments.',
    EVT: 'Convert prototype findings into contained design actions and validation retest plans.',
    DVT: 'Close validation escapes, stabilize integration, and prevent DVT exits from slipping.',
    PVT: 'Protect build readiness, supplier execution, and factory handoff timing.',
    'Field Pilot': 'Use field feedback to close launch blockers without destabilizing schedule.',
    'Launch Readiness': 'Harden launch criteria, executive decisions, and deployment cutover readiness.',
    'Production Release': 'Sustain release readiness and close residual launch debt.',
  }

  return [
    {
      horizon: '30 days',
      focus: phaseFocus[program.phase],
      actions: [
        'Close the highest-priority blockers tied to critical-path milestones.',
        'Confirm owners, dates, and escalation triggers for every red dependency.',
        'Lock validation retest plans and publish a single-source action tracker.',
        'Validate supplier readiness against current launch assumptions.',
      ],
    },
    {
      horizon: '60 days',
      focus: 'Converge system execution before cross-functional issues compound.',
      actions: [
        'Complete the next DVT or PVT exit criteria with explicit owner signoff.',
        'Close open system integration issues that block manufacturing or pilot entry.',
        'Confirm manufacturing line readiness and remaining tooling actions.',
        'Prepare field pilot readiness criteria and issue-response protocols.',
      ],
    },
    {
      horizon: '90 days',
      focus: 'Translate readiness into a defendable production release recommendation.',
      actions: [
        'Execute launch readiness review with evidence for every major gate.',
        'Confirm field deployment plans, rollback criteria, and site sequencing.',
        'Close open escalations or convert them into approved launch exceptions.',
        'Prepare the production release recommendation for executive review.',
      ],
    },
  ]
}

export const generateWeeklyUpdateText = (program: ChargingProgram, scenario: ScenarioResult | null) => {
  const topRisks = [...program.risks]
    .filter((risk) => risk.status !== 'Closed')
    .sort((left, right) => right.riskScore - left.riskScore)
    .slice(0, 3)
  const upcomingMilestones = program.upcomingMilestones.slice(0, 3)
  const asks = program.dependencies
    .filter((dependency) => dependency.status === 'Blocked' || dependency.status === 'Escalated')
    .slice(0, 3)
  const launchPlan = buildLaunchPlan(program)

  const sections = [
    `Program: ${program.programName}`,
    `Overall status: ${program.overallStatus}`,
    `Launch readiness score: ${program.launchReadinessScore}%`,
    '',
    'Key progress this week:',
    ...program.weeklyProgressItems.slice(0, 3).map((item) => `- ${item.title}: ${item.detail}`),
    '',
    'Top risks:',
    ...topRisks.map((risk) => `- ${risk.riskTitle} (${risk.category}, score ${risk.riskScore})`),
    '',
    'Escalations needed:',
    ...(asks.length > 0
      ? asks.map((dependency) => `- ${dependency.dependencyName}: ${dependency.launchImpact}`)
      : ['- No immediate escalations required this week.']),
    '',
    'Upcoming milestones:',
    ...upcomingMilestones.map((milestone) => `- ${milestone.milestoneName} by ${formatDate(milestone.dueDate)}`),
    '',
    'Cross-functional asks:',
    ...program.actionItems.slice(0, 4).map((item) => `- ${item.team}: ${item.title}`),
    '',
    'Recommended actions:',
    `- ${program.recommendedWeeklyFocus}`,
    `- ${program.nextExecutiveDecision}`,
  ]

  if (scenario) {
    sections.push('', 'Scenario update:', `- ${scenario.narrative}`, `- ${scenario.weeklyUpdateAdjustment}`)
  }

  sections.push(
    '',
    '30/60/90-day launch plan:',
    ...launchPlan.flatMap((bucket) => [`${bucket.horizon}: ${bucket.focus}`, ...bucket.actions.map((action) => `- ${action}`)]),
  )

  return sections.join('\n')
}
