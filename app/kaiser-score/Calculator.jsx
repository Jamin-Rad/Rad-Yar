'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/providers/LanguageProvider'
import { useTheme } from '@/providers/ThemeProvider'
import { useCalculatorAnalytics } from '@/hooks/useCalculatorAnalytics'
import { Birads4AdcGate } from './AdcAssessment'
import { CLAUSER_URL, resolvePath, scoreReference } from './reference.mjs'
import styles from './page.module.css'

const COPY = {
  de: {
    brand: 'KAISER SCORE', hero: ['Beurteilung eines anreichernden Herdes', 'in der Mamma‑MRT nach dem Kaiser‑Score'], heroScore: 'Kaiser‑Score',
    questions: {
      quality: { title: 'Anreichernder Herd im MRT?', text: 'Sind Morphologie und Kontrastmittelkinetik zuverlässig beurteilbar?' },
      root: { title: 'Spikulierte Ausläufer?', text: 'Zeigt die Läsion mindestens einen eindeutig erkennbaren spikulierten Ausläufer?', help: 'Eine einzelne echte Spikula zählt. Artefakte oder nur vermutete Ausläufer dürfen nicht als positiv gewertet werden; bei Unsicherheit fachärztlich prüfen.' },
      curve: { title: 'Kurventyp?', text: 'Wie verhält sich das Signal zwischen frühem bzw. maximalem und spätem Zeitpunkt?', help: 'Die frühe Phase am Peak beurteilen. Persistierend: weiterer Anstieg. Plateau: stabil. Wash-out: Signalabfall.' },
      margin: { title: 'Rand', text: 'Wie ist der Läsionsrand im kontrastmittelverstärkten Bild abgrenzbar?', help: 'Das verdächtigste Randmerkmal verwenden. Diese Abfrage gilt auch für Non-mass Enhancement.' },
      enhancement: { title: 'Internes Enhancement', text: 'Welches interne Kontrastmittelmuster überwiegt?', help: 'Heterogen umfasst auch Rim Enhancement und Clustered-ring Enhancement.' },
      edema: { title: 'Perifokales Ödem', text: 'Liegt ein suspektes T2-hyperintenses Ödem vor?', help: 'Positiv sind perifokales oder diffuses ipsilaterales Ödem. Diffuses bilaterales Ödem gilt hier als negativ.' },
    },
    options: {
      qualityNo: ['Nein', 'Diagnostische Bildqualität nicht ausreichend'], qualityYes: ['Ja', 'Morphologie und Kinetik sind beurteilbar'],
      no: ['Nein', 'Keine spikulierten Ausläufer'], yes: ['Ja', 'Mindestens eine Spikula erkennbar'],
      persistent: ['Persistierend', 'Kontinuierlicher Signalanstieg'], plateau: ['Plateau', 'Spätphase annähernd stabil'], washout: ['Wash-out', 'Signalabfall in der Spätphase'],
      circumscribed: ['Umschrieben', 'Scharf begrenzter Rand'], irregular: ['Irregulär', 'Unregelmäßig oder unscharf'],
      homogeneous: ['Homogen', 'Gleichmäßige interne Kontrastaufnahme'], heterogeneous: ['Heterogen oder Rim', 'Inklusive Clustered-ring Enhancement'],
      absent: ['Nicht vorhanden', 'Kein suspektes perifokales oder ipsilaterales Ödem'], present: ['Vorhanden', 'Perifokal oder diffus ipsilateral'],
    },
    pathLabels: { quality: 'Bildqualität', root: 'Root Sign', curve: 'Kurve', margin: 'Rand', enhancement: 'Enhancement', edema: 'Ödem' },
    ladder: 'Wahrscheinlichkeits-Skala', low: 'Niedrige Wahrscheinlichkeit', intermediate: 'Intermediäre Wahrscheinlichkeit', high: 'Hohe Wahrscheinlichkeit',
    result: 'Ergebnis', corresponds: 'Publizierte Zuordnung',
    back: 'Zurück', restart: 'Neu beginnen', continue: 'Weiter',
    qualityStop: 'Keine verlässliche Kaiser-Score-Berechnung möglich', qualityStopText: 'Der Kaiser-Score setzt eine diagnostisch ausreichende Bildqualität sowie zuverlässig beurteilbare Morphologie und Kontrastmittelkinetik voraus.',
    disclaimer: 'Nur für Fachpersonal. Das Ergebnis hängt von der korrekten Interpretation morphologischer Merkmale ab. Der Score ist keine Diagnose oder automatische BI-RADS-Zuordnung; klinischer und zeitlicher Kontext, Voraufnahmen und weitere Bildgebung bestimmen die abschließende Beurteilung.',
    source: 'Baltzer et al. · Insights Imaging · 2018', adcSource: 'Clauser et al. · Clin Cancer Res · 2021', by: 'Ein Tool von', developed: 'Entwickelt von Dr. Zia',
    contextReminder: 'Die endgültige BI-RADS-Kategorie ergibt sich aus dem Gesamtbefund, dem klinischen Kontext und dem Verlauf.',
    mappingDescription: {
      low: 'Benigne / wahrscheinlich benigne. Der Kaiser Score allein unterscheidet nicht zwischen BI-RADS 2 und 3.',
      intermediate: 'Suspekte Kategorie für diese beispielhafte Kriterienkombination.',
      high: 'Hochgradig malignitätsverdächtige Kategorie für diese beispielhafte Kriterienkombination.',
    },
    categoryRange: 'BI-RADS-Kategoriebereich · kein individuelles Risiko',
    path: 'Entscheidungspfad', optionalADC: 'Optionaler ADC', addAdc: 'ADC zusätzlich beurteilen?', editAdc: 'ADC ändern',
    yes: 'Ja', no: 'Nein',
    adcResult: {
      below: ['Malignitätsverdacht bleibt bestehen', 'Ein ADC unter 1,5 × 10⁻³ mm²/s bestätigt keine Malignität. In der Studie lagen auch 190 von 282 benignen Läsionen unter diesem Grenzwert.'],
      at: ['ADC liegt genau am Studiengrenzwert', 'Der Wert entspricht genau 1,5 × 10⁻³ mm²/s. In der Studie war eine Malignität ab diesem Wert weniger wahrscheinlich, aber nicht ausgeschlossen.'],
      above: ['ADC spricht eher für einen benignen Befund', 'Bei ADC-Werten über 1,5 × 10⁻³ mm²/s war eine Malignität in der Studie weniger wahrscheinlich, aber nicht ausgeschlossen.'],
    },
    adcException: 'Auch 14 von 414 malignen Läsionen erreichten oder überschritten den Studiengrenzwert.',
    adcCaution: 'Achtung: Der ADC allein entscheidet nicht, ob eine Biopsie erforderlich ist. Kaiser Score und BI-RADS-Referenzgruppe bleiben unverändert.',
    theme: 'Hell-/Dunkelmodus wechseln',
  },
  en: {
    brand: 'KAISER SCORE', hero: ['Assessment of an enhancing lesion', 'on breast MRI using the Kaiser Score'], heroScore: 'Kaiser Score',
    questions: {
      quality: { title: 'Enhancing lesion on MRI?', text: 'Can morphology and enhancement kinetics be assessed reliably?' },
      root: { title: 'Spiculated extensions?', text: 'Does the lesion show at least one unequivocal spiculated extension?', help: 'One genuine spicule counts. Do not classify artefacts or merely suspected spicules as positive; seek expert review when uncertain.' },
      curve: { title: 'Curve type?', text: 'How does the signal change between the early or peak and delayed phase?', help: 'Assess the early phase at peak enhancement. Persistent: continued increase. Plateau: stable. Wash-out: signal decrease.' },
      margin: { title: 'Margin', text: 'How is the lesion margin defined on contrast-enhanced images?', help: 'Use the most suspicious margin feature. Margin assessment also applies to non-mass enhancement.' },
      enhancement: { title: 'Internal enhancement', text: 'Which internal enhancement pattern predominates?', help: 'Heterogeneous includes rim enhancement and clustered-ring enhancement.' },
      edema: { title: 'Perifocal edema', text: 'Is suspicious T2-hyperintense edema present?', help: 'Perifocal or diffuse ipsilateral edema is positive. Diffuse bilateral edema is considered negative here.' },
    },
    options: {
      qualityNo: ['No', 'Diagnostic image quality is insufficient'], qualityYes: ['Yes', 'Morphology and kinetics are assessable'],
      no: ['No', 'No spiculated extensions'], yes: ['Yes', 'At least one spicule is visible'],
      persistent: ['Persistent', 'Continuous signal increase'], plateau: ['Plateau', 'Delayed phase remains stable'], washout: ['Wash-out', 'Signal decreases in the delayed phase'],
      circumscribed: ['Circumscribed', 'Sharply defined margin'], irregular: ['Irregular', 'Irregular or ill-defined margin'],
      homogeneous: ['Homogeneous', 'Uniform internal enhancement'], heterogeneous: ['Heterogeneous or rim', 'Includes clustered-ring enhancement'],
      absent: ['Absent', 'No suspicious perifocal or ipsilateral edema'], present: ['Present', 'Perifocal or diffuse ipsilateral'],
    },
    pathLabels: { quality: 'Image quality', root: 'Root sign', curve: 'Curve', margin: 'Margin', enhancement: 'Enhancement', edema: 'Edema' },
    ladder: 'Probability scale', low: 'Low likelihood', intermediate: 'Intermediate likelihood', high: 'High likelihood',
    result: 'Result', corresponds: 'Published mapping',
    back: 'Back', restart: 'Start again', continue: 'Next',
    qualityStop: 'A reliable Kaiser Score cannot be calculated', qualityStopText: 'The Kaiser Score requires diagnostic image quality with reliably assessable morphology and enhancement kinetics.',
    disclaimer: 'For professionals only. The result depends on correct interpretation of morphology. The score is neither a diagnosis nor an automatic BI-RADS assignment; clinical and temporal context, prior imaging and other findings determine the final assessment.',
    source: 'Baltzer et al. · Insights Imaging · 2018', adcSource: 'Clauser et al. · Clin Cancer Res · 2021', by: 'A tool by', developed: 'Developed by Dr. Zia',
    contextReminder: 'The final BI-RADS category depends on the overall findings, clinical context and change over time.',
    mappingDescription: {
      low: 'Benign / probably benign. The Kaiser Score alone does not distinguish BI-RADS 2 from 3.',
      intermediate: 'Suspicious category for this example combination of criteria.',
      high: 'Highly suggestive of malignancy for this example combination of criteria.',
    },
    categoryRange: 'BI-RADS category range · not individual risk',
    path: 'Decision path', optionalADC: 'Optional ADC', addAdc: 'Interpret ADC as well?', editAdc: 'Edit ADC',
    yes: 'Yes', no: 'No',
    adcResult: {
      below: ['Suspicion of malignancy remains', 'An ADC below 1.5 × 10⁻³ mm²/s does not confirm malignancy. In the study, 190 of 282 benign lesions also fell below this cutoff.'],
      at: ['ADC is exactly at the study cutoff', 'The measured value is exactly 1.5 × 10⁻³ mm²/s. In the study, malignancy was less likely at or above this value, but was not ruled out.'],
      above: ['ADC favors a benign finding', 'For ADC values above 1.5 × 10⁻³ mm²/s, malignancy was less likely in the study, but was not ruled out.'],
    },
    adcException: 'In the study, 14 of 414 malignant lesions also met or exceeded the cutoff.',
    adcCaution: 'Caution: ADC alone does not determine whether a biopsy is needed. The Kaiser Score and BI-RADS reference group remain unchanged.',
    theme: 'Toggle light and dark theme',
  },
}

