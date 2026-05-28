interface BadgeProps {
  label: string
  tone?: 'default' | 'success' | 'warning' | 'danger'
}

const toneClasses: Record<NonNullable<BadgeProps['tone']>, string> = {
  default: 'border-white/[0.12] bg-white/[0.06] text-slate-200',
  success: 'border-emerald-400/25 bg-emerald-400/[0.12] text-emerald-100',
  warning: 'border-amber-400/[0.28] bg-amber-400/[0.12] text-amber-100',
  danger: 'border-[#E82127]/[0.35] bg-[#E82127]/[0.14] text-rose-100',
}

export const Badge = ({ label, tone = 'default' }: BadgeProps) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] ${toneClasses[tone]}`}
    >
      {label}
    </span>
  )
}
