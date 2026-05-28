import type { Team } from '../types/milestone'

export const teamOwners: Record<Team, string[]> = {
  'Hardware Design': ['Maya Chen', 'Ari Patel', 'Noah Park'],
  'Supply Chain': ['Priya Raman', 'Luis Ortega', 'Claire Song'],
  Validation: ['Daniel Kim', 'Riya Shah', 'Elena Novak'],
  'Firmware / Software': ['Sofia Alvarez', 'Marcus Lee', 'Jared Wu'],
  'System Integration': ['Ian Brooks', 'Leila Hassan', 'Tessa Reed'],
  Manufacturing: ['Victor Cole', 'Amara Grant', 'Jonas Bell'],
  'Deployment / Field Operations': ['Harper Quinn', 'Nina Solis', 'Derek Moss'],
  Reliability: ['Olivia Hart', 'Samir Nanda', 'Cora Ellis'],
  Compliance: ['Ava Sinclair', 'Ethan Vega', 'Rachel Dunn'],
}

export const programManagers = ['Jordan Hale', 'Mina Kapoor', 'Grant Mercer', 'Anika Bose']

export const ownerForTeam = (team: Team, seed = 0) => {
  const owners = teamOwners[team]
  return owners[seed % owners.length]
}
