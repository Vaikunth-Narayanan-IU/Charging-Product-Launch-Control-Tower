import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ChargingProgram } from '../../types/program'
import type { ValidationIssue } from '../../types/validationIssue'
import { ProgramSelector } from '../dashboard/ProgramSelector'
import { ChartCard } from '../ui/ChartCard'
import { IssueTable } from './IssueTable'

interface ValidationTriageProps {
  programs: ChargingProgram[]
  selectedProgram: ChargingProgram
  selectedProgramId: string
  onSelectProgram: (programId: string) => void
}

const severityColors = ['#E82127', '#F59E0B', '#38BDF8', '#4ADE80']

export const ValidationTriage = ({
  programs,
  selectedProgram,
  selectedProgramId,
  onSelectProgram,
}: ValidationTriageProps) => {
  const selectedIssues = [...selectedProgram.validationIssues].sort(
    (left, right) => right.triagePriorityScore - left.triagePriorityScore,
  )
  const topIssue = selectedIssues[0]

  const severityData = aggregate(selectedProgram.validationIssues, (issue) => issue.severity)
  const phaseData = aggregate(selectedProgram.validationIssues, (issue) => issue.testPhase)
  const programData = programs.map((program) => ({
    label: program.programName.replace('Charging ', ''),
    count: program.validationIssues.filter((issue) => issue.status !== 'Closed').length,
  }))
  const openClosedData = [
    { name: 'Open', value: selectedProgram.validationIssues.filter((issue) => issue.status !== 'Closed').length },
    { name: 'Closed', value: selectedProgram.validationIssues.filter((issue) => issue.status === 'Closed').length },
  ]
  const priorityData = selectedIssues.slice(0, 10).map((issue) => ({
    label: issue.issueTitle.slice(0, 24),
    score: issue.triagePriorityScore,
  }))

  return (
    <section id="validation-triage" className="scroll-mt-28 pt-8">
      <div className="grid gap-6">
        <ChartCard
          eyebrow="Validation + triage"
          title="Validation issue tracker"
          subtitle="Issue visibility across severity, program, phase, and retest timing. Use this section to decide what must be escalated before the next milestone review."
        >
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <ProgramSelector programs={programs} selectedProgramId={selectedProgramId} onSelect={onSelectProgram} />
            </div>

            <div className="rounded-[24px] border border-[#E82127]/[0.22] bg-[#E82127]/10 px-5 py-4 text-sm leading-7 text-rose-50">
              Top recommendation: escalate {topIssue?.issueTitle.toLowerCase() ?? 'the highest-priority issue'} because it
              carries the strongest near-term launch impact for {selectedProgram.programName}.
            </div>

            <IssueTable issues={selectedIssues} />
          </div>
        </ChartCard>

        <div className="grid gap-6 xl:grid-cols-2">
          <ChartCard title="Issues by severity">
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={severityData}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#090B10', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 16 }} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {severityData.map((entry, index) => (
                      <Cell key={entry.label} fill={severityColors[index % severityColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="Issues by program">
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={programData}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#090B10', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 16 }} />
                  <Bar dataKey="count" fill="#E82127" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="Issues by test phase">
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={phaseData}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#090B10', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 16 }} />
                  <Bar dataKey="count" fill="#38BDF8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="Open vs closed issues">
            <div className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={openClosedData} dataKey="value" nameKey="name" innerRadius={56} outerRadius={88}>
                      <Cell fill="#E82127" />
                      <Cell fill="#4ADE80" />
                    </Pie>
                    <Tooltip contentStyle={{ background: '#090B10', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 16 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={priorityData} layout="vertical">
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} width={120} />
                    <Tooltip contentStyle={{ background: '#090B10', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 16 }} />
                    <Bar dataKey="score" fill="#F59E0B" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </ChartCard>
        </div>
      </div>
    </section>
  )
}

const aggregate = (issues: ValidationIssue[], keyGetter: (issue: ValidationIssue) => string) => {
  const counts = issues.reduce<Record<string, number>>((memo, issue) => {
    const key = keyGetter(issue)
    memo[key] = (memo[key] ?? 0) + 1
    return memo
  }, {})

  return Object.entries(counts).map(([label, count]) => ({ label, count }))
}
