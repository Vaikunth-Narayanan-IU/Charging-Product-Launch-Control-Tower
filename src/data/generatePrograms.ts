import { ownerForTeam, programManagers } from './mockOwners'
import type { Dependency } from '../types/dependency'
import type { Milestone, MilestoneRiskLevel, ProgramPhase, Team } from '../types/milestone'
import type { ChargingProgram, WeeklyProgressItem, ActionItem } from '../types/program'
import type { Risk, RiskCategory, RiskStatus } from '../types/risk'
import type { ValidationIssue } from '../types/validationIssue'
import { recalculateProgram } from '../utils/readiness'
import { calculateRiskScore, classifyRiskScore } from '../utils/riskScoring'
import { REFERENCE_DATE } from '../utils/formatting'

const phaseOrder: ProgramPhase[] = [
  'Concept',
  'Requirements',
  'EVT',
  'DVT',
  'PVT',
  'Field Pilot',
  'Launch Readiness',
  'Production Release',
]

const addDays = (date: Date, days: number) => {
  const cloned = new Date(date)
  cloned.setDate(cloned.getDate() + days)
  return cloned.toISOString()
}

const daysBetween = (left: string, right: Date) =>
  Math.round((new Date(left).getTime() - right.getTime()) / (1000 * 60 * 60 * 24))

interface MilestoneTemplate {
  milestoneName: string
  phase: ProgramPhase
  ownerTeam: Team
  dueOffset: number
  launchImpact: string
  isCriticalPath: boolean
}

const milestoneTemplates: MilestoneTemplate[] = [
  {
    milestoneName: 'Requirements freeze',
    phase: 'Requirements',
    ownerTeam: 'Hardware Design',
    dueOffset: 220,
    launchImpact: 'Protects architecture stability and downstream design churn.',
    isCriticalPath: true,
  },
  {
    milestoneName: 'Design architecture review',
    phase: 'Requirements',
    ownerTeam: 'System Integration',
    dueOffset: 198,
    launchImpact: 'Locks interface decisions across charging subsystems.',
    isCriticalPath: true,
  },
  {
    milestoneName: 'Supplier design-for-manufacturing review',
    phase: 'EVT',
    ownerTeam: 'Supply Chain',
    dueOffset: 174,
    launchImpact: 'Prevents tooling surprises from surfacing late in the build sequence.',
    isCriticalPath: true,
  },
  {
    milestoneName: 'EVT build complete',
    phase: 'EVT',
    ownerTeam: 'Manufacturing',
    dueOffset: 156,
    launchImpact: 'Releases the prototype build needed for integrated hardware validation.',
    isCriticalPath: true,
  },
  {
    milestoneName: 'Thermal validation start',
    phase: 'EVT',
    ownerTeam: 'Validation',
    dueOffset: 146,
    launchImpact: 'Starts the data path for cooling, derating, and safety performance.',
    isCriticalPath: false,
  },
  {
    milestoneName: 'Connector durability test',
    phase: 'DVT',
    ownerTeam: 'Reliability',
    dueOffset: 118,
    launchImpact: 'Confirms connector robustness before field-use exposure.',
    isCriticalPath: false,
  },
  {
    milestoneName: 'Firmware handshake integration',
    phase: 'DVT',
    ownerTeam: 'Firmware / Software',
    dueOffset: 105,
    launchImpact: 'Enables system-level charger-to-vehicle interoperability.',
    isCriticalPath: true,
  },
  {
    milestoneName: 'DVT test complete',
    phase: 'DVT',
    ownerTeam: 'Validation',
    dueOffset: 86,
    launchImpact: 'Allows the program to exit development validation with evidence.',
    isCriticalPath: true,
  },
  {
    milestoneName: 'Compliance documentation signoff',
    phase: 'DVT',
    ownerTeam: 'Compliance',
    dueOffset: 74,
    launchImpact: 'Protects launch timing from documentation and certification slip.',
    isCriticalPath: false,
  },
  {
    milestoneName: 'PVT build readiness',
    phase: 'PVT',
    ownerTeam: 'Manufacturing',
    dueOffset: 58,
    launchImpact: 'Gates pilot-volume build readiness and line qualification.',
    isCriticalPath: true,
  },
  {
    milestoneName: 'Manufacturing line readiness',
    phase: 'PVT',
    ownerTeam: 'Manufacturing',
    dueOffset: 41,
    launchImpact: 'Confirms line readiness, fixtures, and operator training.',
    isCriticalPath: true,
  },
  {
    milestoneName: 'Field pilot deployment',
    phase: 'Field Pilot',
    ownerTeam: 'Deployment / Field Operations',
    dueOffset: 22,
    launchImpact: 'Creates the final hardware and deployment proof before launch.',
    isCriticalPath: true,
  },
  {
    milestoneName: 'Launch readiness review',
    phase: 'Launch Readiness',
    ownerTeam: 'System Integration',
    dueOffset: 9,
    launchImpact: 'Aligns leadership on residual risk, owners, and ship criteria.',
    isCriticalPath: true,
  },
  {
    milestoneName: 'Production release',
    phase: 'Production Release',
    ownerTeam: 'System Integration',
    dueOffset: 0,
    launchImpact: 'Represents the final production release recommendation.',
    isCriticalPath: true,
  },
]

interface DependencyTemplate {
  dependencyName: string
  team: Team
  dependentTeam: Team
  dueOffset: number
  impact: string
  launchImpact: string
  notes: string
}

