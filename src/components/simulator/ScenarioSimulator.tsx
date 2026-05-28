import type { ScenarioInput, ScenarioResult, ChargingProgram } from '../../types/program'
import type { Team } from '../../types/milestone'
import { calculateProgramRiskPressure } from '../../utils/readiness'
import { ProgramSelector } from '../dashboard/ProgramSelector'
import { ChartCard } from '../ui/ChartCard'
import { MetricCard } from '../ui/MetricCard'
import { SliderControl } from '../ui/SliderControl'

interface ScenarioSimulatorProps {
  programs: ChargingProgram[]
  selectedProgramId: string
  selectedProgram: ChargingProgram
  onSelectProgram: (programId: string) => void
  draftScenario: ScenarioInput
  onChangeScenario: (scenario: ScenarioInput) => void
  onApplyScenario: () => void
  onResetScenario: () => void
  scenarioResult: ScenarioResult | null
}

const scenarioTypes: ScenarioInput['scenarioType'][] = [
  'Supplier delay',
  'Validation failure',
  'Firmware integration slip',
  'Extra design review',
  'Component shortage',
  'Field pilot expansion',
  'Manufacturing fixture delay',
]

const teamOptions: Team[] = [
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

export const ScenarioSimulator = ({
  programs,
  selectedProgramId,
  selectedProgram,
  onSelectProgram,
  draftScenario,
  onChangeScenario,
  onApplyScenario,
  onResetScenario,
  scenarioResult,
}: ScenarioSimulatorProps) => {
  const baselineRisk = calculateProgramRiskPressure(selectedProgram)

  return (
    <section id="scenario-simulator" className="scroll-mt-28 pt-8">
      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <ChartCard
          eyebrow="Scenario simulator"
          title="Model launch pressure before it happens"
          subtitle="Use synthetic what-if scenarios to understand how schedule slip or new issues change readiness, risk, and escalation posture."
        >
          <div className="space-y-5">
            <ProgramSelector programs={programs} selectedProgramId={selectedProgramId} onSelect={onSelectProgram} />

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-3 block text-sm font-medium text-slate-200">Scenario type</span>
                <select
                  value={draftScenario.scenarioType}
                  onChange={(event) =>
                    onChangeScenario({ ...draftScenario, scenarioType: event.target.value as ScenarioInput['scenarioType'] })
                  }
                  className="w-full rounded-[20px] border border-white/10 bg-black/30 px-4 py-3 text-sm text-slate-200"
                >
                  {scenarioTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-3 block text-sm font-medium text-slate-200">Affected team</span>
                <select
                  value={draftScenario.affectedTeam}
                  onChange={(event) =>
                    onChangeScenario({ ...draftScenario, affectedTeam: event.target.value as Team })
                  }
                  className="w-full rounded-[20px] border border-white/10 bg-black/30 px-4 py-3 text-sm text-slate-200"
                >
                  {teamOptions.map((team) => (
                    <option key={team} value={team}>
                      {team}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <SliderControl
              label="Delay duration"
              value={draftScenario.delayDays}
              min={3}
              max={28}
              suffix=" days"
              onChange={(delayDays) => onChangeScenario({ ...draftScenario, delayDays })}
            />
            <SliderControl
              label="Severity"
              value={draftScenario.severity}
              min={1}
              max={5}
              onChange={(severity) => onChangeScenario({ ...draftScenario, severity })}
            />

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={onApplyScenario}
                className="rounded-full border border-[#E82127]/[0.35] bg-[#E82127] px-5 py-3 text-sm font-semibold text-white transition hover:shadow-[0_0_24px_rgba(232,33,39,0.28)]"
              >
                Apply scenario
              </button>
              <button
                onClick={onResetScenario}
                className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
              >
                Reset scenario
              </button>
            </div>
          </div>
        </ChartCard>

        <ChartCard
          title="Before / after launch impact"
          subtitle="The simulator updates readiness, schedule pressure, critical-path blockers, and the weekly EPM narrative."
        >
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <MetricCard label="Readiness before" value={`${selectedProgram.launchReadinessScore}%`} hint="Current baseline" />
              <MetricCard
                label="Readiness after"
                value={`${scenarioResult?.readinessAfter ?? selectedProgram.launchReadinessScore}%`}
                hint="Simulated readiness"
                tone={scenarioResult && scenarioResult.readinessAfter < scenarioResult.readinessBefore ? 'danger' : 'default'}
              />
              <MetricCard
                label="Days behind schedule"
                value={`${scenarioResult?.daysBehindSchedule ?? 0}`}
                hint="Projected schedule impact"
                tone={scenarioResult && scenarioResult.daysBehindSchedule > 10 ? 'danger' : 'default'}
              />
              <MetricCard
                label="Launch risk before"
                value={`${scenarioResult?.launchRiskBefore ?? baselineRisk}`}
                hint="Current critical-path pressure"
              />
              <MetricCard
                label="Launch risk after"
                value={`${scenarioResult?.launchRiskAfter ?? 0}`}
                hint="Simulated critical-path pressure"
                tone={scenarioResult && scenarioResult.launchRiskAfter > scenarioResult.launchRiskBefore ? 'danger' : 'default'}
              />
              <MetricCard
                label="Scenario type"
                value={draftScenario.scenarioType}
                hint={draftScenario.affectedTeam}
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[28px] border border-white/10 bg-black/20 p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">New critical-path blocker</p>
                <p className="mt-4 text-lg text-white">
                  {scenarioResult?.newCriticalPathBlocker ?? 'Apply a scenario to identify the new gating item.'}
                </p>
              </div>
              <div className="rounded-[28px] border border-white/10 bg-black/20 p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Recommended escalation</p>
                <p className="mt-4 text-lg text-white">
                  {scenarioResult?.recommendedEscalation ?? 'Scenario output will recommend the right owner-level escalation.'}
                </p>
              </div>
            </div>

            <div className="rounded-[28px] border border-[#E82127]/[0.22] bg-[#E82127]/10 p-5 text-sm leading-7 text-rose-50">
              {scenarioResult?.narrative ??
                `If you model a scenario against ${selectedProgram.programName}, the simulator will update the readiness score, top risks, and the weekly memo language automatically.`}
            </div>
          </div>
        </ChartCard>
      </div>
    </section>
  )
}
