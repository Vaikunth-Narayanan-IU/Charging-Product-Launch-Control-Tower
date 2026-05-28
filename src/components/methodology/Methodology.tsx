import { ChartCard } from '../ui/ChartCard'

export const Methodology = () => {
  const blocks = [
    {
      title: 'Synthetic data generation',
      body: 'All four charging programs, milestones, dependencies, issues, risks, and update narratives are generated locally in TypeScript using deterministic synthetic assumptions. No external API or real company data is used.',
    },
    {
      title: 'Readiness score calculation',
      body: 'Overall launch readiness is a weighted blend of design, validation, supply chain, firmware/system integration, manufacturing, and field deployment readiness. The score is reduced by blocked critical-path milestones, high-severity issues, and escalated dependencies.',
    },
    {
      title: 'Risk score calculation',
      body: 'Risk score = probability × impact × schedule sensitivity × dependency complexity, normalized onto a 0–100 scale so the escalation queue is readable at a glance.',
    },
    {
      title: 'Critical path logic',
      body: 'Milestones flagged as critical path carry higher schedule sensitivity. Delayed or blocked critical-path items directly reduce readiness and increase launch-risk pressure.',
    },
    {
      title: 'Scenario simulation logic',
      body: 'The simulator applies a synthetic schedule shock to the selected program, mutates the most relevant milestones, dependencies, issues, and risks, then recalculates readiness and escalation posture to show before/after impact.',
    },
    {
      title: 'Limitations',
      body: 'This is a frontend-only portfolio project. It does not represent a real development system, live project data, internal processes, or actual launch decisions.',
    },
  ]

  return (
    <section id="methodology" className="scroll-mt-28 pt-8">
      <ChartCard
        eyebrow="Methodology"
        title="How this portfolio project works"
        subtitle="Built to demonstrate engineering program management judgment without using protected brand assets, real internal data, or proprietary workflows."
      >
        <div className="grid gap-5 xl:grid-cols-2">
          {blocks.map((block) => (
            <div key={block.title} className="rounded-[28px] border border-white/10 bg-black/20 p-5">
              <h3 className="font-display text-2xl text-white">{block.title}</h3>
              <p className="mt-4 text-sm leading-7 text-slate-300">{block.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-5 xl:grid-cols-2">
          <div className="rounded-[28px] border border-[#E82127]/25 bg-[#E82127]/10 p-5 text-sm leading-7 text-rose-50">
            This project was designed to mirror the workflow of an Engineering Program Manager supporting charging
            hardware launches: track milestones, coordinate cross-functional teams, identify blockers, manage
            validation issues, escalate risks, and communicate launch readiness clearly.
          </div>
          <div className="rounded-[28px] border border-white/10 bg-white/5 p-5 text-sm leading-7 text-slate-300">
            Synthetic portfolio project. Not affiliated with Tesla. No real Tesla data used.
          </div>
        </div>
      </ChartCard>
    </section>
  )
}
