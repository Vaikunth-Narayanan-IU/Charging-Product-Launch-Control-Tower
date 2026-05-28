import { AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { CommandCenter } from './components/dashboard/CommandCenter'
import { DependencyBoard } from './components/dependencies/DependencyBoard'
import { AppShell } from './components/layout/AppShell'
import { Footer } from './components/layout/Footer'
import { LoadingIntro } from './components/layout/LoadingIntro'
import { WeeklyUpdateGenerator } from './components/memo/WeeklyUpdateGenerator'
import { LaunchPlan } from './components/memo/LaunchPlan'
import { Methodology } from './components/methodology/Methodology'
import { ReadinessDashboard } from './components/readiness/ReadinessDashboard'
import { MilestoneDrawer } from './components/roadmap/MilestoneDrawer'
import { RoadmapTimeline } from './components/roadmap/RoadmapTimeline'
import { RiskEngine } from './components/risks/RiskEngine'
import { ScenarioSimulator } from './components/simulator/ScenarioSimulator'
import { ValidationTriage } from './components/validation/ValidationTriage'
import { generatePrograms } from './data/generatePrograms'
import { useSelectedProgram } from './hooks/useSelectedProgram'
import type { Milestone } from './types/milestone'
import type { ScenarioInput, ScenarioResult } from './types/program'
import { applyScenario } from './utils/scenarioSimulator'

const BASE_PROGRAMS = generatePrograms()

const sections = [
  { id: 'command-center', label: 'Command Center' },
  { id: 'program-roadmap', label: 'Program Roadmap' },
  { id: 'launch-readiness', label: 'Launch Readiness' },
  { id: 'dependencies', label: 'Dependencies' },
  { id: 'validation-triage', label: 'Validation & Triage' },
  { id: 'risk-engine', label: 'Risk Engine' },
  { id: 'scenario-simulator', label: 'Scenario Simulator' },
  { id: 'weekly-epm-update', label: 'Weekly EPM Update' },
  { id: 'launch-plan', label: 'Launch Plan' },
  { id: 'methodology', label: 'Methodology' },
]

const defaultScenario = (): ScenarioInput => ({
  scenarioType: 'Supplier delay',
  delayDays: 14,
  severity: 3,
  affectedTeam: 'Supply Chain',
})

function App() {
  const [isBooting, setIsBooting] = useState(true)
  const [activeSection, setActiveSection] = useState(sections[0].id)
  const [draftScenario, setDraftScenario] = useState<ScenarioInput>(defaultScenario())
  const [scenarioResult, setScenarioResult] = useState<ScenarioResult | null>(null)
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null)

  const displayPrograms = BASE_PROGRAMS.map((program) =>
    scenarioResult && program.programId === scenarioResult.program.programId ? scenarioResult.program : program,
  )
  const { selectedProgram, selectedProgramId, setSelectedProgramId } = useSelectedProgram(displayPrograms)
  const baseSelectedProgram = BASE_PROGRAMS.find((program) => program.programId === selectedProgramId) ?? BASE_PROGRAMS[0]

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsBooting(false), 1850)
    return () => window.clearTimeout(timeout)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0]

        if (visible?.target.id) {
          setActiveSection(visible.target.id)
        }
      },
      {
        rootMargin: '-18% 0px -54% 0px',
        threshold: [0.2, 0.4, 0.7],
      },
    )

    sections.forEach((section) => {
      const element = document.getElementById(section.id)
      if (element) {
        observer.observe(element)
      }
    })

    return () => observer.disconnect()
  }, [])

  const handleNavigate = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSelectProgram = (programId: string) => {
    setSelectedProgramId(programId)
    setScenarioResult(null)
    setSelectedMilestone(null)
    setDraftScenario(defaultScenario())
  }

  const handleApplyScenario = () => {
    setScenarioResult(applyScenario(baseSelectedProgram, draftScenario))
  }

  const handleResetScenario = () => {
    setScenarioResult(null)
    setDraftScenario(defaultScenario())
  }

  const selectedDependencies = selectedProgram.dependencies

  return (
    <>
      <AnimatePresence>{isBooting ? <LoadingIntro /> : null}</AnimatePresence>

      <AppShell sections={sections} activeSection={activeSection} onNavigate={handleNavigate}>
        <CommandCenter
          programs={displayPrograms}
          selectedProgramId={selectedProgramId}
          onSelectProgram={handleSelectProgram}
          onNavigate={handleNavigate}
        />

        <RoadmapTimeline
          programs={displayPrograms}
          selectedProgram={selectedProgram}
          selectedProgramId={selectedProgramId}
          onSelectProgram={handleSelectProgram}
          onSelectMilestone={setSelectedMilestone}
        />

        <ReadinessDashboard program={selectedProgram} />

        <DependencyBoard
          programs={displayPrograms}
          selectedProgram={selectedProgram}
          selectedProgramId={selectedProgramId}
          onSelectProgram={handleSelectProgram}
        />

        <ValidationTriage
          programs={displayPrograms}
          selectedProgram={selectedProgram}
          selectedProgramId={selectedProgramId}
          onSelectProgram={handleSelectProgram}
        />

        <RiskEngine
          programs={displayPrograms}
          selectedProgram={selectedProgram}
          selectedProgramId={selectedProgramId}
          onSelectProgram={handleSelectProgram}
        />

        <ScenarioSimulator
          programs={displayPrograms}
          selectedProgramId={selectedProgramId}
          selectedProgram={selectedProgram}
          onSelectProgram={handleSelectProgram}
          draftScenario={draftScenario}
          onChangeScenario={setDraftScenario}
          onApplyScenario={handleApplyScenario}
          onResetScenario={handleResetScenario}
          scenarioResult={scenarioResult}
        />

        <WeeklyUpdateGenerator program={selectedProgram} scenarioResult={scenarioResult} />
        <LaunchPlan program={selectedProgram} scenarioResult={scenarioResult} />
        <Methodology />
        <Footer />
      </AppShell>

      <MilestoneDrawer
        milestone={selectedMilestone}
        dependencies={selectedDependencies}
        onClose={() => setSelectedMilestone(null)}
      />
    </>
  )
}

export default App
