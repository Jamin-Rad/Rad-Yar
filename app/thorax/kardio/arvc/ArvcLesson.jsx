'use client'

import Definition, { Comparison } from './ArvcBasics'

import LessonTakeHome from '@/components/LessonTakeHome'
import { TeachingGroup, TeachingGroups } from '@/components/lesson-template/InteractiveTeachingGroups'
import StandardLessonShell, { LessonSection, LessonSources } from '@/components/lesson-template/StandardLessonShell'
import { useLanguage } from '@/providers/LanguageProvider'
import CaseAtlas from './CaseAtlas'
import CriteriaOverview from './CriteriaLab'
import { Icon, Note, MrtOverview } from './LessonVisuals'
import { CASES, SECTIONS, SOURCES, TAKE_HOME } from './lessonContent'
import { arvcText, localizeArvcTree } from './lessonTranslations'
import styles from './page.module.css'

function Differentials() {
  const { lang: _arvcLang } = useLanguage()

  return localizeArvcTree(<>
    <p className={styles.lead}>Ein vergrößerter rechter Ventrikel oder ein nichtischämisches LGE kann mehrere Ursachen haben. Für die Einordnung zählen <strong>Wandbewegung, Kammerfunktion, Narbenmuster und klinischer Kontext.</strong></p>
    <Comparison id="mimics" title="Worauf kommt es bei der Abgrenzung an?" tone="secondary" rows={[
      ['Sportherz', [
        'Ausdauertraining kann beide Ventrikel vergrößern.',
        'Vergleiche die Größe und Funktion beider Kammern. Achte besonders auf regionale Wandbewegungsstörungen und das LGE-Muster.',
      ]],
      ['Myokarditis', [
        'Ein nichtischämisches LGE im linken Ventrikel kann bei Myokarditis und ACM ähnlich aussehen.',
        'Ordne akute Beschwerden, Troponin, myokardiales Ödem und Verlauf gemeinsam ein. Auch eine ACM kann mit entzündungsähnlichen Episoden einhergehen.',
      ]],
      ['Kardiale Sarkoidose', [
        'Auch kardiale Sarkoidose kann nichtischämische Narben und ventrikuläre Arrhythmien verursachen.',
        'Achte auf die Verteilung des LGE, auf Leitungsstörungen und auf Hinweise für eine Sarkoidose außerhalb des Herzens.',
      ]],
      ['Druck- oder Volumenbelastung des RV', [
        'Pulmonale Hypertonie kann den rechten Ventrikel druckbelasten. Ein Links-rechts-Shunt kann ihn volumenbelasten.',
        'Bei einer RV-Dilatation gezielt nach Ursachen für eine Druck- oder Volumenbelastung suchen.',
      ]],
      ['Artefakte oder frühere Ablation', [
        'Bewegung aus der Schichtebene, Arrhythmien und Partialvolumeneffekte können einen auffälligen Befund vortäuschen.',
        'Eine frühere Ablation kann selbst eine Narbe hinterlassen. Gleiche die Lage des LGE mit der Eingriffsvorgeschichte ab.',
      ]],
    ]}/>
    <Note title="Cave · Drei Dinge nicht gleichsetzen" caution>
      <ul className={styles.caveList}>
        <li>Ein vergrößerter RV allein belegt keine ARVC.</li>
        <li>Eine späte Kontrastmittelanreicherung im Myokard allein belegt keine ACM.</li>
        <li>Auch ohne nachweisbare späte Kontrastmittelanreicherung im Myokard ist eine ARVC möglich.</li>
      </ul>
    </Note>
  </>, _arvcLang)
}

function MrtChapter() {
  const { lang } = useLanguage()
  return localizeArvcTree(<>
    <MrtOverview/>
    <hr className={styles.mriCaseDivider}/>
    <TeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'}>
      <TeachingGroup id="arvc-mri-cases" title="MRT-Beispiele">
        <div className={styles.criteriaLesson}><CaseAtlas/></div>
      </TeachingGroup>
    </TeachingGroups>
  </>, lang)
}

