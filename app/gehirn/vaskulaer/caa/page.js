'use client'

import CAAReader from '@/components/caa-reader/CAAReader'
import { CAATermList } from '@/components/CAAPoints'
import CAAFoundations, { Icon, Note, Paragraphs } from './CAAFoundations'

import Image from 'next/image'
import { useState } from 'react'
import { CT } from '@/data/caaCT'
import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import CAACaseGallery from '@/components/CAACaseGallery';
import LessonTakeHome from '@/components/LessonTakeHome';
import { Tabs, PatternExplorer, MarkerAtlas, WhiteMatterMarkers, BostonCountingGuide, BostonCategories } from '@/components/CAALearningTools';
import { ClinicalExplorer, DifferentialComparison } from '@/components/CAAContentExplorers';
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
function TeachingList({ items, lang }) {
  return <dl className={styles.teachingList}>{items.map((item, index) => <div key={index}>
    <dt>{pick(item.title, lang)}</dt>
    <dd><Paragraphs values={item.paragraphs} lang={lang} /></dd>
  </div>)}</dl>;
}
function Comparison({ items, lang }) {
  return <div className={styles.balance}>
    {items.map(({ title, facts }) => <section key={title.de}>
      <h4>{pick(title, lang)}</h4>
      <CAATermList items={facts} lang={lang} />
    </section>)}
  </div>
}

function CTAtlas({ lang }) {
  const [selected, setSelected] = useState(0)
  const tabs = [
    L('Ausläufer', 'Projections', 'زوائد'),
    L('Ebenen', 'Planes', 'نماها'),
    L('Subarachnoidalraum', 'Subarachnoid space', 'فضای زیرعنکبوتیه'),
  ]
  return <div className={styles.ctAtlas} data-learning-tool="ct">
    <Tabs items={tabs} lang={lang} value={selected} onChange={setSelected} label={CT.assessment} id="ct-examples" />
    <div role="tabpanel" id="ct-examples-panel" aria-labelledby={`ct-examples-tab-${selected}`}>
      {CT.images.map(({ figure, width, height, title, caption }, index) => {
        const number = String(figure).padStart(3, '0')
        return <figure key={figure} className={styles.ctExample} hidden={selected !== index}>
          <div className={styles.film}>
            <Image src={`/educational/caa-ct/g${number}.jpg`} width={width} height={height} alt={pick(title, lang)} sizes="(max-width: 720px) 90vw, 600px" />
          </div>
          <figcaption>
            <h4>{pick(title, lang)}</h4>
            <p>{pick(caption, lang)}</p>
            <small dir="ltr">
              <a href={`https://pmc.ncbi.nlm.nih.gov/articles/PMC11592298/#biomolecules-14-01459-f${number}`} target="_blank" rel="noopener noreferrer">Jensen-Kondering et al. · Fig. {figure}</a>
              {' · '}<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>
            </small>
          </figcaption>
        </figure>
      })}
    </div>
  </div>
}

function ChapterContent({ id, lang }) {
  const c = value => pick(value, lang);
  if (id === 'grundlagen') return <CAAFoundations lang={lang} />;
  if (id === 'ct-edinburgh') return <>
    <p className={reference.lead}>{c(CT.intro)}</p>
    <TeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'}>
      <TeachingGroup id="caa-ct-signs" title={c(CT.assessment)}>
        <Paragraphs values={[CT.survey]} lang={lang} />
        <CTAtlas lang={lang} />
      </TeachingGroup>
      <TeachingGroup id="caa-edinburgh" title={c(CT.scale)} tone="secondary">
        <Paragraphs values={[CT.method]} lang={lang} />
        <dl className={styles.levels}>
          {CT.levels.map(({title, paragraphs}, index) => <div key={index}>
            <dt><span>{index.toLocaleString(lang)}</span>{c(title)}</dt>
            <dd>{c(paragraphs[0])}</dd>
          </div>)}
        </dl>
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
        <Comparison items={COPY.surfaceTiming} lang={lang} />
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
        <Paragraphs values={[COPY.anticoagIntro]} lang={lang} />
        <Comparison items={COPY.anticoag} lang={lang} />
        <Note lang={lang}><Paragraphs values={[COPY.anticoagKey]} lang={lang} /></Note>
      </TeachingGroup>
    </TeachingGroups>
  </>;
  if (id === 'differenzial') return <>
    <p className={reference.lead}>{c(COPY.ddIntro)}</p>
    <TeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'}>
      <TeachingGroup id="caa-mimics" title={c(COPY.mimicTitle)}>
        <div className={styles.mimics}><TeachingList items={COPY.mimics} lang={lang} /></div>
      </TeachingGroup>
    </TeachingGroups>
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
    lessonId="caa" Reader={CAAReader} lang={lang} className={styles.page}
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
