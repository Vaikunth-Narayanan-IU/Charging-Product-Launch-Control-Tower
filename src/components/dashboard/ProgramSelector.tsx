import type { ChargingProgram } from '../../types/program'

interface ProgramSelectorProps {
  programs: ChargingProgram[]
  selectedProgramId: string
  onSelect: (programId: string) => void
}

export const ProgramSelector = ({ programs, selectedProgramId, onSelect }: ProgramSelectorProps) => {
  return (
    <div className="flex flex-wrap gap-2">
      {programs.map((program) => {
        const selected = program.programId === selectedProgramId
        return (
          <button
            key={program.programId}
            onClick={() => onSelect(program.programId)}
            className={`rounded-full border px-4 py-2 text-sm transition ${
              selected
                ? 'border-[#E82127]/[0.35] bg-[#E82127]/[0.12] text-white shadow-[0_0_22px_rgba(232,33,39,0.18)]'
                : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:text-white'
            }`}
          >
            {program.programName}
          </button>
        )
      })}
    </div>
  )
}
