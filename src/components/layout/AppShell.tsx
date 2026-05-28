import type { ReactNode } from 'react'
import { AnimatedGridBackground } from './AnimatedGridBackground'
import { Navbar } from './Navbar'

interface AppShellProps {
  sections: Array<{ id: string; label: string }>
  activeSection: string
  onNavigate: (sectionId: string) => void
  children: ReactNode
}

export const AppShell = ({ sections, activeSection, onNavigate, children }: AppShellProps) => {
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <AnimatedGridBackground />
      <div className="relative z-10">
        <Navbar sections={sections} activeSection={activeSection} onNavigate={onNavigate} />
        <main className="mx-auto max-w-[1500px] px-4 pb-20 pt-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  )
}
