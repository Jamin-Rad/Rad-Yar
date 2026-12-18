'use client'

import InteractiveTeachingGroups from '@/components/lesson-template/InteractiveTeachingGroups'
import { L, pick } from './content'

const FOUNDATION_GROUPS=[
  {
    id:'systematic-assessment',
    title:L('Systematische Beurteilung','Systematic assessment','ارزیابی سیستماتیک'),
    intro:L('Vier Fragen strukturieren die Beurteilung. Wähle links einen Fokus; rechts erscheint die passende diagnostische Frage.','Four questions structure the assessment. Choose a focus on the left to see the matching diagnostic question.','چهار پرسش ارزیابی را ساختار می‌دهند. یک محور را در سمت چپ انتخاب کنید تا پرسش تشخیصی مرتبط در سمت راست نمایش داده شود.'),
    items:[
      {id:'particle-size',label:L('Partikelgröße','Particle size','اندازه ذرات'),category:L('Einzelpartikel','Individual particle','ذره منفرد'),question:L('Wie groß sind die einzelnen Verkalkungen?','How large are the individual calcifications?','هر کلسیفیکاسیون چه اندازه\u200cای دارد؟'),text:L('Größe hilft bei der Beschreibung, trennt aber allein nicht sicher zwischen benign und maligne.','Size helps with description but does not reliably separate benign from malignant findings on its own.','اندازه به توصیف کمک می\u200cکند، اما به\u200cتنهایی خوش\u200cخیم را از بدخیم جدا نمی\u200cکند.')},
      {id:'morphology',label:L('Morphologie','Morphology','مورفولوژی'),category:L('Form & Kontur','Shape & margin','شکل و حاشیه'),question:L('Wie sehen die einzelnen Kalkpartikel aus?','What do the individual particles look like?','ذرات کلسیفیکاسیون چه شکلی دارند؟'),text:L('Form, Kontur und Größenheterogenität bestimmen den morphologischen Verdacht.','Shape, margin and size heterogeneity determine morphological suspicion.','شکل، حاشیه و ناهمگونی اندازه میزان شک مورفولوژیک را تعیین می\u200cکند.')},
      {id:'distribution',label:L('Verteilungsmuster','Distribution pattern','الگوی توزیع'),category:L('Räumliche Anordnung','Spatial arrangement','آرایش فضایی'),question:L('Wie sind die Partikel innerhalb der Brust angeordnet?','How are the particles arranged within the breast?','ذرات در پستان چگونه چیده شده\u200cاند؟'),text:L('Lineare und segmentale Muster können auf einen duktalen Prozess hinweisen.','Linear and segmental patterns may indicate a ductal process.','الگوهای خطی و سگمنتال می\u200cتوانند نشان\u200cدهنده فرایند مجرایی باشند.')},
      {id:'extent',label:L('Ausdehnung','Extent','وسعت'),category:L('Gesamtareal','Total area','ناحیه کلی'),question:L('Wie groß ist das gesamte betroffene Kalkareal?','How large is the total calcification field?','کل ناحیه درگیر کلسیفیکاسیون چه اندازه\u200cای دارد؟'),text:L('Die Gesamtausdehnung ist für Risikoeinschätzung, DCIS-Ausdehnung und Therapieplanung relevant.','Overall extent matters for risk assessment, DCIS extent and treatment planning.','وسعت کلی برای ارزیابی خطر، وسعت DCIS و برنامه\u200cریزی درمان اهمیت دارد.')},
    ],
    noteTitle:L('Grundprinzip','Core principle','اصل پایه'),
    note:L('Kalk ist ein bildgebender Phänotyp und allein keine Diagnose. Verlauf, klinischer Kontext und Begleitbefunde gehören immer zur Gesamtbeurteilung.','Calcification is an imaging phenotype, not a diagnosis by itself. Evolution, clinical context and associated findings always belong in the overall assessment.','کلسیفیکاسیون یک فنوتیپ تصویربرداری است و به‌تنهایی تشخیص محسوب نمی‌شود. روند، زمینه بالینی و یافته‌های همراه همیشه باید در ارزیابی کلی لحاظ شوند.'),
  },
  {
    id:'technique',
    tone:'secondary',
    title:L('Technik','Technique','تکنیک'),
    intro:L('Mammographie und Tomosynthese beantworten unterschiedliche Teilfragen. Die Detailbeurteilung des Kalks bleibt eine Aufgabe gezielter 2D-Vergrößerungsaufnahmen.','Mammography and tomosynthesis answer different parts of the problem. Detailed calcification analysis remains the role of targeted 2D magnification views.','ماموگرافی و توموسنتز به بخش‌های متفاوت مسئله پاسخ می‌دهند. بررسی دقیق کلسیفیکاسیون همچنان بر عهده نماهای هدفمند بزرگ‌نمایی دوبعدی است.'),
    items:[
      {id:'mammography',label:L('Mammographie · MG','Mammography · MG','ماموگرافی · MG'),category:L('Detaildiagnostik','Detail assessment','ارزیابی جزئیات'),text:L('Gezielte 2D-Vergrößerungsaufnahmen zeigen Form, Kontur und Dichte der einzelnen Kalkpartikel und sind für die morphologische Einordnung zentral.','Targeted 2D magnification views show the shape, margin and density of individual particles and are central to morphological assessment.','نماهای هدفمند بزرگ‌نمایی دوبعدی شکل، حاشیه و دانسیته هر ذره را نشان می‌دهند و برای ارزیابی مورفولوژیک ضروری‌اند.')},
      {id:'tomosynthesis',label:L('Tomosynthese · DBT','Tomosynthesis · DBT','توموسنتز · DBT'),category:L('Lokalisation & Kontext','Localisation & context','محل و زمینه'),text:L('DBT ergänzt die räumliche Lokalisation und den Gewebekontext, ersetzt bei der Kalkabklärung jedoch keine Vergrößerungsaufnahmen.','DBT adds spatial localisation and tissue context but does not replace magnification views when assessing calcifications.','DBT محل فضایی و زمینه بافتی را تکمیل می‌کند، اما در ارزیابی کلسیفیکاسیون جایگزین نماهای بزرگ‌نمایی نمی‌شود.')},
    ],
  },
]
export default function CalcificationBasics({ lang }) {
  return <InteractiveTeachingGroups groups={FOUNDATION_GROUPS} resolve={value=>pick(value,lang)} direction={lang==='fa'?'rtl':'ltr'}/>
}
