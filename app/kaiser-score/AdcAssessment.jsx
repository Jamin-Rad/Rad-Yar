'use client'

import { useState } from 'react'
import { ADC_LIMITS, adcRelation, CLAUSER_URL } from './reference.mjs'
import styles from './adc.module.css'

const COPY = {
  de: {
    eyebrow: 'Optionale DWI-Ergänzung',
    title: 'ADC-Wert auswählen',
    intro: 'Clauser et al. untersuchten diagnostisch verwertbare ADC-Messungen bei zuvor als BI-RADS 4 eingestuften Läsionen. Der Kaiser Score bleibt unverändert.',
    adc: 'Gemessener ADC-Wert', adcHelp: '× 10⁻³ mm²/s; gültige Messung mit der ADC-Karte abgleichen',
    decrease: 'ADC-Wert verringern', increase: 'ADC-Wert erhöhen',
    show: 'ADC-Beurteilung anzeigen', back: 'Zurück zum Score',
    caution: 'Ein ADC-Wert allein stellt keine Diagnose und entscheidet nicht automatisch über eine Biopsie. Bei Non-mass Enhancement und abweichendem klinischem oder zeitlichem Verlauf besonders vorsichtig interpretieren.',
    source: 'Clauser et al., Clin Cancer Res 2021;27:1941–1948 · DOI 10.1158/1078-0432.CCR-20-3037',
  },
  en: {
    eyebrow: 'Optional DWI supplement',
    title: 'Select the ADC value',
    intro: 'Clauser et al. studied diagnostically usable ADC measurements in lesions previously classified as BI-RADS 4. The Kaiser Score remains unchanged.',
    adc: 'Measured ADC value', adcHelp: '× 10⁻³ mm²/s; cross-check the measurement on the ADC map',
    decrease: 'Decrease ADC value', increase: 'Increase ADC value',
    show: 'Show ADC interpretation', back: 'Back to score',
    caution: 'ADC alone is not a diagnosis and does not automatically determine biopsy. Interpret non-mass enhancement and discordant clinical or temporal findings with particular care.',
    source: 'Clauser et al., Clin Cancer Res 2021;27:1941–1948 · DOI 10.1158/1078-0432.CCR-20-3037',
  },
}

export function Birads4AdcGate({ lang, initialValue, onComplete, onBack }) {
  const ui = COPY[lang] || COPY.de
  const [adc, setAdc] = useState(initialValue == null ? ADC_LIMITS.cutoff : Math.round(initialValue * 100))
  const relation = adcRelation(adc)
  const valueLabel = (adc / 100).toLocaleString(lang === 'en' ? 'en-US' : 'de-DE', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  })

  const submit = event => {
    event.preventDefault()
    if (relation !== null) onComplete({ adc: adc / 100, relation })
  }

  return <section className={styles.gate} aria-labelledby="adc-gate-title">
    <header className={styles.gateHeader}>
      <span><i>A</i>{ui.eyebrow}</span>
      <h2 id="adc-gate-title">{ui.title}</h2>
      <p>{ui.intro}</p>
    </header>
    <form className={styles.gateForm} onSubmit={submit}>
      <fieldset className={styles.gateStep}>
        <legend>{ui.adc}</legend>
        <div className={styles.gateValueRow}>
          <span id="adc-unit">{ui.adcHelp}</span>
          <output htmlFor="kaiser-adc-slider">{valueLabel}</output>
          <div>
            <button type="button" aria-label={ui.decrease} disabled={adc === ADC_LIMITS.min} onClick={() => setAdc(value => Math.max(ADC_LIMITS.min, value - ADC_LIMITS.step))}>−</button>
            <input id="kaiser-adc-slider" type="range" min={ADC_LIMITS.min} max={ADC_LIMITS.max} step={ADC_LIMITS.step} value={adc} onChange={event => setAdc(event.target.valueAsNumber)} aria-label={ui.adc} aria-valuetext={valueLabel} aria-describedby="adc-unit"/>
            <button type="button" aria-label={ui.increase} disabled={adc === ADC_LIMITS.max} onClick={() => setAdc(value => Math.min(ADC_LIMITS.max, value + ADC_LIMITS.step))}>+</button>
          </div>
        </div>
      </fieldset>
      <p className={styles.gateCaution}><i>!</i>{ui.caution}</p>
      <a href={CLAUSER_URL} target="_blank" rel="noreferrer">{ui.source} ↗</a>
      <div className={styles.gateActions}>
        <button type="button" onClick={onBack} className={styles.gateBack}>← {ui.back}</button>
        <button type="submit" disabled={relation === null} className={styles.gateSubmit}>{ui.show}<span>→</span></button>
      </div>
    </form>
  </section>
}