const CONTENT = {
  definition: Definition,
  mrt: MrtChapter,
  kriterien: CriteriaOverview,
  differenzialdiagnosen: Differentials,
  bilder: CaseAtlas,
}
const HASH_ALIASES = { bilder: 'mrt', muster: 'mrt', tfc: 'kriterien', padua: 'kriterien', merksaetze: 'take-home' }
const THEME = {
  backgroundImage: '/andarun-galaxy-v3.png',
  accent: '#187e9a',
  accentStrong: '#165470',
  accentSoft: '#e0eff5',
  secondary: '#cbb080',
  secondaryStrong: '#80571f',
  heroBase: '#102435',
}
const HERO = '/educational/lesson-design/thorax--kardio--arvc-heart.webp'
const renderIcon = name => <Icon name={name}/>
const SUMMARY = { de: 'Take Home Message', en: 'Take Home Message', fa: 'پیام نهایی' }
const LOCAL_SECTIONS = Object.fromEntries(Object.entries(SUMMARY).map(([lang, label]) => [lang, [
  ...SECTIONS.map(section => ({ ...section, label: arvcText(section.title, lang) })),
  { id: 'take-home', label, icon: 'spark', emphasis: true },
]]))

function ArvcSources({ lang }) {
  const t = value => arvcText(value, lang)
  const items = [
    ...SOURCES.map(source => ({ href: source.url, title: source.label, citation: t(source.title) })),
    ...CASES.filter(item => item.id !== '95633').map(item => ({
      href: item.url,
      tag: 'Radiopaedia',
      title: `rID ${item.id} · ${item.creator}`,
      citation: t(item.title),
    })),
  ]
  return <div>
    <LessonSources lang={lang} title={t('Quellen & Bildnachweise')} items={items}
      note={t('Die MRT-Bilder und das Cine sind Originalaufnahmen. Einblendbare Orientierungspunkte von RadYar liegen separat über den unveränderten Bildern.')} />
  </div>
}

export default function ArvcLesson() {
  const { lang } = useLanguage()
  const t = value => arvcText(value, lang)
  const title = t('Arrhythmogene Kardiomyopathie')
  const localPath = href => lang === 'de' ? href : `${href}?lang=${lang}`
  return <StandardLessonShell
    lessonId="arvc-de-v4"
    heroLessonId="/thorax/kardio/arvc"
    lang={lang}
    title={title}
    author="Dr. Zia"
    className={styles.page}
    breadcrumbs={[{ label: 'RadYar', href: localPath('/') }, { label: t('Thorax'), href: localPath('/lernen/thorax') }, { label: 'ACM / ARVC' }]}
    actions={{
      mcq: { label: t('MCQ starten'), href: '/ueben/quiz?fach=thorax&n=18&themen=arvc', trailingIcon: 'arrow' },
      flashcards: { label: t('Flashcards'), href: '/flashcards/arvc' },
    }}
    learningPathLinks={[{ label: t('ACM-Rechner'), href: localPath('/padua-rechner'), icon: 'chart' }]}
    sections={LOCAL_SECTIONS[lang] || LOCAL_SECTIONS.de}
    renderIcon={renderIcon}
    theme={THEME}
    heroImageSrc={HERO}
    heroImageAlt={t('Schematische Illustration der arrhythmogenen Kardiomyopathie')}
    syncHashNavigation
    hashAliases={HASH_ALIASES}
    sources={<ArvcSources lang={lang}/>}
  >
    {SECTIONS.map(({ id }) => {
      const Content = CONTENT[id]
      return <LessonSection key={id} id={id} bodyClassName={styles.chapterBody}><Content/></LessonSection>
    })}
    <LessonSection id="take-home">
      <LessonTakeHome points={TAKE_HOME} lang={lang} idPrefix="acm-takehome"/>
    </LessonSection>
  </StandardLessonShell>
}