const dependencyTemplates: DependencyTemplate[] = [
  {
    dependencyName: 'Final connector thermal test report',
    team: 'Validation',
    dependentTeam: 'Hardware Design',
    dueOffset: 126,
    impact: 'Thermal margin needed for connector release.',
    launchImpact: 'Delays signoff on cooling and contact-temperature decisions.',
    notes: 'Synthetic thermal report package pending consolidated data review.',
  },
  {
    dependencyName: 'Supplier tooling confirmation',
    team: 'Supply Chain',
    dependentTeam: 'Manufacturing',
    dueOffset: 68,
    impact: 'Tooling readiness determines build capacity.',
    launchImpact: 'Can shift PVT timing and line balance assumptions.',
    notes: 'Tooling confirmation depends on final released drawings.',
  },
  {
    dependencyName: 'Firmware handshake validation',
    team: 'Firmware / Software',
    dependentTeam: 'System Integration',
    dueOffset: 94,
    impact: 'Validates power-up and charger-session robustness.',
    launchImpact: 'Blocks integrated pilot testing when incomplete.',
    notes: 'Synthetic handshake package includes timeout and retry validation.',
  },
  {
    dependencyName: 'Cabinet cooling design approval',
    team: 'Hardware Design',
    dependentTeam: 'Validation',
    dueOffset: 112,
    impact: 'Cooling design approval unlocks derating confirmation.',
    launchImpact: 'Drives thermal validation coverage and acceptance criteria.',
    notes: 'Review includes fan curves, ducting, and serviceability updates.',
  },
  {
    dependencyName: 'Cable strain relief test results',
    team: 'Validation',
    dependentTeam: 'Reliability',
    dueOffset: 108,
    impact: 'Durability proof required for field-launch confidence.',
    launchImpact: 'Open questions can hold reliability exit.',
    notes: 'Synthetic durability report includes cycle and abuse profiles.',
  },
  {
    dependencyName: 'Manufacturing fixture readiness',
    team: 'Manufacturing',
    dependentTeam: 'Manufacturing',
    dueOffset: 46,
    impact: 'Fixture timing gates repeatable builds.',
    launchImpact: 'Late fixtures compress factory debug and training.',
    notes: 'Fixture package includes metrology, torque validation, and operator work instructions.',
  },
  {
    dependencyName: 'Field pilot site selection',
    team: 'Deployment / Field Operations',
    dependentTeam: 'System Integration',
    dueOffset: 34,
    impact: 'Site selection sets installation path and telemetry coverage.',
    launchImpact: 'Directly affects field-pilot entry and learning cadence.',
    notes: 'Synthetic site shortlist covers utility access and service envelopes.',
  },
  {
    dependencyName: 'Compliance documentation signoff',
    team: 'Compliance',
    dependentTeam: 'Deployment / Field Operations',
    dueOffset: 29,
    impact: 'Documentation signoff enables release-package completion.',
    launchImpact: 'Slippage can block readiness review closure.',
    notes: 'Documentation packet includes installation, safety, and service changes.',
  },
  {
    dependencyName: 'Power electronics controller release',
    team: 'Firmware / Software',
    dependentTeam: 'Manufacturing',
    dueOffset: 52,
    impact: 'Controller release is needed for stable build content.',
    launchImpact: 'Late release destabilizes build plans and factory debug.',
    notes: 'Software drop is linked to board revision compatibility.',
  },
  {
    dependencyName: 'Reliability growth test summary',
    team: 'Reliability',
    dependentTeam: 'Hardware Design',
    dueOffset: 62,
    impact: 'Growth summary drives design action closure.',
    launchImpact: 'Open reliability actions can hold final launch recommendation.',
    notes: 'Summary aggregates accelerated-life and abuse test learnings.',
  },
]

interface IssueTemplate {
  issueTitle: string
  team: Team
  testPhase: ProgramPhase
  description: string
  suspectedRootCause: string
  launchImpact: string
  recommendedAction: string
}

