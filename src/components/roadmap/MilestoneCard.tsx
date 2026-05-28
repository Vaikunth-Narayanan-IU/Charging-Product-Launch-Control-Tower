import { motion } from 'framer-motion'
import type { Milestone } from '../../types/milestone'
import { formatDate, severityTone, statusTone } from '../../utils/formatting'
import { Badge } from '../ui/Badge'

interface MilestoneCardProps {
  milestone: Milestone
  onSelect: (milestone: Milestone) => void
}

export const MilestoneCard = ({ milestone, onSelect }: MilestoneCardProps) => {
  return (
    <motion.button
      whileHover={{ y: -4 }}
      onClick={() => onSelect(milestone)}
      className={`group relative min-w-[250px] rounded-[26px] border p-4 text-left ${
        milestone.status === 'Blocked'
          ? 'border-[#E82127]/[0.35] bg-[#E82127]/10'
          : milestone.status === 'Delayed'
            ? 'border-amber-400/25 bg-amber-400/10'
            : milestone.status === 'Complete'
              ? 'border-emerald-400/20 bg-emerald-400/10'
              : 'border-white/10 bg-white/5'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge label={milestone.status} tone={statusTone[milestone.status]} />
        <Badge label={milestone.riskLevel} tone={severityTone[milestone.riskLevel]} />
        {milestone.isCriticalPath ? <Badge label="Critical path" tone="danger" /> : null}
      </div>
      <h4 className="mt-4 font-display text-lg text-white">{milestone.milestoneName}</h4>
      <p className="mt-2 text-sm text-slate-400">{milestone.team}</p>
      <div className="mt-4 h-2 rounded-full bg-white/[0.08]">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${milestone.percentComplete}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-[#E82127] via-white/70 to-white"
        />
      </div>
      <div className="mt-4 flex items-center justify-between text-xs uppercase tracking-[0.22em] text-slate-500">
        <span>{milestone.percentComplete}% complete</span>
        <span>{formatDate(milestone.dueDate)}</span>
      </div>
    </motion.button>
  )
}
