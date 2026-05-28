import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CircleHelp } from 'lucide-react'
import type { ChargingProgram } from '../../types/program'
import { ProgramSelector } from '../dashboard/ProgramSelector'
import { Badge } from '../ui/Badge'
import { ChartCard } from '../ui/ChartCard'
import { RiskHeatmap } from './RiskHeatmap'

interface RiskEngineProps {
  programs: ChargingProgram[]
  selectedProgram: ChargingProgram
  selectedProgramId: string
  onSelectProgram: (programId: string) => void
}

export const RiskEngine = ({
  programs,
  selectedProgram,
  selectedProgramId,
  onSelectProgram,
}: RiskEngineProps) => {
  const [showFormula, setShowFormula] = useState(false)
  const topRisks = [...selectedProgram.risks]
    .filter((risk) => risk.status !== 'Closed')
    .sort((left, right) => right.riskScore - left.riskScore)
  const categoryBreakdown = Object.entries(
    topRisks.reduce<Record<string, number>>((memo, risk) => {
      memo[risk.category] = (memo[risk.category] ?? 0) + 1
      return memo
    }, {}),
  ).map(([label, count]) => ({ label, count }))

  return (
    <section id="risk-engine" className="scroll-mt-28 pt-8">
      <div className="grid gap-6">
        <ChartCard
          eyebrow="Risk engine"
          title="Risk and escalation management"
          subtitle="Probability-impact heatmap, top risks, category pressure, and mitigation plans for the selected program."
          action={
            <button
              onClick={() => setShowFormula((current) => !current)}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.24em] text-slate-300"
            >
              <CircleHelp className="h-4 w-4" />
              Formula
            </button>
          }
        >
          <div className="space-y-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <ProgramSelector programs={programs} selectedProgramId={selectedProgramId} onSelect={onSelectProgram} />
              {showFormula ? (
                <div className="rounded-full border border-[#E82127]/30 bg-[#E82127]/10 px-4 py-2 text-xs uppercase tracking-[0.22em] text-rose-100">
                  Risk score = probability × impact × schedule sensitivity × dependency complexity
                </div>
              ) : null}
            </div>

            <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
              <RiskHeatmap risks={topRisks.slice(0, 8)} />
              <div className="grid gap-4 md:grid-cols-2">
                {topRisks.slice(0, 4).map((risk) => (
                  <div key={risk.riskId} className="rounded-[26px] border border-white/10 bg-white/5 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <Badge label={risk.escalationLevel} tone={risk.riskScore >= 80 ? 'danger' : risk.riskScore >= 60 ? 'warning' : 'default'} />
                      <span className="font-display text-3xl text-white">{risk.riskScore}</span>
                    </div>
                    <p className="mt-4 text-sm font-medium text-white">{risk.riskTitle}</p>
                    <p className="mt-2 text-sm text-slate-400">{risk.category}</p>
                    <p className="mt-3 text-sm leading-6 text-slate-400">{risk.mitigationPlan}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ChartCard>

        <div className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
          <ChartCard title="Category breakdown">
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBreakdown}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#090B10', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 16 }} />
                  <Bar dataKey="count" fill="#E82127" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="Top risks, escalation queue, and mitigation plan">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-4">
                {topRisks.slice(0, 5).map((risk) => (
                  <div key={risk.riskId} className="rounded-[24px] border border-white/10 bg-black/20 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-white">{risk.riskTitle}</p>
                        <p className="mt-2 text-xs uppercase tracking-[0.22em] text-slate-500">{risk.owner}</p>
                      </div>
                      <Badge label={risk.category} />
                    </div>
                    <div className="mt-4 grid grid-cols-4 gap-2 text-xs uppercase tracking-[0.2em] text-slate-500">
                      <span>P {risk.probability}</span>
                      <span>I {risk.impact}</span>
                      <span>D-{risk.daysToMilestone}</span>
                      <span>{risk.riskScore}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Escalation queue</p>
                  <div className="mt-4 space-y-3">
                    {topRisks
                      .filter((risk) => risk.escalationLevel === 'Critical Escalation' || risk.escalationLevel === 'Needs Owner Update')
                      .slice(0, 4)
                      .map((risk) => (
                        <div key={risk.riskId} className="rounded-2xl border border-[#E82127]/25 bg-[#E82127]/10 px-4 py-3 text-sm text-rose-100">
                          {risk.riskTitle}
                        </div>
                      ))}
                  </div>
                </div>
                <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Mitigation plan panel</p>
                  <p className="mt-4 text-sm leading-7 text-slate-300">{topRisks[0]?.mitigationPlan}</p>
                  <p className="mt-4 text-sm leading-7 text-slate-400">
                    Current highest-risk owner: {topRisks[0]?.owner}. The EPM should confirm owner dates, decision points,
                    and escalation thresholds in the next weekly review.
                  </p>
                </div>
              </div>
            </div>
          </ChartCard>
        </div>
      </div>
    </section>
  )
}
