import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface ChartCardProps {
  eyebrow?: string
  title: string
  subtitle?: string
  action?: ReactNode
  className?: string
  children: ReactNode
}

export const ChartCard = ({ eyebrow = 'Command View', title, subtitle, action, className = '', children }: ChartCardProps) => {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={`group relative overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.045] p-6 shadow-[0_24px_90px_rgba(0,0,0,0.28)] backdrop-blur-xl ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(140deg,rgba(255,255,255,0.10),transparent_28%,transparent_70%,rgba(232,33,39,0.08))] opacity-80" />
      <div className="relative mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">{eyebrow}</p>
          <h3 className="mt-2 font-display text-2xl text-white">{title}</h3>
          {subtitle ? <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">{subtitle}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="relative">{children}</div>
    </motion.article>
  )
}
