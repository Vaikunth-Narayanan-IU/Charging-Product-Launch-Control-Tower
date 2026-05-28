import { motion } from 'framer-motion'
import type { Risk } from '../../types/risk'

interface RiskHeatmapProps {
  risks: Risk[]
}

export const RiskHeatmap = ({ risks }: RiskHeatmapProps) => {
  return (
    <div className="relative h-[320px] overflow-hidden rounded-[28px] border border-white/10 bg-black/20 p-4">
      <div className="grid h-full grid-cols-5 grid-rows-5 gap-1.5">
        {Array.from({ length: 25 }).map((_, index) => {
          const row = 4 - Math.floor(index / 5)
          const col = index % 5
          const intensity = ((row + 1) * (col + 1)) / 25
          return (
            <div
              key={index}
              className="rounded-lg border border-white/[0.06]"
              style={{
                background: `rgba(232,33,39,${0.04 + intensity * 0.22})`,
              }}
            />
          )
        })}
      </div>

      {risks.map((risk, index) => (
        <motion.div
          key={risk.riskId}
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 2.4 + index * 0.18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.15] bg-black/60 text-[10px] font-semibold text-white shadow-[0_0_24px_rgba(232,33,39,0.35)]"
          style={{
            left: `${(risk.probability / 5) * 82 + 6}%`,
            top: `${100 - (risk.impact / 5) * 78 - 10}%`,
          }}
        >
          {risk.riskScore}
        </motion.div>
      ))}

      <div className="pointer-events-none absolute inset-x-4 bottom-2 flex justify-between text-[11px] uppercase tracking-[0.22em] text-slate-500">
        <span>Probability</span>
        <span>High</span>
      </div>
      <div className="pointer-events-none absolute left-2 top-5 -rotate-90 origin-left text-[11px] uppercase tracking-[0.22em] text-slate-500">
        Impact
      </div>
    </div>
  )
}