const issueTemplates: IssueTemplate[] = [
  {
    issueTitle: 'Thermal derating observed during high-load test',
    team: 'Validation',
    testPhase: 'EVT',
    description: 'Synthetic high-load testing showed unexpected thermal derating during sustained operation.',
    suspectedRootCause: 'Cooling path airflow margin is lower than modeled at high ambient.',
    launchImpact: 'Can affect charging power promise and field confidence.',
    recommendedAction: 'Close airflow design actions and rerun thermal characterization with updated controls.',
  },
  {
    issueTitle: 'Connector latch cycle-life failure',
    team: 'Reliability',
    testPhase: 'DVT',
    description: 'Connector latch wear exceeded the target threshold during accelerated cycling.',
    suspectedRootCause: 'Latch geometry and spring preload stack-up may be amplifying edge wear.',
    launchImpact: 'Open durability concerns can block field-pilot confidence.',
    recommendedAction: 'Review latch geometry, preload tolerance, and supplier wear data before retest.',
  },
  {
    issueTitle: 'Cabinet cooling fan vibration outside tolerance',
    team: 'Hardware Design',
    testPhase: 'EVT',
    description: 'Cooling fan vibration exceeded the internal synthetic tolerance envelope.',
    suspectedRootCause: 'Bracket stiffness and fan balance stack-up are amplifying resonance.',
    launchImpact: 'Can force enclosure redesign work and shift validation schedules.',
    recommendedAction: 'Close bracket redesign and balance checks before the next thermal series.',
  },
  {
    issueTitle: 'Firmware timeout during charger-to-vehicle handshake',
    team: 'Firmware / Software',
    testPhase: 'DVT',
    description: 'Timeouts were observed during charger session negotiation under noisy restart conditions.',
    suspectedRootCause: 'Retry sequencing across controller states remains too aggressive.',
    launchImpact: 'Directly threatens field-pilot entry and system-integration confidence.',
    recommendedAction: 'Stabilize retry logic, align system state ownership, and rerun handshake regression.',
  },
  {
    issueTitle: 'Cable strain relief durability concern',
    team: 'Validation',
    testPhase: 'DVT',
    description: 'Strain relief deformation exceeded the modeled range during repeated side-load testing.',
    suspectedRootCause: 'Material hardness variance is amplifying localized fatigue.',
    launchImpact: 'May create a late hardware update if unresolved.',
    recommendedAction: 'Confirm material control plan and complete targeted durability retest.',
  },
  {
    issueTitle: 'Payment module integration issue',
    team: 'System Integration',
    testPhase: 'DVT',
    description: 'A synthetic payment-session integration failure appeared during restart edge cases.',
    suspectedRootCause: 'Device reset timing differs from the latest software contract assumptions.',
    launchImpact: 'Can block integrated pilot test entry and system signoff.',
    recommendedAction: 'Align firmware, payment module, and system integration retry ownership.',
  },
  {
    issueTitle: 'Environmental sealing test below target',
    team: 'Compliance',
    testPhase: 'DVT',
    description: 'Synthetic ingress exposure testing showed marginal sealing performance at one seam interface.',
    suspectedRootCause: 'Gasket compression and service-door flatness need tighter control.',
    launchImpact: 'Can hold certification timing if not contained quickly.',
    recommendedAction: 'Close sealing action items and rerun the affected ingress test set.',
  },
  {
    issueTitle: 'Manufacturing fixture tolerance issue',
    team: 'Manufacturing',
    testPhase: 'PVT',
    description: 'A fixture datum drifted outside the target tolerance band during repeat builds.',
    suspectedRootCause: 'Fixture wear and setup variation are affecting repeatability.',
    launchImpact: 'Can reduce build confidence and slow line qualification.',
    recommendedAction: 'Rework fixture datum controls and requalify the setup process.',
  },
  {
    issueTitle: 'Prototype alignment drift during automated docking',
    team: 'System Integration',
    testPhase: 'EVT',
    description: 'Synthetic automated docking tests showed alignment drift across repeated cycles.',
    suspectedRootCause: 'Vision and mechanical datum alignment are diverging under vibration.',
    launchImpact: 'Can hold prototype validation and safety review closure.',
    recommendedAction: 'Re-baseline alignment stack-up and rerun automated docking characterization.',
  },
]

interface RiskTemplate {
  riskTitle: string
  category: RiskCategory
  owningTeam: Team
  daysBeforeMilestone: number
  mitigationPlan: string
}

const riskTemplates: RiskTemplate[] = [
  {
    riskTitle: 'Critical-path validation exit could slip due to unresolved rework.',
    category: 'Validation',
    owningTeam: 'Validation',
    daysBeforeMilestone: 84,
    mitigationPlan: 'Daily issue triage, closed-loop rework tracking, and fixed retest ownership.',
  },
  {
    riskTitle: 'Supplier readiness may miss the next build release window.',
    category: 'Supply Chain',
    owningTeam: 'Supply Chain',
    daysBeforeMilestone: 58,
    mitigationPlan: 'Weekly supplier recovery reviews and alternate capacity checks.',
  },
  {
    riskTitle: 'Firmware integration instability could block field-pilot start.',
    category: 'Firmware',
    owningTeam: 'Firmware / Software',
    daysBeforeMilestone: 44,
    mitigationPlan: 'Dedicated handshake regression, aligned retry ownership, and gated software drops.',
  },
  {
    riskTitle: 'Manufacturing readiness may compress line qualification time.',
    category: 'Manufacturing',
    owningTeam: 'Manufacturing',
    daysBeforeMilestone: 34,
    mitigationPlan: 'Lock fixture timing, operator training plans, and build dry-run exits.',
  },
  {
    riskTitle: 'Field deployment sequencing may not absorb late design churn.',
    category: 'Field Deployment',
    owningTeam: 'Deployment / Field Operations',
    daysBeforeMilestone: 22,
    mitigationPlan: 'Keep site sequencing flexible and review fallback deployment paths weekly.',
  },
  {
    riskTitle: 'Cooling architecture residuals could trigger a late design loop.',
    category: 'Design',
    owningTeam: 'Hardware Design',
    daysBeforeMilestone: 100,
    mitigationPlan: 'Close thermal analysis deltas and align cooling design decisions before retest.',
  },
  {
    riskTitle: 'Cross-functional decision latency could erode schedule margin.',
    category: 'Schedule',
    owningTeam: 'System Integration',
    daysBeforeMilestone: 28,
    mitigationPlan: 'Use weekly decision logs with explicit owners and escalation triggers.',
  },
  {
    riskTitle: 'System integration complexity may outpace available debug bandwidth.',
    category: 'Firmware',
    owningTeam: 'System Integration',
    daysBeforeMilestone: 52,
    mitigationPlan: 'Prioritize debug queues and align hardware/software ownership on every escape.',
  },
]

