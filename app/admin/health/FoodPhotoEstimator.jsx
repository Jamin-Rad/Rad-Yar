'use client'

import { useEffect, useRef, useState } from 'react'
import { alignPhotoRange, normalizePhotoMeal, PHOTO_NUTRIENTS, scalePhotoItem } from '../../../utils/foodPhotoMeals'
import { HealthIcon } from './HealthTodayOverview'
import styles from './FoodPhotoEstimator.module.css'

const fields = [['g', 'Menge', 'g'], ['kcal', 'Kalorien', 'kcal'], ['protein', 'Protein', 'g'], ['carbs', 'Kohlenhydrate', 'g'], ['fat', 'Fett', 'g'], ['sugar', 'davon Zucker', 'g']]

export default function FoodPhotoEstimator({ initialMeal, onConfirm, onClose }) {
  const [draft, setDraft] = useState({ ...initialMeal, confirmed: false })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const dialogRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const confirmedRef = useRef(false)
  onCloseRef.current = onClose

  useEffect(() => {
    const previousFocus = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()
    const keydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); onCloseRef.current(); return }
      if (event.key !== 'Tab') return
      const elements = [...dialogRef.current.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), a[href], summary')].filter(element => element.getClientRects().length)
      const first = elements[0], last = elements.at(-1)
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialogRef.current)) { event.preventDefault(); first?.focus() }
    }
    document.addEventListener('keydown', keydown)
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', keydown); if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus() }
  }, [])

  const updateItem = (index, field, raw) => {
    setDraft(previous => {
      const value = field === 'name' ? raw : raw === '' ? '' : Number(raw)
      const items = previous.items.map((item, i) => i !== index ? item : field === 'g' && typeof value === 'number' && value > 0 ? scalePhotoItem(item, value) : { ...item, [field]: value })
      return alignPhotoRange(previous, items)
    })
  }
  const portion = factor => setDraft(previous => alignPhotoRange(previous, previous.items.map(item => scalePhotoItem(item, item.g * factor))))
  let validation = '', validMeal = null
  try { validMeal = normalizePhotoMeal({ ...draft, confirmed: true }, true) } catch (failure) { validation = failure.message }
  const total = draft.items.reduce((sum, item) => sum + Number(item.kcal || 0), 0) || 0
  const confirm = async () => {
    if (!validMeal || confirmedRef.current) return
    confirmedRef.current = true; setSubmitting(true); setError('')
    try { await onConfirm(validMeal) }
    catch (failure) { confirmedRef.current = false; setSubmitting(false); setError(failure.message || 'Die Mahlzeit konnte nicht übernommen werden.') }
  }

  const totals = Object.fromEntries(PHOTO_NUTRIENTS.map(key => [key, draft.items.reduce((sum, item) => sum + Number(item[key] || 0), 0) || 0]))
  const numberField = (item, index, key, label, unit) => <label key={key}>{label}<div className={styles.numberInput}><input aria-label={`${label} Lebensmittel ${index + 1}`} type="number" inputMode="decimal" min={key === 'g' ? .1 : 0} max={key === 'g' ? 5000 : key === 'kcal' ? 10000 : 2000} step="0.1" value={item[key]} onChange={event => updateItem(index, key, event.target.value)} /><span>{unit}</span></div></label>
  return <div className={styles.backdrop} onClick={event => { if (event.target === event.currentTarget && !submitting) onClose() }}>
    <section ref={dialogRef} tabIndex={-1} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="food-photo-title" dir="ltr" lang="de">
      <header className={styles.header}><h2 id="food-photo-title">Mahlzeit prüfen</h2><button type="button" onClick={onClose} disabled={submitting} aria-label="Mahlzeit schließen"><HealthIcon name="close" /></button></header>
      <div className={styles.body}>
        <div className={styles.mealHeading}>
          <label className={styles.description}>Name der Mahlzeit<input value={draft.title} maxLength={120} onChange={event => setDraft(previous => ({ ...previous, title: event.target.value }))} /></label>
        </div>
        <p className={styles.hint}>Nur bestätigte Werte werden eingetragen.</p>
        <div className={styles.estimate}><strong>{Math.round(total)} <small>kcal</small></strong><span>Schätzung · {draft.kcalMin}–{draft.kcalMax} kcal</span></div>
        <div className={styles.nutrients}>{[['protein', 'Protein'], ['carbs', 'Kohlenhydrate'], ['fat', 'Fett']].map(([key, label]) => <div key={key}><span>{label}</span><strong>{Math.round(totals[key] * 10) / 10} g</strong></div>)}</div>
        <div className={styles.portions}><button type="button" onClick={() => portion(.5)}>½ Portion</button><button type="button" onClick={() => portion(2)}>Doppelt</button></div>
        <div className={styles.items}>
          {draft.items.map((item, index) => <fieldset className={styles.item} key={index}>
            <legend className={styles.srOnly}>Lebensmittel {index + 1}</legend>
            <div className={styles.itemHeading}>
              <label className={styles.itemName}><span className={styles.srOnly}>Name Lebensmittel {index + 1}</span><input aria-label={`Name Lebensmittel ${index + 1}`} value={item.name} maxLength={120} onChange={event => updateItem(index, 'name', event.target.value)} /><small>{Number(item.kcal) || 0} kcal</small></label>
              {numberField(item, index, 'g', 'Menge', 'g')}
              <button type="button" aria-label={`Lebensmittel ${index + 1} entfernen`} onClick={() => setDraft(previous => alignPhotoRange(previous, previous.items.filter((_, i) => i !== index)))}><HealthIcon name="trash" /></button>
            </div>
            <details className={styles.details}><summary>Nährwerte bearbeiten</summary><div className={styles.fields}>{fields.filter(([key]) => key !== 'g').map(([key, label, unit]) => numberField(item, index, key, label, unit))}</div></details>
          </fieldset>)}
        </div>
        {draft.items.length < 12 && <button className={styles.addItem} type="button" onClick={() => setDraft(previous => ({ ...previous, items: [...previous.items, { name: '', g: 100, ...Object.fromEntries(PHOTO_NUTRIENTS.map(key => [key, 0])) }] }))}>+ Zutat ergänzen</button>}
        <details className={styles.estimationDetails}><summary>Details zur Schätzung</summary><p>{draft.confidence === 'low' ? 'Hohe' : 'Mittlere'} Unsicherheit. Gewicht, Öl und Zutaten sind aus einem Foto nicht sicher bestimmbar.</p>{draft.assumptions.length > 0 && <ul>{draft.assumptions.map((value, index) => <li key={index}>{value}</li>)}</ul>}<p>Das ursprüngliche Foto wird nicht gespeichert.</p></details>
        <p className={styles.hint}>Mengen bitte prüfen. Nicht für Medikamenten- oder Insulindosen.</p>
        {validation && <p role="alert" className={styles.warning}>{validation}</p>}
        {error && <p role="alert" className={styles.error}>{error}</p>}
      </div>
      <footer className={styles.footer}><button type="button" className={styles.cancel} onClick={onClose} disabled={submitting}>Abbrechen</button><button type="button" className={styles.primary} onClick={confirm} disabled={!validMeal || submitting}>{submitting ? 'Wird übernommen…' : 'Bestätigen & eintragen'}</button></footer>
    </section>
  </div>
}
