import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ChargingProgram } from '../../types/program'
import { Badge } from '../ui/Badge'
import { ChartCard } from '../ui/ChartCard'
import { MetricCard } from '../ui/MetricCard'
import { ReadinessMeter } from './ReadinessMeter'

interface ReadinessDashboardProps {
  program: ChargingProgram
}

export const ReadinessDashboard = ({ program }: ReadinessDashboardProps) => {
  const readinessData = [
    { label: 'Design', value: program.designReadinessScore },
    { label: 'Validation', value: program.validationReadinessScore },
    { label: 'Supply Chain', value: program.supplyChainReadinessScore },
    { label: 'Firmware', value: program.firmwareIntegrationScore },
    { label: 'Manufacturing', value: program.manufacturingReadinessScore },
    { label: 'Field', value: program.fieldDeploymentReadinessScore },
  ]

  const blockers = [
    ...program.delayedMilestones.slice(0, 2).map((milestone) => milestone.milestoneName),
    ...program.dependencies
      .filter((dependency) => dependency.status === 'Blocked' || dependency.status === 'Escalated')
      .slice(0, 2)
      .map((dependency) => dependency.dependencyName),
    ...program.validationIssues
      .filter((issue) => issue.status !== 'Closed' && (issue.severity === 'High' || issue.severity === 'Critical'))
      .slice(0, 2)
      .map((issue) => issue.issueTitle),
  ].slice(0, 5)

  return (
    <section id="launch-readiness" className="scroll-mt-28 pt-8">
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <ChartCard
          eyebrow="Readiness"
          title="Launch readiness"
          subtitle="Weighted readiness view across design, validation, supply chain, system integration, manufacturing, and field deployment."
        >
          <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="flex flex-col items-center justify-center rounded-[28px] border border-white/10 bg-black/20 p-6">
              <ReadinessMeter value={program.launchReadinessScore} />
              <p className="mt-4 text-center text-sm leading-6 text-slate-400">{program.executiveInsight}</p>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <MetricCard label="Overall status" value={program.overallStatus} hint="Current launch posture" tone={program.overallStatus === 'On Track' ? 'success' : program.overallStatus === 'Critical' ? 'danger' : 'default'} />
                <MetricCard label="Critical blockers" value={`${program.criticalBlockers}`} hint="Blocked items requiring coordination" tone={program.criticalBlockers > 2 ? 'danger' : 'default'} />
              </div>
              <div className="h-[280px] rounded-[28px] border border-white/10 bg-black/20 p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={readinessData}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <Radar dataKey="value" stroke="#E82127" fill="rgba(232,33,39,0.32)" fillOpacity={0.7} />
                    <Tooltip
                      contentStyle={{ background: '#090B10', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 16 }}
                      formatter={(value) => [`${value ?? 0}%`, 'Readiness']}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </ChartCard>

        <ChartCard
          eyebrow="Trend + focus"
          title="Readiness blockers and trend"
          subtitle="Use this view to focus the week’s owner reviews on the weakest launch dimensions."
        >
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="h-[320px] rounded-[28px] border border-white/10 bg-black/20 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={program.readinessTrend}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ background: '#090B10', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 16 }}
                  />
                  <Line dataKey="overall" stroke="#E82127" strokeWidth={3} dot={{ r: 3 }} />
                  <Line dataKey="validation" stroke="#F8FAFC" strokeWidth={2} dot={false} />
                  <Line dataKey="supplyChain" stroke="#F59E0B" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4">
              <div className="rounded-[28px] border border-white/10 bg-black/20 p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Recommended focus for the week</p>
                <p className="mt-4 text-sm leading-7 text-slate-300">{program.recommendedWeeklyFocus}</p>
              </div>
              <div className="rounded-[28px] border border-white/10 bg-black/20 p-5">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Readiness blockers</p>
                  <Badge label={`${blockers.length} active`} tone={blockers.length > 3 ? 'danger' : 'warning'} />
                </div>
                <div className="mt-4 space-y-3">
                  {blockers.map((blocker) => (
                    <div key={blocker} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
                      {blocker}
                    </div>
                  ))}
                </div>
              </div>
              <div className="h-[210px] rounded-[28px] border border-white/10 bg-black/20 p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={readinessData}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ background: '#090B10', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 16 }}
                    />
                    <Bar dataKey="value" fill="#E82127" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </ChartCard>
      </div>
    </section>
  )
}