interface ProgramSeed {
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
  executiveInsight: string
  weeklyProgressSummary: string
  nextExecutiveDecision: string
  weeklyProgressItems: WeeklyProgressItem[]
  milestoneOverrides: Record<string, Partial<Milestone>>
  dependencyOverrides: Record<string, Partial<Dependency>>
  issueOverrides: Record<string, Partial<ValidationIssue>>
  riskOverrides: Record<string, { probability?: number; impact?: number; status?: RiskStatus }>
  actionTitles: Array<{ title: string; team: Team; priority: ActionItem['priority']; dueOffset: number }>
}

const programSeeds: ProgramSeed[] = [
  {
    programId: 'program-v4-cabinet-refresh',
    programName: 'V4 Supercharger Cabinet Refresh',
    productLine: 'DC Fast Charging Hardware',
    phase: 'PVT',
    launchDate: '2026-08-18T00:00:00.000Z',
    programManager: programManagers[0],
    hardwareLead: ownerForTeam('Hardware Design', 0),
    validationLead: ownerForTeam('Validation', 0),
    supplyChainLead: ownerForTeam('Supply Chain', 0),
    systemIntegrationLead: ownerForTeam('System Integration', 0),
    executiveInsight:
      'Readiness is strongest where cabinet hardware and manufacturing actions are tightly coupled, but launch margin is exposed to supplier tooling and cooling signoff timing.',
    weeklyProgressSummary:
      'PVT work is progressing, but supplier tooling confirmation and residual cooling actions are the main items keeping the program in a watch posture.',
    nextExecutiveDecision:
      'Decide whether to hold the current PVT build window or authorize a contained supplier recovery spend to protect launch.',
    weeklyProgressItems: [
      {
        title: 'Cooling bracket redesign released',
        detail: 'Hardware and reliability teams closed the latest bracket revision and released it to the supplier.',
        owner: ownerForTeam('Hardware Design', 0),
        team: 'Hardware Design',
      },
      {
        title: 'PVT readiness checklist published',
        detail: 'Manufacturing and validation aligned on the open PVT gate list and owner names.',
        owner: ownerForTeam('Manufacturing', 0),
        team: 'Manufacturing',
      },
      {
        title: 'Field pilot site shortlist aligned',
        detail: 'Deployment teams aligned on a narrowed site list with service and utility considerations.',
        owner: ownerForTeam('Deployment / Field Operations', 0),
        team: 'Deployment / Field Operations',
      },
    ],
    milestoneOverrides: {
      'PVT build readiness': { status: 'In Progress', percentComplete: 78, daysAheadBehind: 3, riskLevel: 'High' },
      'Manufacturing line readiness': { status: 'Delayed', percentComplete: 72, daysAheadBehind: 7, riskLevel: 'High' },
      'Field pilot deployment': { status: 'Not Started', percentComplete: 18, daysAheadBehind: 0, riskLevel: 'Medium' },
    },
    dependencyOverrides: {
      'Supplier tooling confirmation': { status: 'Escalated', escalationRequired: true },
      'Cabinet cooling design approval': { status: 'In Progress' },
      'Manufacturing fixture readiness': { status: 'In Progress' },
    },
    issueOverrides: {
      'Cabinet cooling fan vibration outside tolerance': { severity: 'High', status: 'Fix In Progress', triagePriorityScore: 76 },
      'Manufacturing fixture tolerance issue': { severity: 'Medium', status: 'Open', triagePriorityScore: 64 },
      'Environmental sealing test below target': { severity: 'Medium', status: 'Retest Scheduled', triagePriorityScore: 58 },
    },
    riskOverrides: {
      'Supplier readiness may miss the next build release window.': { probability: 4, impact: 4, status: 'Escalated' },
      'Manufacturing readiness may compress line qualification time.': { probability: 4, impact: 4, status: 'Mitigating' },
      'Cooling architecture residuals could trigger a late design loop.': { probability: 3, impact: 4, status: 'Watch' },
    },
    actionTitles: [
      { title: 'Close supplier tooling recovery plan', team: 'Supply Chain', priority: 'P0', dueOffset: 8 },
      { title: 'Lock cooling redesign retest date', team: 'Validation', priority: 'P0', dueOffset: 10 },
      { title: 'Finish line qualification dry run', team: 'Manufacturing', priority: 'P1', dueOffset: 12 },
      { title: 'Confirm field pilot installation packages', team: 'Deployment / Field Operations', priority: 'P1', dueOffset: 15 },
      { title: 'Release updated cabinet firmware package', team: 'Firmware / Software', priority: 'P1', dueOffset: 13 },
      { title: 'Review launch exception thresholds', team: 'System Integration', priority: 'P2', dueOffset: 18 },
    ],
  },
  {
    programId: 'program-semi-system-integration',
    programName: 'Semi Charging System Integration',
    productLine: 'Megawatt Charging System',
    phase: 'DVT',
    launchDate: '2026-10-03T00:00:00.000Z',
    programManager: programManagers[1],
    hardwareLead: ownerForTeam('Hardware Design', 1),
    validationLead: ownerForTeam('Validation', 1),
    supplyChainLead: ownerForTeam('Supply Chain', 1),
    systemIntegrationLead: ownerForTeam('System Integration', 1),
    executiveInsight:
      'System integration and validation timing are the main determinants of launch confidence, with firmware handshake stability currently driving the escalation queue.',
    weeklyProgressSummary:
      'The program closed part of the DVT issue list, but unresolved handshake stability and cable durability findings are still threatening field-pilot timing.',
    nextExecutiveDecision:
      'Approve a focused integration recovery sprint and decide whether to re-sequence the field pilot entry gate.',
    weeklyProgressItems: [
      {
        title: 'Semi charge-session replay completed',
        detail: 'System integration completed a synthetic replay suite across the latest power-electronics drop.',
        owner: ownerForTeam('System Integration', 1),
        team: 'System Integration',
      },
      {
        title: 'Durability root-cause review held',
        detail: 'Reliability and hardware teams aligned on the connector latch redesign path.',
        owner: ownerForTeam('Reliability', 1),
        team: 'Reliability',
      },
      {
        title: 'DVT gate list tightened',
        detail: 'Validation reduced the open gate list but highlighted two issues that remain launch-significant.',
        owner: ownerForTeam('Validation', 1),
        team: 'Validation',
      },
    ],
    milestoneOverrides: {
      'Firmware handshake integration': { status: 'Blocked', percentComplete: 52, daysAheadBehind: 9, riskLevel: 'Critical' },
      'DVT test complete': { status: 'Delayed', percentComplete: 61, daysAheadBehind: 8, riskLevel: 'High' },
      'Compliance documentation signoff': { status: 'In Progress', percentComplete: 48, daysAheadBehind: 2, riskLevel: 'Medium' },
      'PVT build readiness': { status: 'Not Started', percentComplete: 10, daysAheadBehind: 0, riskLevel: 'Medium' },
    },
    dependencyOverrides: {
      'Firmware handshake validation': { status: 'Blocked', escalationRequired: true },
      'Cable strain relief test results': { status: 'Escalated', escalationRequired: true },
      'Power electronics controller release': { status: 'In Progress' },
      'Field pilot site selection': { status: 'Open' },
    },
    issueOverrides: {
      'Firmware timeout during charger-to-vehicle handshake': { severity: 'Critical', status: 'Open', triagePriorityScore: 92 },
      'Connector latch cycle-life failure': { severity: 'High', status: 'Fix In Progress', triagePriorityScore: 84 },
      'Cable strain relief durability concern': { severity: 'High', status: 'Open', triagePriorityScore: 79 },
      'Payment module integration issue': { severity: 'High', status: 'In Triage', triagePriorityScore: 73 },
    },
    riskOverrides: {
      'Firmware integration instability could block field-pilot start.': { probability: 5, impact: 5, status: 'Escalated' },
      'Critical-path validation exit could slip due to unresolved rework.': { probability: 4, impact: 5, status: 'Escalated' },
      'Cross-functional decision latency could erode schedule margin.': { probability: 4, impact: 4, status: 'Mitigating' },
    },
    actionTitles: [
      { title: 'Close firmware handshake timeout containment', team: 'Firmware / Software', priority: 'P0', dueOffset: 6 },
      { title: 'Confirm connector latch retest timing', team: 'Reliability', priority: 'P0', dueOffset: 9 },
      { title: 'Update field pilot gate criteria', team: 'System Integration', priority: 'P1', dueOffset: 11 },
      { title: 'Re-sequence DVT residual actions', team: 'Validation', priority: 'P1', dueOffset: 7 },
      { title: 'Align supplier support for cable change', team: 'Supply Chain', priority: 'P1', dueOffset: 12 },
      { title: 'Prepare exec recovery narrative', team: 'System Integration', priority: 'P2', dueOffset: 5 },
    ],
  },
  {
    programId: 'program-ac-wall-connector-update',
    programName: 'AC Wall Connector Hardware Update',
    productLine: 'Residential Charging Hardware',
    phase: 'Field Pilot',
    launchDate: '2026-07-22T00:00:00.000Z',
    programManager: programManagers[2],
    hardwareLead: ownerForTeam('Hardware Design', 2),
    validationLead: ownerForTeam('Validation', 2),
    supplyChainLead: ownerForTeam('Supply Chain', 2),
    systemIntegrationLead: ownerForTeam('System Integration', 2),
    executiveInsight:
      'This is the healthiest program in the portfolio: most readiness dimensions are stable, and the remaining work is focused on field-pilot containment and launch packaging.',
    weeklyProgressSummary:
      'Field pilot readiness is strong and the remaining work is concentrated on deployment coordination, certification packet closure, and final launch review preparation.',
    nextExecutiveDecision:
      'Confirm pilot go/no-go criteria and approve the launch readiness review package without expanding scope.',
    weeklyProgressItems: [
      {
        title: 'Field pilot package frozen',
        detail: 'The team froze the pilot hardware bill of materials and deployment kit contents.',
        owner: ownerForTeam('Deployment / Field Operations', 1),
        team: 'Deployment / Field Operations',
      },
      {
        title: 'Launch support plan aligned',
        detail: 'Manufacturing, support, and compliance aligned on the release support checklist.',
        owner: ownerForTeam('Manufacturing', 1),
        team: 'Manufacturing',
      },
      {
        title: 'Firmware release candidate tagged',
        detail: 'Firmware published the release-candidate build for pilot verification.',
        owner: ownerForTeam('Firmware / Software', 1),
        team: 'Firmware / Software',
      },
    ],
    milestoneOverrides: {
      'Manufacturing line readiness': { status: 'Complete', percentComplete: 100, daysAheadBehind: -3, riskLevel: 'Low' },
      'Field pilot deployment': { status: 'In Progress', percentComplete: 83, daysAheadBehind: 0, riskLevel: 'Medium' },
      'Launch readiness review': { status: 'Not Started', percentComplete: 25, daysAheadBehind: 0, riskLevel: 'Low' },
    },
    dependencyOverrides: {
      'Field pilot site selection': { status: 'Resolved', escalationRequired: false },
      'Compliance documentation signoff': { status: 'In Progress', escalationRequired: false },
      'Manufacturing fixture readiness': { status: 'Resolved', escalationRequired: false },
    },
    issueOverrides: {
      'Environmental sealing test below target': { severity: 'Low', status: 'Closed', triagePriorityScore: 29 },
      'Manufacturing fixture tolerance issue': { severity: 'Low', status: 'Closed', triagePriorityScore: 26 },
      'Payment module integration issue': { severity: 'Medium', status: 'Retest Scheduled', triagePriorityScore: 44 },
    },
    riskOverrides: {
      'Field deployment sequencing may not absorb late design churn.': { probability: 2, impact: 3, status: 'Watch' },
      'Manufacturing readiness may compress line qualification time.': { probability: 2, impact: 3, status: 'Watch' },
      'Cross-functional decision latency could erode schedule margin.': { probability: 2, impact: 3, status: 'Watch' },
    },
    actionTitles: [
      { title: 'Complete pilot launch checklist', team: 'Deployment / Field Operations', priority: 'P0', dueOffset: 5 },
      { title: 'Publish launch readiness packet', team: 'System Integration', priority: 'P1', dueOffset: 7 },
      { title: 'Close pilot software regression', team: 'Firmware / Software', priority: 'P1', dueOffset: 6 },
      { title: 'Confirm installation SOP revision', team: 'Compliance', priority: 'P1', dueOffset: 8 },
      { title: 'Validate service spare coverage', team: 'Supply Chain', priority: 'P2', dueOffset: 10 },
      { title: 'Align support staffing for pilot start', team: 'Manufacturing', priority: 'P2', dueOffset: 9 },
    ],
  },
  {
    programId: 'program-robot-charging-prototype',
    programName: 'Robot Charging Prototype Validation',
    productLine: 'Autonomous Charging Prototype',
    phase: 'EVT',
    launchDate: '2026-12-11T00:00:00.000Z',
    programManager: programManagers[3],
    hardwareLead: ownerForTeam('Hardware Design', 0),
    validationLead: ownerForTeam('Validation', 2),
    supplyChainLead: ownerForTeam('Supply Chain', 1),
    systemIntegrationLead: ownerForTeam('System Integration', 2),
    executiveInsight:
      'Prototype ambition is high, but readiness is constrained by automated docking stability, safety interlocks, and immature supplier plans for low-volume prototype hardware.',
    weeklyProgressSummary:
      'The prototype team advanced EVT hardware coverage, but system alignment drift and automated docking behavior remain significant risks that need tighter integration leadership.',
    nextExecutiveDecision:
      'Decide whether to narrow prototype scope for the next validation loop or keep full autonomous docking coverage with added recovery time.',
    weeklyProgressItems: [
      {
        title: 'Docking vision stack replayed',
        detail: 'System integration replayed synthetic docking runs with the latest alignment data set.',
        owner: ownerForTeam('System Integration', 2),
        team: 'System Integration',
      },
      {
        title: 'Safety review reopened',
        detail: 'Reliability and compliance reopened a safety review item after observing prototype drift under vibration.',
        owner: ownerForTeam('Compliance', 1),
        team: 'Compliance',
      },
      {
        title: 'Prototype cabling study updated',
        detail: 'Hardware design issued a new cabling stack-up proposal to reduce alignment variance.',
        owner: ownerForTeam('Hardware Design', 2),
        team: 'Hardware Design',
      },
    ],
    milestoneOverrides: {
      'Thermal validation start': { status: 'In Progress', percentComplete: 49, daysAheadBehind: 4, riskLevel: 'High' },
      'Connector durability test': { status: 'Delayed', percentComplete: 36, daysAheadBehind: 8, riskLevel: 'High' },
      'Firmware handshake integration': { status: 'Not Started', percentComplete: 12, daysAheadBehind: 0, riskLevel: 'Medium' },
      'EVT build complete': { status: 'In Progress', percentComplete: 68, daysAheadBehind: 3, riskLevel: 'High' },
    },
    dependencyOverrides: {
      'Field pilot site selection': { status: 'Open' },
      'Supplier tooling confirmation': { status: 'Open' },
      'Cabinet cooling design approval': { status: 'Blocked', escalationRequired: true },
      'Reliability growth test summary': { status: 'Open' },
    },
    issueOverrides: {
      'Prototype alignment drift during automated docking': { severity: 'Critical', status: 'Open', triagePriorityScore: 95 },
      'Thermal derating observed during high-load test': { severity: 'High', status: 'In Triage', triagePriorityScore: 81 },
      'Payment module integration issue': { severity: 'Medium', status: 'Open', triagePriorityScore: 57 },
      'Firmware timeout during charger-to-vehicle handshake': { severity: 'High', status: 'Open', triagePriorityScore: 77 },
    },
    riskOverrides: {
      'Cooling architecture residuals could trigger a late design loop.': { probability: 4, impact: 4, status: 'Mitigating' },
      'System integration complexity may outpace available debug bandwidth.': { probability: 5, impact: 4, status: 'Escalated' },
      'Critical-path validation exit could slip due to unresolved rework.': { probability: 4, impact: 5, status: 'Escalated' },
    },
    actionTitles: [
      { title: 'Contain automated docking drift', team: 'System Integration', priority: 'P0', dueOffset: 7 },
      { title: 'Close safety interlock review loop', team: 'Compliance', priority: 'P0', dueOffset: 9 },
      { title: 'Retest prototype thermal margin', team: 'Validation', priority: 'P1', dueOffset: 11 },
      { title: 'Lock prototype cabling redesign', team: 'Hardware Design', priority: 'P1', dueOffset: 10 },
      { title: 'Confirm low-volume prototype buys', team: 'Supply Chain', priority: 'P1', dueOffset: 12 },
      { title: 'Re-sequence EVT issue burn-down', team: 'System Integration', priority: 'P2', dueOffset: 8 },
    ],
  },
]

