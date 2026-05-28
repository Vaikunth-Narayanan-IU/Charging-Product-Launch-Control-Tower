import { motion } from 'framer-motion'
import type { Dependency } from '../../types/dependency'
import { formatDate, statusTone } from '../../utils/formatting'
import { Badge } from '../ui/Badge'

interface DependencyCardProps {
  dependency: Dependency
}

export const DependencyCard = ({ dependency }: DependencyCardProps) => {
  const highlighted = dependency.status === 'Blocked' || dependency.status === 'Escalated'

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className={`relative overflow-hidden rounded-[24px] border p-4 ${
        highlighted
          ? 'border-[#E82127]/[0.35] bg-[#E82127]/10 shadow-[0_0_0_1px_rgba(232,33,39,0.18)]'
          : 'border-white/10 bg-white/5'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-white">{dependency.dependencyName}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">{dependency.owner}</p>
        </div>
        <Badge label={dependency.status} tone={statusTone[dependency.status]} />
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-400">{dependency.launchImpact}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.22em] text-slate-500">
        <span>{dependency.team}</span>
        <span className="h-1 w-1 rounded-full bg-white/20" />
        <span>{dependency.dependentTeam}</span>
        <span className="h-1 w-1 rounded-full bg-white/20" />
        <span>{formatDate(dependency.dueDate)}</span>
      </div>
      {dependency.escalationRequired ? (
        <div className="mt-4 inline-flex items-center rounded-full border border-[#E82127]/[0.35] bg-[#E82127]/[0.12] px-3 py-1 text-[11px] uppercase tracking-[0.24em] text-rose-100">
          Escalation required
        </div>
      ) : null}
    </motion.div>
  )
}
