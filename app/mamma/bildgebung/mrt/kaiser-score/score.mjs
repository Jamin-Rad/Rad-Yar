// Dietzel & Baltzer, Insights Imaging 2018, Fig. 7. Each row describes
// a pair of initial answers. Only the named third question can affect it.
export const branches = [
  { root: 'no', curve: 'persistent', question: 'margin', scores: { smooth: 1, irregular: 3 } },
  { root: 'no', curve: 'plateau', question: 'margin', scores: { smooth: 2, irregular: 5 } },
  { root: 'no', curve: 'washout', question: 'pattern', scores: { uniform: 4, mixed: 8 } },
  { root: 'yes', curve: 'persistent', score: 6 },
  { root: 'yes', curve: 'plateau', question: 'edema', scores: { absent: 7, present: 10 } },
  { root: 'yes', curve: 'washout', question: 'edema', scores: { absent: 9, present: 11 } },
]

export function resolvePath({ root, curve, detail }) {
  const branch = branches.find(row => row.root === root && row.curve === curve)
  return { branch, score: branch?.score ?? branch?.scores?.[detail] }
}

export const bands = [
  { min: 1, max: 4, birads: '2–3', tone: 'low' },
  { min: 5, max: 7, birads: '4', tone: 'medium' },
  { min: 8, max: 11, birads: '4C–5', tone: 'high' },
]

export const riskOf = score => bands.find(band => score >= band.min && score <= band.max)
export const example = { root: 'no', curve: 'plateau', detail: 'irregular' }
