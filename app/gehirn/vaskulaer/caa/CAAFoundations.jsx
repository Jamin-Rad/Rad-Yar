'use client'

import { CAA_FOUNDATIONS as COPY } from '@/data/caaFoundations'
import { VesselExplorer } from '@/components/CAALearningTools'
import { AssociationExplorer, BackgroundExplorer } from '@/components/CAAContentExplorers'
import { TeachingGroup, TeachingGroups } from '@/components/lesson-template/InteractiveTeachingGroups'
import reference from '@/components/LessonTemplate.module.css'
import styles from './page.module.css'

const pick = (value, lang) => typeof value === 'string' ? value : value[lang] || value.de
export function Icon({
  name
}) {
  const paths = {
    brain: <><path d="M12 5a3.5 3.5 0 0 0-6 2 4 4 0 0 0-2 7 4 4 0 0 0 7 4V6M12 5a3.5 3.5 0 0 1 6 2 4 4 0 0 1 2 7 4 4 0 0 1-7 4V6" /><path d="M6 10h3M15 10h3M7 15l2-1M17 15l-2-1" /></>,
    ct: <><circle cx="12" cy="11" r="9"/><circle cx="12" cy="11" r="5"/><path d="M5 21h14M9 15h6"/></>,
    scan: <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5M10.5 7v7M7 10.5h7" /></>,
    vessel: <path d="M12 21V11L7 6V3M12 11l5-5V3M9 15l-4 4M15 15l4 4" />,
    clinical: <path d="M3 12h4l3-7 4 14 3-7h4" />,
    chart: <path d="M4 20V10M10 20V4M16 20v-7M2 20h20" />,
    case: <path d="M6 4h12v17H6zM9 4V2h6v2M9 9h6M9 13h6M9 17h4" />,
    quiz: <><rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M7.2 9.1a2 2 0 1 1 2.8 1.8c-.9.4-1.4.9-1.4 1.8"/><circle cx="8.6" cy="16" r=".55" fill="currentColor" stroke="none"/><path d="M13.5 8.5h3.5M13.5 12h3.5M13.5 15.5h2.5"/></>,
    flashcards: <><rect x="7" y="5" width="13" height="15" rx="2"/><path d="M7 18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/><path d="M10 9h7M10 13h5"/></>,
    spark: <><path d="M12 2l1.5 5.1L19 9l-5.5 1.9L12 16l-1.5-5.1L5 9l5.5-1.9z"/><path d="m18.5 15 .8 2.7L22 18.5l-2.7.8-.8 2.7-.8-2.7-2.7-.8 2.7-.8z"/></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m7 12 3 3 7-7" /></>,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
    warning: <path d="m12 3 10 18H2zM12 9v5M12 17v1" />
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
export function Note({
  warning,
  lang,
  children
}) {
  return <aside className={warning ? reference.warning : reference.rememberNote}><span className={reference.calloutLabel}><Icon name={warning ? 'warning' : 'spark'} />{pick(warning ? COPY.warning : COPY.key, lang)}</span><div className={reference.calloutBody}>{children}</div></aside>;
}
export function Paragraphs({ values, lang, lead = false }) {
  return values.map((value, index) => <p key={index} className={lead && index === 0 ? reference.lead : styles.paragraph}>{pick(value, lang)}</p>);
}
export default function CAAFoundations({ lang }) {
  const c = value => pick(value, lang)
  return <div className={styles.foundations}><TeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'}>
    <TeachingGroup id="caa-pathology" title={c(COPY.pathologyTitle)}>
      <div className={styles.foundationBody}>
        <Paragraphs values={[COPY.basics[0]]} lang={lang} />
        <Note warning lang={lang}><Paragraphs values={[COPY.systemicWarning]} lang={lang} /></Note>
        <VesselExplorer lang={lang} headingLevel="h4" description={COPY.basics[1]} />
        <AssociationExplorer title={COPY.associationsTitle} items={COPY.associations} lang={lang} />
        <Note lang={lang}><Paragraphs values={[COPY.amyloid[0]]} lang={lang} /><ul className={styles.amyloidLocations}>{COPY.amyloid.slice(1).map((location, index) => <li key={index}>{c(location)}</li>)}</ul></Note>
        <p className={styles.ariaNote}><bdi>ARIA</bdi>{c(COPY.aria)}</p>
      </div>
    </TeachingGroup>
    <TeachingGroup id="caa-frequency" title={c(COPY.backgroundTitle)} tone="secondary">
      <div className={styles.foundationBody}><BackgroundExplorer title={COPY.backgroundTitle} items={COPY.background} lang={lang} showTitle={false} /></div>
    </TeachingGroup>
  </TeachingGroups></div>;
}
