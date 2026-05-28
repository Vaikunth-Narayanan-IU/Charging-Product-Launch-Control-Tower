import { motion } from 'framer-motion'
import { formatPercent } from '../../utils/formatting'

interface ReadinessMeterProps {
  value: number
  label?: string
}

export const ReadinessMeter = ({ value, label = 'Launch readiness' }: ReadinessMeterProps) => {
  const circumference = 2 * Math.PI * 58
  const progress = circumference - (value / 100) * circumference

  return (
    <div className="relative flex items-center justify-center">
      <svg viewBox="0 0 140 140" className="h-44 w-44">
        <circle cx="70" cy="70" r="58" stroke="rgba(255,255,255,0.08)" strokeWidth="8" fill="none" />
        <motion.circle
          cx="70"
          cy="70"
          r="58"
          stroke="#E82127"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: progress }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          transform="rotate(-90 70 70)"
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">{label}</p>
        <p className="mt-2 font-display text-4xl text-white">{formatPercent(value)}</p>
      </div>
    </div>
  )
}
