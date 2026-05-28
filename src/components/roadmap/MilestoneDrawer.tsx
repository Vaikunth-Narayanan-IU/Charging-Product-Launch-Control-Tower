import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import type { Dependency } from '../../types/dependency'
import type { Milestone } from '../../types/milestone'
import { formatDate, severityTone, statusTone } from '../../utils/formatting'
import { Badge } from '../ui/Badge'

interface MilestoneDrawerProps {
  milestone: Milestone | null
  dependencies: Dependency[]
  onClose: () => void
}

export const MilestoneDrawer = ({ milestone, dependencies, onClose }: MilestoneDrawerProps) => {
  const linkedDependencies = milestone
    ? dependencies.filter((dependency) => milestone.dependencyIds.includes(dependency.id))
    : []

  return (
    <AnimatePresence>
      {milestone ? (
        <>
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm"
            aria-label="Close milestone drawer"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 220, damping: 28 }}
            className="fixed right-0 top-0 z-[80] h-full w-full max-w-xl border-l border-white/10 bg-[#090B10]/96 p-6 shadow-[0_0_80px_rgba(0,0,0,0.45)] backdrop-blur-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge label={milestone.status} tone={statusTone[milestone.status]} />
                  <Badge label={milestone.riskLevel} tone={severityTone[milestone.riskLevel]} />
                </div>
                <h3 className="mt-4 font-display text-3xl text-white">{milestone.milestoneName}</h3>
                <p className="mt-2 text-sm text-slate-400">{milestone.phase}</p>
              </div>
              <button onClick={onClose} className="rounded-full border border-white/10 p-2 text-slate-300 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Owner</p>
                <p className="mt-2 text-white">{milestone.owner}</p>
                <p className="mt-1 text-sm text-slate-400">{milestone.team}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Due date</p>
                <p className="mt-2 text-white">{formatDate(milestone.dueDate)}</p>
                <p className="mt-1 text-sm text-slate-400">
                  {milestone.daysAheadBehind > 0
                    ? `${milestone.daysAheadBehind} days behind plan`
                    : milestone.daysAheadBehind < 0
                      ? `${Math.abs(milestone.daysAheadBehind)} days ahead of plan`
                      : 'On current plan'}
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-[28px] border border-white/10 bg-white/5 p-5">
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Launch impact</p>
              <p className="mt-3 text-sm leading-7 text-slate-300">{milestone.launchImpact}</p>
              <p className="mt-5 text-[11px] uppercase tracking-[0.28em] text-slate-500">Recommended action</p>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                {milestone.status === 'Blocked'
                  ? 'Escalate owner alignment this week and lock a cross-functional unblock plan before the next gate review.'
                  : milestone.status === 'Delayed'
                    ? 'Pull the owner into the critical-path review and confirm a recovery date with dependent teams.'
                    : 'Maintain owner cadence and verify that dependency dates remain aligned to the launch gate.'}
              </p>
            </div>

            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Dependencies</p>
              <div className="mt-4 space-y-3">
                {linkedDependencies.map((dependency) => (
                  <div key={dependency.id} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-white">{dependency.dependencyName}</p>
                      <Badge label={dependency.status} tone={statusTone[dependency.status]} />
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{dependency.launchImpact}</p>
                  </div>
                ))}
                {linkedDependencies.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-4 text-sm text-slate-400">
                    No explicit dependency links were assigned to this milestone.
                  </div>
                ) : null}
              </div>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}
