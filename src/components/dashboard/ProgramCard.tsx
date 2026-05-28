import { motion } from 'framer-motion'
import type { ChargingProgram } from '../../types/program'
import { daysUntil, formatDate, formatPercent, statusTone } from '../../utils/formatting'
import { Badge } from '../ui/Badge'

interface ProgramCardProps {
  program: ChargingProgram
  selected: boolean
  onSelect: (programId: string) => void
}

export const ProgramCard = ({ program, selected, onSelect }: ProgramCardProps) => {
  const nextMilestone = program.upcomingMilestones[0]
  const progressStyle = {
    background: `conic-gradient(#E82127 ${program.launchReadinessScore * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
  }

  return (
    <motion.button
      layout
      onClick={() => onSelect(program.programId)}
      whileHover={{ y: -5, scale: 1.01 }}
      className={`group relative overflow-hidden rounded-[32px] border p-6 text-left transition ${
        selected
          ? 'border-[#E82127]/40 bg-[#E82127]/10 shadow-[0_0_0_1px_rgba(232,33,39,0.18),0_24px_80px_rgba(232,33,39,0.12)]'
          : 'border-white/10 bg-white/[0.045] hover:border-white/[0.18]'
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.10),transparent_34%,transparent_78%,rgba(232,33,39,0.12))]" />
      <div className="relative flex items-start justify-between gap-5">
        <div className="max-w-[72%]">
          <div className="flex flex-wrap items-center gap-2">
            <Badge label={program.overallStatus} tone={statusTone[program.overallStatus]} />
            <Badge label={program.phase} />
          </div>
          <h3 className="mt-4 font-display text-2xl text-white">{program.programName}</h3>
          <p className="mt-2 text-sm text-slate-400">{program.productLine}</p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full" style={progressStyle}>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#090B10] text-sm font-semibold text-white">
              {formatPercent(program.launchReadinessScore)}
            </div>
          </div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Readiness</p>
        </div>
      </div>

      <div className="relative mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Launch date</p>
          <p className="mt-2 text-lg text-white">{formatDate(program.launchDate)}</p>
          <p className="mt-1 text-sm text-slate-400">{daysUntil(program.launchDate)} days remaining</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Critical blockers</p>
          <p className="mt-2 text-lg text-white">{program.criticalBlockers}</p>
          <p className="mt-1 text-sm text-slate-400">{program.openRisks} open risks in queue</p>
        </div>
      </div>

      <div className="relative mt-5 space-y-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Next milestone</p>
          <p className="mt-1 text-sm text-white">{nextMilestone ? nextMilestone.milestoneName : 'No upcoming milestone'}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Main risk</p>
          <p className="mt-1 text-sm leading-6 text-slate-300">{program.mainRisk}</p>
        </div>
      </div>
    </motion.button>
  )
}
