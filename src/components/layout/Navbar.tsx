import { motion } from 'framer-motion'
import { Cpu, Menu } from 'lucide-react'
import { useState } from 'react'

interface NavbarProps {
  sections: Array<{ id: string; label: string }>
  activeSection: string
  onNavigate: (sectionId: string) => void
}

export const Navbar = ({ sections, activeSection, onNavigate }: NavbarProps) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 sm:px-6 lg:px-8">
      <nav className="mx-auto flex max-w-[1500px] items-center justify-between rounded-full border border-white/10 bg-black/50 px-4 py-3 shadow-[0_18px_60px_rgba(0,0,0,0.32)] backdrop-blur-xl">
        <button onClick={() => onNavigate('command-center')} className="flex items-center gap-3 text-left">
          <span className="rounded-2xl border border-[#E82127]/[0.35] bg-[#E82127]/[0.12] p-2 text-[#E82127]">
            <Cpu className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-sm uppercase tracking-[0.32em] text-white">Launch Control</p>
            <p className="text-xs text-slate-400">Charging Product Command Tower</p>
          </div>
        </button>

        <div className="hidden items-center gap-2 xl:flex">
          {sections.map((section) => {
            const isActive = section.id === activeSection

            return (
              <button
                key={section.id}
                onClick={() => onNavigate(section.id)}
                className={`relative rounded-full px-4 py-2 text-sm transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {isActive ? (
                  <motion.span
                    layoutId="active-section-pill"
                    className="absolute inset-0 rounded-full border border-[#E82127]/30 bg-[#E82127]/[0.12]"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  />
                ) : null}
                <span className="relative">{section.label}</span>
              </button>
            )
          })}
        </div>

        <button
          className="rounded-full border border-white/10 p-2 text-slate-300 xl:hidden"
          aria-label="Toggle navigation"
          onClick={() => setIsOpen((current) => !current)}
        >
          <Menu className="h-5 w-5" />
        </button>
      </nav>

      {isOpen ? (
        <div className="mx-auto mt-3 max-w-[1500px] rounded-[28px] border border-white/10 bg-black/80 p-3 backdrop-blur-xl xl:hidden">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => {
                setIsOpen(false)
                onNavigate(section.id)
              }}
              className={`block w-full rounded-2xl px-4 py-3 text-left text-sm ${
                activeSection === section.id ? 'bg-[#E82127]/[0.12] text-white' : 'text-slate-300'
              }`}
            >
              {section.label}
            </button>
          ))}
        </div>
      ) : null}
    </header>
  )
}
