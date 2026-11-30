export const ADC_LIMITS = { min: 50, max: 250, step: 5, cutoff: 150 }

export const CLAUSER_URL = 'https://pubmed.ncbi.nlm.nih.gov/33446565/'

export function resolvePath(answers) {
  if (!answers.quality) return { question: 'quality' }
  if (answers.quality === 'qualityNo') return { qualityIssue: true }
  if (!answers.root) return { question: 'root' }
  if (!answers.curve) return { question: 'curve' }
  if (answers.root === 'no') {
    if (answers.curve === 'persistent') return answers.margin ? { score: answers.margin === 'irregular' ? 3 : 1 } : { question: 'margin' }
    if (answers.curve === 'plateau') return answers.margin ? { score: answers.margin === 'irregular' ? 5 : 2 } : { question: 'margin' }
    return answers.enhancement ? { score: answers.enhancement === 'heterogeneous' ? 8 : 4 } : { question: 'enhancement' }
  }
  if (answers.curve === 'persistent') return { score: 6 }
  if (!answers.edema) return { question: 'edema' }
  return { score: answers.curve === 'plateau' ? (answers.edema === 'present' ? 10 : 7) : (answers.edema === 'present' ? 11 : 9) }
}

export function adcRelation(hundredths) {
  if (!Number.isInteger(hundredths) || hundredths < ADC_LIMITS.min ||
      hundredths > ADC_LIMITS.max || (hundredths - ADC_LIMITS.min) % ADC_LIMITS.step !== 0) return null
  if (hundredths === ADC_LIMITS.cutoff) return 'at'
  return hundredths < ADC_LIMITS.cutoff ? 'below' : 'above'
}

export function scoreReference(score) {
  if (!Number.isInteger(score) || score < 1 || score > 11) return null
  if (score <= 4) return { key: 'low', label: 'BI-RADS 2/3' }
  if (score <= 7) return { key: 'intermediate', label: 'BI-RADS 4' }
  return { key: 'high', label: 'BI-RADS 5' }
}
