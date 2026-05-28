import { useState } from 'react'
import type { Dependency } from '../../types/dependency'
import type { ChargingProgram } from '../../types/program'
import type { Team } from '../../types/milestone'
import { ProgramSelector } from '../dashboard/ProgramSelector'
import { ChartCard } from '../ui/ChartCard'
import { DependencyCard } from './DependencyCard'

interface DependencyBoardProps {
  programs: ChargingProgram[]
  selectedProgram: ChargingProgram
  selectedProgramId: string
  onSelectProgram: (programId: string) => void
}

const swimlanes: Team[] = [
  'Hardware Design',
  'Supply Chain',
  'Validation',
  'Firmware / Software',
  'System Integration',
  'Manufacturing',
  'Deployment / Field Operations',
]

const statusOptions: Array<Dependency['status'] | 'All'> = ['All', 'Open', 'In Progress', 'Resolved', 'Blocked', 'Escalated']

export const DependencyBoard = ({
  programs,
  selectedProgram,
  selectedProgramId,
  onSelectProgram,
}: DependencyBoardProps) => {
  const [statusFilter, setStatusFilter] = useState<Dependency['status'] | 'All'>('All')
  const [escalationsOnly, setEscalationsOnly] = useState(false)

  const filteredDependencies = selectedProgram.dependencies.filter((dependency) =>
    (statusFilter === 'All' || dependency.status === statusFilter) &&
    (!escalationsOnly || dependency.escalationRequired || dependency.status === 'Escalated' || dependency.status === 'Blocked'),
  )

  return (
    <section id="dependencies" className="scroll-mt-28 pt-8">
      <ChartCard
        eyebrow="Cross-functional dependencies"
        title="Dependency board"
        subtitle="Swimlane view across the teams that most often create launch slip when ownership and timing drift out of sync."
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <ProgramSelector programs={programs} selectedProgramId={selectedProgramId} onSelect={onSelectProgram} />
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as Dependency['status'] | 'All')}
                className="rounded-full border border-white/10 bg-black/30 px-4 py-2 text-sm text-slate-200"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={escalationsOnly}
                  onChange={(event) => setEscalationsOnly(event.target.checked)}
                  className="h-4 w-4 accent-[#E82127]"
                />
                Escalation only
              </label>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-4 xl:grid-cols-7">
            {swimlanes.map((team) => {
              const laneItems = filteredDependencies.filter((dependency) => dependency.team === team)

              return (
                <div key={team} className="rounded-[28px] border border-white/10 bg-black/20 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-white">{team}</p>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] uppercase tracking-[0.22em] text-slate-400">
                      {laneItems.length}
                    </span>
                  </div>
                  <div className="mt-4 space-y-4">
                    {laneItems.length > 0 ? (
                      laneItems.map((dependency) => <DependencyCard key={dependency.id} dependency={dependency} />)
                    ) : (
                      <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-4 text-sm text-slate-500">
                        No dependencies visible in this lane.
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </ChartCard>
    </section>
  )
}
