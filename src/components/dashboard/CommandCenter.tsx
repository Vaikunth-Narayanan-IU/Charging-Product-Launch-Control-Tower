import { motion } from 'framer-motion'
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  CalendarClock,
  CheckCircle2,
  GaugeCircle,
  Radar,
  Sparkles,
} from 'lucide-react'
import type { ChargingProgram } from '../../types/program'
import { calculateProgramRiskPressure } from '../../utils/readiness'
import { formatCompactNumber, formatPercent } from '../../utils/formatting'
import { Badge } from '../ui/Badge'
import { ChartCard } from '../ui/ChartCard'
import { ChargingPulseNetwork } from './ChargingPulseNetwork'
import { KpiCard } from './KpiCard'
import { ProgramCard } from './ProgramCard'

interface CommandCenterProps {
  programs: ChargingProgram[]
  selectedProgramId: string
  onSelectProgram: (programId: string) => void
  onNavigate: (sectionId: string) => void
}

export const CommandCenter = ({
  programs,
  selectedProgramId,
  onSelectProgram,
  onNavigate,
}: CommandCenterProps) => {
  const onTrackPrograms = programs.filter((program) => program.overallStatus === 'On Track').length
  const atRiskPrograms = programs.filter(
    (program) => program.overallStatus === 'At Risk' || program.overallStatus === 'Critical',
  ).length
  const criticalBlockers = programs.reduce((sum, program) => sum + program.criticalBlockers, 0)
  const upcomingMilestones = programs.reduce((sum, program) => sum + program.upcomingMilestones.length, 0)
  const averageLaunchReadiness = programs.reduce((sum, program) => sum + program.launchReadinessScore, 0) / Math.max(programs.length, 1)
  const openEscalations = programs.reduce(
    (sum, program) =>
      sum + program.dependencies.filter((dependency) => dependency.status === 'Blocked' || dependency.status === 'Escalated').length,
    0,
  )
  const validationPassRate =
    programs.reduce(
      (sum, program) =>
        sum +
        (program.validationIssues.filter((issue) => issue.status === 'Closed').length / Math.max(program.validationIssues.length, 1)) * 100,
      0,
    ) / Math.max(programs.length, 1)
  const leadProgram = [...programs].sort(
    (left, right) => calculateProgramRiskPressure(right) - calculateProgramRiskPressure(left),
  )[0]

  return (
    <section id="command-center" className="scroll-mt-28 space-y-8">
      <div className="grid gap-8 xl:grid-cols-[1.12fr_0.88fr]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-[40px] border border-white/10 bg-white/[0.045] p-8 shadow-[0_32px_120px_rgba(0,0,0,0.4)] backdrop-blur-xl"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(232,33,39,0.18),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.10),transparent_58%)]" />
          <div className="relative">
            <Badge label="Synthetic EPM Command Center" tone="danger" />
            <h1 className="mt-6 max-w-5xl font-display text-4xl leading-tight text-white sm:text-5xl xl:text-6xl">
              Charging Product Launch Control Tower
            </h1>
            <p className="mt-5 max-w-4xl text-lg leading-8 text-slate-300">
              Synthetic program-management cockpit for charging hardware launch readiness, validation tracking, risk
              triage, and executive updates.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <button
                onClick={() => onNavigate('risk-engine')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E82127]/[0.35] bg-[#E82127] px-6 py-3 text-sm font-semibold text-white transition hover:shadow-[0_0_24px_rgba(232,33,39,0.3)]"
              >
                Review Risk Engine
                <Radar className="h-4 w-4" />
              </button>
              <button
                onClick={() => onNavigate('weekly-epm-update')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Generate Weekly EPM Update
                <Sparkles className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <KpiCard icon={BatteryCharging} label="Active programs" value={programs.length} formatter={(value) => formatCompactNumber(value)} hint="Synthetic charging hardware portfolio" />
              <KpiCard icon={CheckCircle2} label="Programs on track" value={onTrackPrograms} formatter={(value) => formatCompactNumber(value)} hint="Healthy launch trajectories" />
              <KpiCard icon={AlertTriangle} label="Programs at risk" value={atRiskPrograms} formatter={(value) => formatCompactNumber(value)} hint="At risk or critical status" />
              <KpiCard icon={Activity} label="Critical blockers" value={criticalBlockers} formatter={(value) => formatCompactNumber(value)} hint="Blocked critical-path items" />
              <KpiCard icon={CalendarClock} label="Upcoming milestones" value={upcomingMilestones} formatter={(value) => formatCompactNumber(value)} hint="Near-term launch commitments" />
              <KpiCard icon={GaugeCircle} label="Average launch readiness" value={averageLaunchReadiness} formatter={(value) => formatPercent(value)} hint="Portfolio weighted readiness" />
              <KpiCard icon={CheckCircle2} label="Validation pass rate" value={validationPassRate} formatter={(value) => formatPercent(value)} hint="Closed issue ratio across programs" />
              <KpiCard icon={AlertTriangle} label="Open escalations" value={openEscalations} formatter={(value) => formatCompactNumber(value)} hint="Dependencies requiring attention" />
            </div>
          </div>
        </motion.div>

        <div className="space-y-6">
          <ChargingPulseNetwork programs={programs} selectedProgramId={selectedProgramId} />

          <ChartCard title="Executive Insight" subtitle="This is the answer an EPM needs before the weekly staff review.">
            <p className="text-lg leading-8 text-slate-100">
              The highest launch risk is concentrated in programs with delayed validation milestones, open supplier
              dependencies, and unresolved system integration issues.
            </p>
            {leadProgram ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Lead escalation program</p>
                  <p className="mt-2 text-lg text-white">{leadProgram.programName}</p>
                  <p className="mt-1 text-sm text-slate-400">{leadProgram.mainRisk}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Role alignment</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    Built to mirror the responsibilities of a Charging Products EPM: coordinate hardware design, supply
                    chain, validation, and system integration teams while driving milestones to launch.
                  </p>
                </div>
              </div>
            ) : null}
          </ChartCard>
        </div>
      </div>

      <div>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Portfolio Programs</p>
            <h2 className="mt-2 font-display text-3xl text-white">Program launch cards</h2>
          </div>
        </div>
        <div className="grid gap-5 xl:grid-cols-2">
          {programs.map((program) => (
            <ProgramCard
              key={program.programId}
              program={program}
              selected={program.programId === selectedProgramId}
              onSelect={onSelectProgram}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