const inferRiskLevel = (status: Milestone['status'], phase: ProgramPhase): MilestoneRiskLevel => {
  if (status === 'Blocked') {
    return 'Critical'
  }
  if (status === 'Delayed') {
    return 'High'
  }
  if (status === 'In Progress' && (phase === 'DVT' || phase === 'PVT' || phase === 'Field Pilot')) {
    return 'High'
  }
  if (status === 'In Progress') {
    return 'Medium'
  }
  if (status === 'Not Started') {
    return 'Medium'
  }
  return 'Low'
}

const defaultMilestoneState = (seed: ProgramSeed, template: MilestoneTemplate, index: number) => {
  const currentPhaseIndex = phaseOrder.indexOf(seed.phase)
  const templateIndex = phaseOrder.indexOf(template.phase)
  const delta = templateIndex - currentPhaseIndex

  if (delta < 0) {
    return {
      status: 'Complete' as const,
      percentComplete: 100,
      actualDate: addDays(new Date(seed.launchDate), -template.dueOffset + ((index % 3) - 1) * 2),
      daysAheadBehind: index % 2 === 0 ? -2 : 1,
    }
  }

  if (delta === 0) {
    return {
      status: index % 3 === 0 ? 'In Progress' as const : 'Delayed' as const,
      percentComplete: 54 + (index % 4) * 8,
      actualDate: null,
      daysAheadBehind: index % 3 === 0 ? 2 : 5,
    }
  }

  if (delta === 1) {
    return {
      status: 'Not Started' as const,
      percentComplete: 12 + (index % 4) * 6,
      actualDate: null,
      daysAheadBehind: 0,
    }
  }

  return {
    status: 'Not Started' as const,
    percentComplete: index % 2 === 0 ? 0 : 8,
    actualDate: null,
    daysAheadBehind: 0,
  }
}

