import type { ChargingProgram, ScenarioResult } from '../../types/program'
import { buildLaunchPlan } from '../../utils/memoGenerator'
import { ChartCard } from '../ui/ChartCard'

interface LaunchPlanProps {
  program: ChargingProgram
  scenarioResult: ScenarioResult | null
}

export const LaunchPlan = ({ program, scenarioResult }: LaunchPlanProps) => {
  const plan = buildLaunchPlan(program)

  return (
    <section id="launch-plan" className="scroll-mt-28 pt-8">
      <ChartCard
        eyebrow="30 / 60 / 90"
        title="Launch action plan"
        subtitle="Dynamic launch plan built around the selected program phase, readiness gaps, and current scenario pressure."
      >
        <div className="grid gap-5 xl:grid-cols-3">
          {plan.map((bucket) => (
            <div key={bucket.horizon} className="rounded-[28px] border border-white/10 bg-black/20 p-5">
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">{bucket.horizon}</p>
              <h3 className="mt-3 font-display text-2xl text-white">{bucket.focus}</h3>
              <div className="mt-5 space-y-3">
                {bucket.actions.map((action) => (
                  <div key={action} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-6 text-slate-300">
                    {action}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        {scenarioResult ? (
          <div className="mt-6 rounded-[28px] border border-[#E82127]/[0.22] bg-[#E82127]/10 p-5 text-sm leading-7 text-rose-50">
            Scenario overlay: {scenarioResult.weeklyUpdateAdjustment}
          </div>
        ) : null}
      </ChartCard>
    </section>
  )
}
