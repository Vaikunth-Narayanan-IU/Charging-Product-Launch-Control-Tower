import { motion } from 'framer-motion'

interface MetricCardProps {
  label: string
  value: string
  hint: string
  delta?: string
  tone?: 'default' | 'danger' | 'success'
}

const toneClasses: Record<NonNullable<MetricCardProps['tone']>, string> = {
  default: 'from-white/[0.08] to-white/[0.04]',
  danger: 'from-[#E82127]/[0.18] to-[#E82127]/[0.06]',
  success: 'from-emerald-400/[0.12] to-emerald-400/[0.04]',
}

export const MetricCard = ({ label, value, hint, delta, tone = 'default' }: MetricCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`relative overflow-hidden rounded-[24px] border border-white/10 bg-gradient-to-br ${toneClasses[tone]} p-5 backdrop-blur`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.12),transparent_44%)]" />
      <div className="relative">
        <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">{label}</p>
        <p className="mt-3 font-display text-3xl text-white">{value}</p>
        <p className="mt-2 text-sm leading-6 text-slate-300">{hint}</p>
        {delta ? <p className="mt-3 text-xs uppercase tracking-[0.24em] text-slate-400">{delta}</p> : null}
      </div>
    </motion.div>
  )
}
