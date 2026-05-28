import { useEffect, useState } from 'react'
import type { ChargingProgram } from '../types/program'

export const useSelectedProgram = (programs: ChargingProgram[]) => {
  const [selectedProgramId, setSelectedProgramId] = useState(programs[0]?.programId ?? '')

  useEffect(() => {
    if (!programs.some((program) => program.programId === selectedProgramId)) {
      setSelectedProgramId(programs[0]?.programId ?? '')
    }
  }, [programs, selectedProgramId])

  const selectedProgram = programs.find((program) => program.programId === selectedProgramId) ?? programs[0]

  return {
    selectedProgramId,
    selectedProgram,
    setSelectedProgramId,
  }
}
