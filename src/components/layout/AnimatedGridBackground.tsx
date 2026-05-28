import { motion } from 'framer-motion'

export const AnimatedGridBackground = () => {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(232,33,39,0.2),transparent_24%),radial-gradient(circle_at_88%_14%,rgba(255,255,255,0.08),transparent_18%),linear-gradient(180deg,#050505,#080A0F_48%,#050505)]" />
      <motion.div
        animate={{ backgroundPosition: ['0px 0px', '-76px -42px'] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:72px_72px]"
      />
      <motion.div
        animate={{ x: ['-15%', '105%'] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'linear' }}
        className="absolute top-[18%] h-px w-[28%] bg-gradient-to-r from-transparent via-[#E82127] to-transparent shadow-[0_0_24px_rgba(232,33,39,0.7)]"
      />
      <motion.div
        animate={{ y: ['12%', '82%'] }}
        transition={{ duration: 8.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-[72%] h-56 w-px bg-gradient-to-b from-transparent via-white/40 to-transparent"
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(5,5,5,0.88)_100%)]" />
    </div>
  )
}
