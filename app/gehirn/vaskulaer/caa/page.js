'use client';

import Image from 'next/image'
import { CT } from '@/data/caaCT'
import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import CAACaseGallery from '@/components/CAACaseGallery';
import LessonTakeHome from '@/components/LessonTakeHome';
import { PatternExplorer, VesselExplorer, MarkerAtlas, WhiteMatterMarkers, BostonCountingGuide, BostonCategories } from '@/components/CAALearningTools';
import { AssociationExplorer, BackgroundExplorer, ClinicalExplorer, DifferentialComparison } from '@/components/CAAContentExplorers';
import Link from 'next/link';
import { TeachingGroup, TeachingGroups } from '@/components/lesson-template/InteractiveTeachingGroups';
import { useLanguage } from '@/providers/LanguageProvider';
import { migrateCAAProgress } from '@/lib/caaProgress.mjs';
import { CAA_CHAPTERS, CAA_COPY as COPY, CAA_SOURCES } from '@/data/caaLesson';
import reference from '@/components/LessonTemplate.module.css';
import styles from './page.module.css';
const pick = (value, lang) => typeof value === 'string' ? value : value[lang] || value.de;
const L = (de, en, fa) => ({
  de,
  en,
  fa
});
const PATH = '/gehirn/vaskulaer/caa';
const ALIASES = {
  'mrt-def': 'mrt-diagnostik',
  boston: 'mrt-diagnostik',
  pathophysio: 'grundlagen',
  lokalisation: 'grundlagen',
  befund: 'fallbeispiele',
  'caa-case-examples': 'fallbeispiele',
  'take-home': 'takehome'
};
const bostonHref = lang => `/rechner/boston-v2?lang=${lang}`;
function Icon({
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
function Note({
  warning,
  lang,
  children
}) {
  return <aside className={warning ? reference.warning : reference.rememberNote}><span className={reference.calloutLabel}><Icon name={warning ? 'warning' : 'spark'} />{pick(warning ? COPY.warning : COPY.key, lang)}</span><div className={reference.calloutBody}>{children}</div></aside>;
}
function Paragraphs({ values, lang, lead = false }) {
  return values.map((value, index) => <p key={index} className={lead && index === 0 ? reference.lead : styles.paragraph}>{pick(value, lang)}</p>);
}
function TeachingList({ items, lang }) {
  return <dl className={styles.teachingList}>{items.map((item, index) => <div key={index}>
    <dt>{pick(item.title, lang)}</dt>
    <dd><Paragraphs values={item.paragraphs} lang={lang} /></dd>
  </div>)}</dl>;
}
function ChapterContent({ id, lang }) {
  const c = value => pick(value, lang);
  if (id === 'grundlagen') return <TeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'}>
    <TeachingGroup id="caa-pathology" title={c(COPY.pathologyTitle)}>
      <div className={styles.foundationBody}>
        <Paragraphs values={[COPY.basics[0]]} lang={lang} />
        <Note warning lang={lang}><Paragraphs values={[COPY.systemicWarning]} lang={lang} /></Note>
        <VesselExplorer lang={lang} headingLevel="h4" description={COPY.basics[1]} />
        <AssociationExplorer title={COPY.associationsTitle} items={COPY.associations} lang={lang} />
        <Note lang={lang}><Paragraphs values={[COPY.amyloid[0]]} lang={lang} /><ul className={styles.amyloidLocations}>{COPY.amyloid.slice(1).map((location, index) => <li key={index}>{c(location)}</li>)}</ul></Note>
        <Paragraphs values={[COPY.aria]} lang={lang} />
      </div>
    </TeachingGroup>
    <TeachingGroup id="caa-frequency" title={c(COPY.backgroundTitle)} tone="secondary">
      <div className={styles.foundationBody}><BackgroundExplorer title={COPY.backgroundTitle} items={COPY.background} lang={lang} showTitle={false} /></div>
    </TeachingGroup>
  </TeachingGroups>;
  if (id === 'ct-edinburgh') return <>
    <p className={reference.lead}>{c(CT.intro)}</p>
    <TeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'}>
      <TeachingGroup id="caa-ct-signs" title={c(CT.assessment)}>
        <Paragraphs values={[CT.survey]} lang={lang} />
        {CT.images.map(({figure, width, height, title, caption}) => (
          <figure key={figure} className={styles.ctExample}>
            <Image src={`/educational/caa-ct/g${String(figure).padStart(3, '0')}.jpg`} width={width} height={height} alt={c(title)} sizes="(max-width: 720px) 90vw, 460px" />
            <figcaption>
              <h4 className={styles.diagnosticHeading}>{c(title)}</h4>
              <Paragraphs values={[caption]} lang={lang} />
              <a href={`https://pmc.ncbi.nlm.nih.gov/articles/PMC11592298/#biomolecules-14-01459-f${String(figure).padStart(3, '0')}`} target="_blank" rel="noopener noreferrer">Jensen-Kondering et al. · Fig. {figure}</a>
              {' · '}<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>
            </figcaption>
          </figure>
        ))}
      </TeachingGroup>
      <TeachingGroup id="caa-edinburgh" title={c(CT.scale)} tone="secondary">
        <Paragraphs values={[CT.method]} lang={lang} />
        <TeachingList items={CT.levels} lang={lang} />
        <Note warning lang={lang}><Paragraphs values={[CT.caveat]} lang={lang} /></Note>
      </TeachingGroup>
    </TeachingGroups>
  </>;
  if (id === 'mrt-diagnostik') return <TeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'}>
    <TeachingGroup id="caa-mri-findings" title={c(COPY.mriTitle)}>
      <div className={styles.diagnosticBody}>
        <Paragraphs values={COPY.markerIntro} lang={lang} />
        <section className={styles.sequenceOverview} aria-labelledby="caa-sequences-heading">
          <h4 id="caa-sequences-heading" className={styles.diagnosticHeading}>{c(COPY.sequencesTitle)}</h4>
          <TeachingList items={COPY.sequences} lang={lang} />
        </section>
        <MarkerAtlas copy={COPY} lang={lang} headingLevel="h4" headingClassName={styles.diagnosticHeading} />
        <TeachingList items={COPY.surfaceTiming} lang={lang} />
        <section className={styles.sequenceOverview} aria-labelledby="caa-wm-heading">
          <h4 id="caa-wm-heading" className={styles.diagnosticHeading}>{c(COPY.wmTitle)}</h4>
          <WhiteMatterMarkers items={COPY.wm} lang={lang} title={COPY.wmTitle} />
        </section>
      </div>
    </TeachingGroup>
    <TeachingGroup id="caa-boston" title={c(COPY.bostonTitle)} tone="secondary">
      <div className={styles.diagnosticBody}>
        <Paragraphs values={COPY.bostonIntro} lang={lang} />
        <section className={styles.sequenceOverview} aria-labelledby="caa-boston-prerequisites-heading">
          <h4 id="caa-boston-prerequisites-heading" className={`${styles.subheading} ${styles.diagnosticHeading}`}>{c(COPY.eligibilityTitle)}</h4>
          <TeachingList items={COPY.eligibility} lang={lang} />
          <Note warning lang={lang}><Paragraphs values={[COPY.deepWarning]} lang={lang} /></Note>
        </section>
        <section className={styles.sequenceOverview} aria-labelledby="caa-boston-categories-heading">
          <h4 id="caa-boston-categories-heading" className={`${styles.subheading} ${styles.diagnosticHeading}`}>{c(COPY.categoryTitle)}</h4>
          <BostonCategories copy={COPY} lang={lang} />
          <Note warning lang={lang}><Paragraphs values={COPY.pathology} lang={lang} /></Note>
        </section>
        <section className={styles.sequenceOverview} aria-labelledby="caa-boston-counting-heading">
          <h4 id="caa-boston-counting-heading" className={`${styles.subheading} ${styles.diagnosticHeading}`}>{c(COPY.countingGuideTitle)}</h4>
          <BostonCountingGuide copy={COPY} lang={lang} />
        </section>
        <Link className={styles.bostonCalculatorLink} href={bostonHref(lang)}>{c(L('Zum Boston-Rechner', 'Open Boston calculator', 'باز کردن محاسبه‌گر Boston'))}<Icon name="arrow" /></Link>
      </div>
    </TeachingGroup>
  </TeachingGroups>;
  if (id === 'fallbeispiele') return <CAACaseGallery lang={lang} showTitle={false} />;
  if (id === 'klinik') return <>
    <p className={reference.lead}>{c(COPY.clinicalIntro)}</p>
    <TeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'}>
      <TeachingGroup id="caa-acute" title={c(COPY.acuteTitle)}>
        <ClinicalExplorer title={COPY.acuteTitle} items={COPY.acute} kind="acute" lang={lang} showTitle={false} />
        <Note lang={lang}><Paragraphs values={COPY.tfne} lang={lang} /></Note>
      </TeachingGroup>
      <TeachingGroup id="caa-chronic" title={c(COPY.otherClinicalTitle)} tone="secondary">
        <ClinicalExplorer title={COPY.otherClinicalTitle} items={COPY.otherClinical} kind="other" lang={lang} showTitle={false} />
      </TeachingGroup>
      <TeachingGroup id="caa-anticoagulation" title={c(COPY.anticoagTitle)}>
        <Paragraphs values={COPY.anticoag} lang={lang} />
      </TeachingGroup>
    </TeachingGroups>
  </>;
  if (id === 'differenzial') return <>
    <p className={reference.lead}>{c(COPY.ddIntro)}</p>
    <h3 className={styles.diagnosticHeading}>{c(COPY.mimicTitle)}</h3>
    <TeachingList items={COPY.mimics} lang={lang} />
    <DifferentialComparison rows={COPY.ddRows} lang={lang} />
    <PatternExplorer lang={lang} />
    <Note warning lang={lang}><Paragraphs values={COPY.mixedWarning} lang={lang} /></Note>
  </>;
  return <LessonTakeHome points={COPY.takehome} lang={lang} idPrefix="caa-take-home" />;
}

export default function CAAPage() {
  const { lang } = useLanguage()
  const withLang = href => lang === 'de' ? href : `${href}${href.includes('?') ? '&' : '?'}lang=${lang}`;
  const c = value => pick(value, lang)
  return <ChapterLesson
    lessonId="caa" lang={lang} className={styles.page}
    title={c(COPY.title)} heroImageSrc="/educational/caa-hero-schematic.webp" heroImageAlt={c(L('Schema der CAA: oberflächliche Gefäße, lobäre Mikroblutungen und Amyloid in der Gefäßwand', 'CAA schematic: superficial vessels, lobar microbleeds and amyloid in the vessel wall', 'شماتیک CAA: عروق سطحی، میکروخونریزی‌های لوبار و رسوب آمیلوئید در دیواره رگ'))}
    subject={c(L('Kopf', 'Head', 'سر'))} subjectHref={withLang('/lernen/gehirn')}
    actions={{
      mcq: { label: 'MCQ', href: withLang(`/ueben/quiz?fach=gehirn&n=23&themen=caa&from=${encodeURIComponent(withLang(PATH))}`) },
      flashcards: { label: lang === 'fa' ? 'فلش‌کارت' : lang === 'en' ? 'Flashcards' : 'Karteikarten', href: withLang(`/flashcards/caa?mode=practice&from=${encodeURIComponent(withLang(PATH))}`) }
    }}
    hashAliases={ALIASES} migrateProgress={migrateCAAProgress}
    learningPathLinks={[
      { href: bostonHref(lang), label: c(L('Boston-Rechner', 'Boston calculator', 'محاسبه‌گر Boston')), icon: 'chart' },
    ]}
    chapters={CAA_CHAPTERS} renderIcon={name => <Icon name={name} />}
    renderChapter={chapter => <ChapterContent id={chapter.id} lang={lang} />}
    sources={<>{CAA_SOURCES.map(source => <a key={source.href} href={source.href} target="_blank" rel="noopener noreferrer">{source.label}</a>)}</>}
  />
}
