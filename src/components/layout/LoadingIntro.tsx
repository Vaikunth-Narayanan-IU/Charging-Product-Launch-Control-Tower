import { motion } from 'framer-motion'

export const LoadingIntro = () => {
  return (
    <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-[#040404]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(232,33,39,0.16),transparent_28%),linear-gradient(180deg,#040404,#080A0F_55%,#040404)]" />
      <div className="absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:54px_54px]" />
      <div className="relative flex h-full items-center justify-center px-6">
        <div className="w-full max-w-2xl">
          <div className="rounded-[30px] border border-white/10 bg-black/45 p-7 shadow-[0_30px_120px_rgba(0,0,0,0.45)] backdrop-blur-xl">
            <div className="relative h-24 overflow-hidden rounded-[22px] border border-white/10 bg-black/50">
              <div className="absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:26px_26px]" />
              <motion.div
                initial={{ x: '-18%' }}
                animate={{ x: '112%' }}
                transition={{ duration: 1.8, ease: 'easeInOut' }}
                className="absolute top-1/2 h-px w-1/3 -translate-y-1/2 bg-gradient-to-r from-transparent via-[#E82127] to-white shadow-[0_0_28px_rgba(232,33,39,0.7)]"
              />
              <motion.div
                initial={{ opacity: 0.2 }}
                animate={{ opacity: [0.18, 0.52, 0.18] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(232,33,39,0.16),transparent_45%)]"
              />
            </div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18, duration: 0.45 }}
              className="mt-6 text-center font-display text-2xl text-white sm:text-3xl"
            >
              Initializing Charging Product Launch Control Tower...
            </motion.p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
