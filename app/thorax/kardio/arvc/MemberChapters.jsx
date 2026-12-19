'use client'

import { Comparison } from './ArvcBasics'
import { LessonSection } from '@/components/lesson-template/StandardLessonShell'
import { SECTIONS } from './lessonContent'
import { localizeArvcTree } from './lessonTranslations'
import { MrtOverview, Note } from './LessonVisuals'
import { TeachingGroup, TeachingGroups } from '@/components/lesson-template/InteractiveTeachingGroups'
import { useLanguage } from '@/providers/LanguageProvider'
import CaseAtlas from './CaseAtlas'
import CriteriaOverview from './CriteriaLab'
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
  mrt: MrtChapter,
  kriterien: CriteriaOverview,
  differenzialdiagnosen: Differentials,
  bilder: CaseAtlas,
}

export default function MemberChapters() {
  return SECTIONS.slice(1).map(({ id }) => {
    const Content = CONTENT[id]
    return <LessonSection key={id} id={id} bodyClassName={styles.chapterBody}><Content /></LessonSection>
  })
}
