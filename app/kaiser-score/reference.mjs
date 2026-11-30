export const ADC_LIMITS = { min: 50, max: 250, step: 5, cutoff: 150 }

export const CLAUSER_URL = 'https://pubmed.ncbi.nlm.nih.gov/33446565/'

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