const OPTION_SETS = {
  quality: ['qualityNo', 'qualityYes'],
  root: ['no', 'yes'], curve: ['persistent', 'plateau', 'washout'], margin: ['circumscribed', 'irregular'],
  enhancement: ['homogeneous', 'heterogeneous'], edema: ['absent', 'present'],
}

function ArrowIcon({ reverse = false }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={reverse ? styles.reverse : ''}><path d="M4 12h16M14 6l6 6-6 6"/></svg>
}

function ThemeIcons() {
  return <>
    <svg className={styles.sunIcon} viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/></svg>
    <svg className={styles.moonIcon} viewBox="0 0 24 24" aria-hidden="true"><path d="M20.1 15.2A8.7 8.7 0 0 1 8.8 3.9 8.8 8.8 0 1 0 20.1 15.2Z"/></svg>
  </>
}

function OptionSchematic({ question, option }) {
  if (question === 'curve') {
    const paths = {
      persistent: 'M13 54 C27 51 30 35 43 31 S65 17 83 12',
      plateau: 'M13 54 C27 49 29 26 44 22 S65 23 83 22',
      washout: 'M13 54 C26 49 30 22 45 18 S65 29 83 39',
    }
    return <svg className={styles.schematic} viewBox="0 0 96 68" aria-hidden="true">
      <path className={styles.schematicGuide} d="M10 8v50h78" />
      <path className={styles.schematicMain} d={paths[option]} />
      <circle className={styles.schematicNode} cx="13" cy="54" r="2.5" />
      <circle className={styles.schematicNode} cx="83" cy={option === 'persistent' ? 12 : option === 'plateau' ? 22 : 39} r="2.5" />
    </svg>
  }

  if (question === 'root') {
    return <svg className={styles.schematic} viewBox="0 0 96 68" aria-hidden="true">
      {option === 'yes' ? <>
        <path className={styles.schematicSoft} d="M31 21 24 12M29 29 14 27M33 39 22 50M43 44 42 60M54 42 65 54M60 33 78 35M57 23 70 12" />
        <path className={styles.schematicMain} d="M31 21c7-9 21-9 28 1 7 9 4 20-5 24-10 5-22 1-26-9-2-6-1-11 3-16Z" />
        <circle className={styles.schematicFill} cx="44" cy="32" r="8" />
      </> : <>
        <ellipse className={styles.schematicSoft} cx="48" cy="34" rx="29" ry="21" />
        <ellipse className={styles.schematicMain} cx="48" cy="34" rx="22" ry="16" />
        <circle className={styles.schematicFill} cx="48" cy="34" r="8" />
      </>}
    </svg>
  }

  if (question === 'margin') {
    return <svg className={styles.schematic} viewBox="0 0 96 68" aria-hidden="true">
      <circle className={styles.schematicSoft} cx="48" cy="34" r="25" />
      {option === 'circumscribed'
        ? <ellipse className={styles.schematicMain} cx="48" cy="34" rx="21" ry="17" />
        : <path className={styles.schematicMain} d="M27 30 34 22 41 23 47 16 54 23 63 21 66 30 72 36 64 43 61 51 51 49 43 53 36 47 27 45 29 37Z" />}
    </svg>
  }

  if (question === 'enhancement') {
    return <svg className={styles.schematic} viewBox="0 0 96 68" aria-hidden="true">
      <circle className={styles.schematicSoft} cx="48" cy="34" r="25" />
      {option === 'homogeneous' ? <>
        <circle className={styles.schematicMain} cx="48" cy="34" r="19" />
        <circle className={styles.schematicFill} cx="48" cy="34" r="13" />
      </> : <>
        <circle className={styles.schematicMain} cx="48" cy="34" r="20" />
        <circle className={styles.schematicRing} cx="48" cy="34" r="14" />
        <circle className={styles.schematicNode} cx="39" cy="29" r="3" /><circle className={styles.schematicNode} cx="54" cy="25" r="2.5" /><circle className={styles.schematicNode} cx="56" cy="40" r="3.5" /><circle className={styles.schematicNode} cx="42" cy="43" r="2" />
      </>}
    </svg>
  }

  return <svg className={styles.schematic} viewBox="0 0 96 68" aria-hidden="true">
    {option === 'present' ? <><circle className={styles.schematicSoft} cx="48" cy="34" r="28" /><circle className={styles.schematicRing} cx="48" cy="34" r="22" /></> : null}
    <circle className={styles.schematicMain} cx="48" cy="34" r="12" />
    <circle className={styles.schematicFill} cx="48" cy="34" r="7" />
  </svg>
}

