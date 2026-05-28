import { useState } from 'react'
import type { Milestone, Team } from '../../types/milestone'
import type { ChargingProgram } from '../../types/program'
import { daysUntil, formatDaysLabel } from '../../utils/formatting'
import { ProgramSelector } from '../dashboard/ProgramSelector'
import { ChartCard } from '../ui/ChartCard'
import { MilestoneCard } from './MilestoneCard'

interface RoadmapTimelineProps {
  programs: ChargingProgram[]
  selectedProgram: ChargingProgram
  selectedProgramId: string
  onSelectProgram: (programId: string) => void
  onSelectMilestone: (milestone: Milestone) => void
}

const teamOptions: Array<Team | 'All Teams'> = [
  'All Teams',
  'Hardware Design',
  'Supply Chain',
  'Validation',
  'Firmware / Software',
  'System Integration',
  'Manufacturing',
  'Deployment / Field Operations',
  'Reliability',
  'Compliance',
]

const statusOptions: Array<Milestone['status'] | 'All Statuses'> = [
  'All Statuses',
  'Not Started',
  'In Progress',
  'Complete',
  'Delayed',
  'Blocked',
]

export const RoadmapTimeline = ({
  programs,
  selectedProgram,
  selectedProgramId,
  onSelectProgram,
  onSelectMilestone,
}: RoadmapTimelineProps) => {
  const [teamFilter, setTeamFilter] = useState<Team | 'All Teams'>('All Teams')
  const [statusFilter, setStatusFilter] = useState<Milestone['status'] | 'All Statuses'>('All Statuses')

  const visibleMilestones = selectedProgram.milestones
    .filter((milestone) => (teamFilter === 'All Teams' ? true : milestone.team === teamFilter))
    .filter((milestone) => (statusFilter === 'All Statuses' ? true : milestone.status === statusFilter))
    .sort((left, right) => new Date(left.dueDate).getTime() - new Date(right.dueDate).getTime())

  const phaseCounts = phaseCountsFromMilestones(visibleMilestones)

  return (
    <section id="program-roadmap" className="scroll-mt-28 pt-8">
      <ChartCard
        eyebrow="Roadmap"
        title="Program roadmap"
        subtitle="Timeline view of the selected program’s milestone gates, grouped by phase and filtered by team or status."
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <ProgramSelector programs={programs} selectedProgramId={selectedProgramId} onSelect={onSelectProgram} />
            <div className="flex flex-col gap-3 md:flex-row">
              <select
                value={teamFilter}
                onChange={(event) => setTeamFilter(event.target.value as Team | 'All Teams')}
                className="rounded-full border border-white/10 bg-black/30 px-4 py-2 text-sm text-slate-200"
              >
                {teamOptions.map((team) => (
                  <option key={team} value={team}>
                    {team}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as Milestone['status'] | 'All Statuses')}
                className="rounded-full border border-white/10 bg-black/30 px-4 py-2 text-sm text-slate-200"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[28px] border border-white/10 bg-black/20 p-5">
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Selected program</p>
              <h3 className="mt-2 font-display text-3xl text-white">{selectedProgram.programName}</h3>
              <p className="mt-2 text-sm text-slate-400">
                {selectedProgram.phase} stage with {formatDaysLabel(daysUntil(selectedProgram.launchDate))}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              {Object.entries(phaseCounts).map(([phase, count]) => (
                <div key={phase} className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">{phase}</p>
                  <p className="mt-2 text-2xl text-white">{count}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="mb-4 flex min-w-max gap-3">
              {visibleMilestones.map((milestone) => (
                <div key={`${milestone.id}-phase`} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.24em] text-slate-400">
                  {milestone.phase}
                </div>
              ))}
            </div>
            <div className="flex min-w-max gap-4">
              {visibleMilestones.map((milestone) => (
                <MilestoneCard key={milestone.id} milestone={milestone} onSelect={onSelectMilestone} />
              ))}
            </div>
          </div>
        </div>
      </ChartCard>
    </section>
  )
}

const phaseCountsFromMilestones = (milestones: Milestone[]) => {
  return milestones.reduce<Record<string, number>>((counts, milestone) => {
    counts[milestone.phase] = (counts[milestone.phase] ?? 0) + 1
    return counts
  }, {})
}
