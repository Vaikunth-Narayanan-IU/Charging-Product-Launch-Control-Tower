import type { Risk } from '../types/risk'
import { clamp } from './formatting'

export const calculateScheduleSensitivity = (daysToMilestone: number) => {
  if (daysToMilestone <= 14) {
    return 5
  }
  if (daysToMilestone <= 30) {
    return 4
  }
  if (daysToMilestone <= 60) {
    return 3
  }
  if (daysToMilestone <= 90) {
    return 2
  }
  return 1
}

export const calculateRiskScore = (
  probability: number,
  impact: number,
  daysToMilestone: number,
  dependencyComplexity: number,
) => {
  const scheduleSensitivity = calculateScheduleSensitivity(daysToMilestone)
  const raw = probability * impact * scheduleSensitivity * dependencyComplexity
  return clamp(Math.round(raw / 6.25), 0, 100)
}

export const classifyRiskScore = (riskScore: number): Risk['escalationLevel'] => {
  if (riskScore >= 80) {
    return 'Critical Escalation'
  }
  if (riskScore >= 60) {
    return 'Needs Owner Update'
  }
  if (riskScore >= 40) {
    return 'Monitor Closely'
  }
  return 'Low Risk'
}

export const calculateRiskExposure = (riskScores: number[]) => {
  if (riskScores.length === 0) {
    return 0
  }

  const ordered = [...riskScores].sort((left, right) => right - left)
  const weighted = ordered.slice(0, 4).reduce((sum, score, index) => sum + score * (1 - index * 0.15), 0)
  return Math.round(weighted / Math.min(ordered.length, 4))
}
