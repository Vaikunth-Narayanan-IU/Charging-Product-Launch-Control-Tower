import { motion } from 'framer-motion'
import type { ChargingProgram } from '../../types/program'
import { formatPercent } from '../../utils/formatting'

interface ChargingPulseNetworkProps {
  programs: ChargingProgram[]
  selectedProgramId: string
}

const nodePositions = [
  { x: 18, y: 28 },
  { x: 44, y: 52 },
  { x: 72, y: 30 },
  { x: 84, y: 70 },
]

export const ChargingPulseNetwork = ({ programs, selectedProgramId }: ChargingPulseNetworkProps) => {
  const nodes = programs.map((program, index) => ({ ...nodePositions[index], program }))
  const edges = nodes.slice(0, -1).map((node, index) => ({ from: node, to: nodes[index + 1] }))

  return (
    <div className="relative h-[330px] overflow-hidden rounded-[36px] border border-white/10 bg-black/[0.35] shadow-[0_24px_100px_rgba(0,0,0,0.35)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(232,33,39,0.16),transparent_36%),linear-gradient(135deg,rgba(255,255,255,0.08),transparent_44%)]" />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="launch-pulse" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="50%" stopColor="rgba(232,33,39,0.95)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.12)" />
          </linearGradient>
        </defs>
        {edges.map((edge, index) => (
          <g key={`${edge.from.program.programId}-${edge.to.program.programId}`}>
            <line
              x1={edge.from.x}
              y1={edge.from.y}
              x2={edge.to.x}
              y2={edge.to.y}
              stroke="url(#launch-pulse)"
              strokeWidth="0.45"
              strokeDasharray="1.4 1"
              opacity="0.65"
            />
            <motion.circle
              r="0.7"
              fill="#E82127"
              animate={{
                cx: [edge.from.x, edge.to.x],
                cy: [edge.from.y, edge.to.y],
                opacity: [0.35, 1, 0.35],
              }}
              transition={{ duration: 2.8 + index * 0.2, repeat: Infinity, ease: 'linear', delay: index * 0.15 }}
            />
          </g>
        ))}

        {nodes.map((node, index) => {
          const selected = node.program.programId === selectedProgramId
          return (
            <g key={node.program.programId}>
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={selected ? 6.2 : 5}
                fill={selected ? 'rgba(232,33,39,0.18)' : 'rgba(255,255,255,0.08)'}
                stroke={selected ? 'rgba(232,33,39,0.9)' : 'rgba(255,255,255,0.28)'}
                strokeWidth="0.36"
                animate={{ opacity: [0.32, 0.86, 0.32] }}
                transition={{ duration: 2.6 + index * 0.22, repeat: Infinity, ease: 'easeInOut' }}
              />
              <circle cx={node.x} cy={node.y} r="1.35" fill={selected ? '#E82127' : '#F8FAFC'} />
            </g>
          )
        })}
      </svg>

      <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-black/50 px-5 py-4 backdrop-blur">
        <div className="grid gap-3 md:grid-cols-4">
          {nodes.map((node) => (
            <div key={node.program.programId} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">{node.program.phase}</p>
              <p className="mt-2 text-sm font-medium text-white">{node.program.programName}</p>
              <p className="mt-1 text-xs text-slate-400">Readiness {formatPercent(node.program.launchReadinessScore)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