const createDependencies = (seed: ProgramSeed, seedIndex: number) =>
  dependencyTemplates.map((template, index) => {
    const dueDate = addDays(new Date(seed.launchDate), -template.dueOffset)
    const defaultStatus: Dependency['status'] =
      new Date(dueDate).getTime() < REFERENCE_DATE.getTime()
        ? index % 3 === 0
          ? 'Resolved'
          : 'In Progress'
        : index % 4 === 0
          ? 'Open'
          : 'In Progress'

    const dependency: Dependency = {
      id: `${seed.programId}-dependency-${index + 1}`,
      programId: seed.programId,
      dependencyName: template.dependencyName,
      owner: ownerForTeam(template.team, seedIndex + index),
      team: template.team,
      dependentTeam: template.dependentTeam,
      dueDate,
      status: defaultStatus,
      impact: template.impact,
      launchImpact: template.launchImpact,
      escalationRequired: false,
      notes: template.notes,
    }

    return {
      ...dependency,
      ...seed.dependencyOverrides[template.dependencyName],
      escalationRequired:
        seed.dependencyOverrides[template.dependencyName]?.escalationRequired ??
        dependency.escalationRequired,
    }
  })

const createMilestones = (seed: ProgramSeed, dependencies: Dependency[]) =>
  milestoneTemplates.map((template, index) => {
    const plannedDate = addDays(new Date(seed.launchDate), -template.dueOffset)
    const defaults = defaultMilestoneState(seed, template, index)
    const override = seed.milestoneOverrides[template.milestoneName]
    const status = override?.status ?? defaults.status

    const milestone: Milestone = {
      id: `${seed.programId}-milestone-${index + 1}`,
      programId: seed.programId,
      milestoneName: template.milestoneName,
      phase: template.phase,
      owner: ownerForTeam(template.ownerTeam, index),
      team: template.ownerTeam,
      dueDate: plannedDate,
      plannedDate,
      actualDate: override?.actualDate ?? defaults.actualDate,
      status,
      percentComplete: override?.percentComplete ?? defaults.percentComplete,
      dependencyIds:
        index % 3 === 0
          ? [dependencies[index % dependencies.length].id, dependencies[(index + 2) % dependencies.length].id]
          : [dependencies[index % dependencies.length].id],
      riskLevel: override?.riskLevel ?? inferRiskLevel(status, template.phase),
      launchImpact: template.launchImpact,
      daysAheadBehind: override?.daysAheadBehind ?? defaults.daysAheadBehind,
      isCriticalPath: template.isCriticalPath,
    }

    return {
      ...milestone,
      ...override,
      dependencyIds: milestone.dependencyIds,
    }
  })

