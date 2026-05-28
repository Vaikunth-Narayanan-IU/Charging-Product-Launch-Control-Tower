import { startTransition, useEffect, useState } from 'react'
import type { ChargingProgram, ScenarioResult } from '../../types/program'
import { generateWeeklyUpdateText } from '../../utils/memoGenerator'
import { ChartCard } from '../ui/ChartCard'

interface WeeklyUpdateGeneratorProps {
  program: ChargingProgram
  scenarioResult: ScenarioResult | null
}

export const WeeklyUpdateGenerator = ({ program, scenarioResult }: WeeklyUpdateGeneratorProps) => {
  const [memoText, setMemoText] = useState('')
  const [isGenerated, setIsGenerated] = useState(false)

  useEffect(() => {
    if (!isGenerated) {
      return
    }

    setMemoText(generateWeeklyUpdateText(program, scenarioResult))
  }, [isGenerated, program, scenarioResult])

  const handleGenerate = () => {
    startTransition(() => {
      setMemoText(generateWeeklyUpdateText(program, scenarioResult))
      setIsGenerated(true)
    })
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(memoText)
  }

  const handleDownload = () => {
    const file = new Blob([memoText], { type: 'text/plain;charset=utf-8' })
    const href = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = href
    link.download = `${program.programId}-weekly-epm-update.txt`
    link.click()
    URL.revokeObjectURL(href)
  }

  return (
    <section id="weekly-epm-update" className="scroll-mt-28 pt-8">
      <ChartCard
        eyebrow="Weekly EPM update"
        title="Generate weekly EPM update"
        subtitle="Create a concise program update that could be used with a manager or in a weekly cross-functional review."
      >
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={handleGenerate}
              className="rounded-full border border-[#E82127]/[0.35] bg-[#E82127] px-5 py-3 text-sm font-semibold text-white transition hover:shadow-[0_0_24px_rgba(232,33,39,0.28)]"
            >
              Generate Weekly EPM Update
            </button>
            <button
              onClick={handleCopy}
              disabled={!memoText}
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 disabled:opacity-50"
            >
              Copy update
            </button>
            <button
              onClick={handleDownload}
              disabled={!memoText}
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 disabled:opacity-50"
            >
              Download as text file
            </button>
            <button
              onClick={() => window.print()}
              disabled={!memoText}
              className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 disabled:opacity-50"
            >
              Print update
            </button>
          </div>

          <article
            data-print-surface
            className="min-h-[320px] rounded-[30px] border border-white/10 bg-black/25 p-6 font-mono text-sm leading-7 text-slate-200"
          >
            {memoText ? <pre className="whitespace-pre-wrap">{memoText}</pre> : <p>Generate the memo to see the one-page program update.</p>}
          </article>
        </div>
      </ChartCard>
    </section>
  )
}