function Question({ question, selected, setSelected, ui }) {
  const content = ui.questions[question]
  return <section className={styles.question} key={question}>
    <header><h1>{content.title}</h1><p>{content.text}</p></header>
    <div className={styles.options} data-count={OPTION_SETS[question].length} data-question={question}>
      {OPTION_SETS[question].map(key => <button type="button" key={key} className={selected === key ? styles.optionSelected : ''} onClick={() => setSelected(key)} aria-pressed={selected === key}>
        <i>{selected === key ? '✓' : ''}</i>
        {question === 'quality' ? <span className={styles.qualityOptionIcon} aria-hidden="true">{key === 'qualityYes' ? '✓' : '×'}</span> : <span className={styles.optionVisual}><OptionSchematic question={question} option={key}/></span>}
        <span className={styles.optionCopy}><strong>{ui.options[key][0]}</strong><small>{ui.options[key][1]}</small></span>
      </button>)}
    </div>
    {content.help ? <p className={styles.questionHelp}>{content.help}</p> : null}
  </section>
}

const CATEGORY_RANGES = { low: '≤ 2%', intermediate: '> 2% – < 95%', high: '≥ 95%' }

function ResultPanel({ score, risk, history, ui, adcRefinement, showAdcGate, onAddAdc, onCloseAdc, onCompleteAdc, lang }) {
  const [adcDeclined, setAdcDeclined] = useState(false)
  const scorePosition = `${((score - 1) / 10) * 100}%`
  const adcResult = adcRefinement ? ui.adcResult[adcRefinement.relation] : null
  return <section className={styles.resultPanel} id="score-result" data-risk={risk.key}>
    <div className={styles.resultHero}>
      <header className={styles.scoreHeading}><span>{ui.result}</span><h1>Kaiser Score {score}</h1></header>
      <div className={styles.riskTrack} aria-hidden="true">
        <div className={styles.gradientArrow}>
          <span className={styles.scoreMarker} style={{ '--score-position': scorePosition }}><small>KAISER</small><b>{score}</b></span>
        </div>
        <div className={styles.scaleNumbers}>
          {Array.from({ length: 11 }, (_, index) => index + 1).map(value => <span key={value} className={value === score ? styles.scaleNumberActive : ''}>{value}</span>)}
        </div>
        <div className={styles.probabilityLegend}><span>{ui.low}</span><span>{ui.intermediate}</span><span>{ui.high}</span></div>
      </div>
      <div className={styles.resultClassification}>
        <span>{ui.corresponds}</span>
        <strong>{risk.label}</strong>
        <p className={styles.mappingContext}>{ui.contextReminder}</p>
        <p className={styles.mappingDescription}>{ui.mappingDescription[risk.key]}</p>
        <div className={styles.categoryRange}><small>{ui.categoryRange}</small><b>{CATEGORY_RANGES[risk.key]}</b></div>
      </div>
      {risk.key === 'intermediate' ? <div className={styles.adcCard}>
        {showAdcGate ? <Birads4AdcGate lang={lang} initialValue={adcRefinement?.adc} onComplete={onCompleteAdc} onBack={onCloseAdc}/> : adcResult ? <section className={styles.adcResult} id="adc-result" aria-labelledby="adc-result-title">
          <h2 id="adc-result-title">{adcResult[0]}</h2>
          <p>{adcResult[1]}{adcRefinement.relation !== 'below' ? ` ${ui.adcException}` : ''}</p>
          <a href={CLAUSER_URL} target="_blank" rel="noreferrer">{ui.adcSource} ↗</a>
          <p className={styles.adcWarning}>{ui.adcCaution}</p>
          <button className={styles.adcChoice} type="button" onClick={onAddAdc}>{ui.editAdc}</button>
        </section> : <section className={styles.adcPrompt} aria-labelledby="adc-prompt-title">
          <span>{ui.optionalADC}</span>
          <h2 id="adc-prompt-title">{ui.addAdc}</h2>
          <div>
            <button className={styles.adcChoice} type="button" aria-pressed={adcDeclined} onClick={() => setAdcDeclined(true)}>{ui.no}</button>
            <button className={styles.adcChoice} type="button" onClick={() => { setAdcDeclined(false); onAddAdc() }}>{ui.yes}</button>
          </div>
        </section>}
      </div> : null}
      <details className={styles.decisionPath}>
        <summary>{ui.path}</summary>
        <ol>{history.map(({ key, value }) => <li key={key}><strong>{ui.pathLabels[key]}</strong> · {ui.options[value][1]}</li>)}</ol>
        <p><strong>Kaiser Score {score}</strong> · {ui.corresponds}: {risk.label}</p>
        <p>{ui.contextReminder}</p>
      </details>
    </div>
  </section>
}