const createIssues = (seed: ProgramSeed, seedIndex: number) =>
  issueTemplates.map((template, index) => {
    const openedDate = addDays(REFERENCE_DATE, -(index + 3) * 7)
    const defaults: Pick<ValidationIssue, 'severity' | 'status' | 'triagePriorityScore'> = {
      severity: index < 2 ? 'High' : index < 5 ? 'Medium' : 'Low',
      status: index % 4 === 0 ? 'Open' : index % 4 === 1 ? 'In Triage' : index % 4 === 2 ? 'Fix In Progress' : 'Closed',
      triagePriorityScore: 42 + index * 5,
    }

    const issue: ValidationIssue = {
      issueId: `${seed.programId}-issue-${index + 1}`,
      programId: seed.programId,
      testPhase: template.testPhase,
      severity: defaults.severity,
      issueTitle: template.issueTitle,
      description: template.description,
      suspectedRootCause: template.suspectedRootCause,
      owner: ownerForTeam(template.team, seedIndex + index),
      team: template.team,
      openedDate,
      targetRetestDate: addDays(new Date(openedDate), 21 + index * 2),
      status: defaults.status,
      launchImpact: template.launchImpact,
      recurrenceRisk: defaults.severity === 'High' ? 'High' : defaults.severity === 'Medium' ? 'Medium' : 'Low',
      triagePriorityScore: defaults.triagePriorityScore,
      recommendedAction: template.recommendedAction,
    }

    const override = seed.issueOverrides[template.issueTitle]

    return {
      ...issue,
      ...override,
      recurrenceRisk:
        override?.severity === 'Critical' || override?.severity === 'High'
          ? 'High'
          : override?.severity === 'Medium'
            ? 'Medium'
            : issue.recurrenceRisk,
    }
  })

const baseRiskInputs: Record<RiskCategory, { probability: number; impact: number; dependencyComplexity: number }> = {
  Schedule: { probability: 3, impact: 4, dependencyComplexity: 4 },
  Design: { probability: 3, impact: 4, dependencyComplexity: 3 },
  Validation: { probability: 4, impact: 4, dependencyComplexity: 4 },
  'Supply Chain': { probability: 3, impact: 4, dependencyComplexity: 4 },
  Firmware: { probability: 4, impact: 4, dependencyComplexity: 5 },
  Manufacturing: { probability: 3, impact: 4, dependencyComplexity: 4 },
  'Field Deployment': { probability: 3, impact: 3, dependencyComplexity: 3 },
}

const createRisks = (seed: ProgramSeed, seedIndex: number) =>
  riskTemplates.map((template, index) => {
    const inputs = baseRiskInputs[template.category]
    const override = seed.riskOverrides[template.riskTitle]
    const probability = override?.probability ?? inputs.probability + (seedIndex % 2 === 0 && template.category === 'Schedule' ? -1 : 0)
    const impact = override?.impact ?? inputs.impact
    const dueDate = addDays(new Date(seed.launchDate), -template.daysBeforeMilestone)
    const daysToMilestone = Math.max(1, daysBetween(dueDate, REFERENCE_DATE))
    const riskScore = calculateRiskScore(probability, impact, daysToMilestone, inputs.dependencyComplexity)
    const status = override?.status ?? (riskScore >= 80 ? 'Escalated' : riskScore >= 60 ? 'Mitigating' : 'Watch')

    return {
      riskId: `${seed.programId}-risk-${index + 1}`,
      programId: seed.programId,
      riskTitle: template.riskTitle,
      category: template.category,
      probability,
      impact,
      detectionConfidence: 0.58 + ((index + seedIndex) % 4) * 0.08,
      daysToMilestone,
      dependencyComplexity: inputs.dependencyComplexity,
      riskScore,
      escalationLevel: classifyRiskScore(riskScore),
      owner: ownerForTeam(template.owningTeam, seedIndex + index),
      mitigationPlan: template.mitigationPlan,
      status,
      owningTeam: template.owningTeam,
    } satisfies Risk
  })

const createActionItems = (seed: ProgramSeed, seedIndex: number): ActionItem[] =>
  seed.actionTitles.map((item, index) => ({
    id: `${seed.programId}-action-${index + 1}`,
    programId: seed.programId,
    title: item.title,
    owner: ownerForTeam(item.team, seedIndex + index),
    team: item.team,
    dueDate: addDays(REFERENCE_DATE, item.dueOffset),
    status: index % 3 === 0 ? 'In Progress' : 'Open',
    priority: item.priority,
  }))

export const generatePrograms = (): ChargingProgram[] =>
  programSeeds.map((seed, seedIndex) => {
    const dependencies = createDependencies(seed, seedIndex)
    const milestones = createMilestones(seed, dependencies)
    const validationIssues = createIssues(seed, seedIndex)
    const risks = createRisks(seed, seedIndex)
    const actionItems = createActionItems(seed, seedIndex)

    return recalculateProgram({
      programId: seed.programId,
      programName: seed.programName,
      productLine: seed.productLine,
      phase: seed.phase,
      launchDate: seed.launchDate,
      programManager: seed.programManager,
      hardwareLead: seed.hardwareLead,
      validationLead: seed.validationLead,
      supplyChainLead: seed.supplyChainLead,
      systemIntegrationLead: seed.systemIntegrationLead,
      overallStatus: 'Watch',
      launchReadinessScore: 0,
      designReadinessScore: 0,
      validationReadinessScore: 0,
      supplyChainReadinessScore: 0,
      firmwareIntegrationScore: 0,
      manufacturingReadinessScore: 0,
      fieldDeploymentReadinessScore: 0,
      openRisks: 0,
      criticalBlockers: 0,
      upcomingMilestones: [],
      delayedMilestones: [],
      completedMilestones: [],
      weeklyProgressSummary: seed.weeklyProgressSummary,
      nextExecutiveDecision: seed.nextExecutiveDecision,
      milestones,
      dependencies,
      validationIssues,
      risks,
      actionItems,
      weeklyProgressItems: seed.weeklyProgressItems,
      readinessTrend: [],
      executiveInsight: seed.executiveInsight,
      recommendedWeeklyFocus: '',
      mainRisk: '',
    })
  })