function QualityNotice({ ui }) {
  return <section className={styles.qualityNotice}><span aria-hidden="true">!</span><h1>{ui.qualityStop}</h1><p>{ui.qualityStopText}</p></section>
}

export default function KaiserScorePage() {
  const { lang, setLang } = useLanguage()
  const { toggleTheme } = useTheme()
  const activeLang = lang === 'en' ? 'en' : 'de'
  const ui = COPY[activeLang]
  const [answers, setAnswers] = useState({})
  const [history, setHistory] = useState([])
  const [selected, setSelected] = useState(null)
  const [adcRefinement, setAdcRefinement] = useState(null)
  const [showAdcGate, setShowAdcGate] = useState(false)
  const analytics = useCalculatorAnalytics('kaiser-score')
  const resolution = useMemo(() => resolvePath(answers), [answers])
  const score = resolution.score || null
  const current = resolution.question || null
  const qualityIssue = Boolean(resolution.qualityIssue)
  const risk = scoreReference(score)
  const needsAdcGate = Boolean(score && risk?.key === 'intermediate' && showAdcGate)

  useEffect(() => {
    if (!adcRefinement) return
    document.getElementById('adc-result')?.scrollIntoView({ block: 'start' })
  }, [adcRefinement])

  useEffect(() => {
    if (score || qualityIssue) analytics.complete()
  }, [analytics.complete, qualityIssue, score])

  const commitAnswer = () => {
    if (!current || !selected) return
    analytics.start()
    setAnswers(value => ({ ...value, [current]: selected }))
    setHistory(value => [...value, { key: current, value: selected }])
    setSelected(null)
    setAdcRefinement(null)
    setShowAdcGate(false)
  }
  const goBackKaiser = () => {
    if (!history.length) return
    const previous = history[history.length - 1]
    setAnswers(value => { const next = { ...value }; delete next[previous.key]; return next })
    setHistory(value => value.slice(0, -1))
    setSelected(previous.value)
    setAdcRefinement(null)
    setShowAdcGate(false)
  }
  const goBack = () => {
    if (showAdcGate) { setShowAdcGate(false); return }
    if (adcRefinement) { setAdcRefinement(null); return }
    goBackKaiser()
  }
  const restart = () => { analytics.restart(); setAnswers({}); setHistory([]); setSelected(null); setAdcRefinement(null); setShowAdcGate(false) }
  const completeAdc = data => { setAdcRefinement(data); setShowAdcGate(false) }

  return <main className={styles.page} lang={activeLang} dir="ltr">
    <header className={styles.topbar}>
      <Link href="/kaiser-score" className={styles.brand}>
        <Image src="/kaiser-score/kaiser-score-icon-192.png" alt="" width={42} height={42} priority/>
        <span>{ui.brand}</span>
      </Link>
      <nav>
        <button type="button" className={styles.themeToggle} onClick={toggleTheme} aria-label={ui.theme}><ThemeIcons/></button>
        <div className={styles.languages}>{['de','en'].map(code => <button type="button" key={code} onClick={() => setLang(code)} className={activeLang === code ? styles.langActive : ''} aria-pressed={activeLang === code}>{code.toUpperCase()}</button>)}</div>
      </nav>
    </header>
    <div className={styles.shell}>
      <section className={styles.workspace}>
        <div className={styles.intro}><h2>{ui.hero.map((line, index) => <span key={line}>{index === 1 ? <>{line.replace(ui.heroScore, '')}<em>{ui.heroScore}</em></> : line}</span>)}</h2></div>
        {current ? <Question question={current} selected={selected} setSelected={setSelected} ui={ui}/> : score ? <ResultPanel score={score} risk={risk} history={history} ui={ui} adcRefinement={adcRefinement} showAdcGate={needsAdcGate} onAddAdc={() => setShowAdcGate(true)} onCloseAdc={() => setShowAdcGate(false)} onCompleteAdc={completeAdc} lang={activeLang}/> : <QualityNotice ui={ui}/>}
        {!needsAdcGate ? <footer className={`${styles.actions} ${score || qualityIssue ? styles.actionsComplete : ''}`}>
          <button type="button" className={styles.backButton} onClick={goBack} disabled={!history.length}><ArrowIcon reverse/>{ui.back}</button>
          {current ? <button type="button" className={styles.nextButton} onClick={commitAnswer} disabled={!selected}>{ui.continue}<ArrowIcon/></button> : <button type="button" className={styles.nextButton} onClick={restart}>{ui.restart}<ArrowIcon/></button>}
        </footer> : null}
      </section>
      <aside className={styles.visualStage} aria-hidden="true">
        <div className={styles.anatomyVisual}/>
      </aside>
    </div>
    <footer className={styles.disclaimer}><span>i</span><p>{ui.disclaimer}</p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5990997/" target="_blank" rel="noreferrer">{ui.source} ↗</a><a href={CLAUSER_URL} target="_blank" rel="noreferrer">{ui.adcSource} ↗</a><small><Link href="/">{ui.by} <strong>RadYar</strong></Link> · {ui.developed}</small></footer>
  </main>
}
