import { L } from './lessonContent'
import seriesCatalog from './caseSeries.json'

const original = '/educational/demenzmuster/radiopaedia/'
const nph = '/normaldruckhydrozephalus/case-73685/'
const coronalT1 = L('Koronar · T1', 'Coronal · T1', 'کرونال · T1')
const sagittalT1 = L('Sagittal · T1', 'Sagittal · T1', 'ساژیتال · T1')
const axialFlair = L('Axial · FLAIR', 'Axial · FLAIR', 'اکسیال · FLAIR')
const axialT2 = L('Axial · T2', 'Axial · T2', 'اکسیال · T2')

function sliceView(label, caption, seriesKey) {
  const series = seriesCatalog[seriesKey]
  const frames = series.frames.map(file => original + file)
  return [label, frames[series.initialFrame], caption, { ...series, frames }]
}

export const license = 'https://creativecommons.org/licenses/by-nc-sa/3.0/'
export const caseUrl = id => `https://radiopaedia.org/cases/${id}`
export const studyUrl = item => `${caseUrl(item.id)}/studies/${item.study}?new_full_screen_viewer=true`

export const cases = [
  {
    id: '22196', study: '22226', author: 'Frank Gaillard',
    label: L('Mesiotemporal', 'Medial temporal', 'تمپورال داخلی'),
    history: L('70-jährige Frau mit progredientem Verlust des Kurzzeitgedächtnisses. Ältere und autobiografische Erinnerungen waren vergleichsweise gut erhalten.', 'A 70-year-old woman with progressive short-term memory loss. Remote and autobiographical memories were relatively preserved.', 'زن ۷۰ ساله با کاهش پیش‌روندهٔ حافظهٔ کوتاه‌مدت. خاطرات دور و زندگی شخصی نسبتاً حفظ شده بودند.'),
    views: [
      sliceView(coronalT1, L('Vergleiche die Höhe der Hippokampi direkt unter den Temporalhörnern. Blättere durch die Schichten auf Höhe des Mittelhirns und achte oberhalb der Hippokampi auf die Weite der Fissurae choroideae.', 'Compare hippocampal height just below the temporal horns. Browse the slices at the level of the midbrain and inspect the width of the choroidal fissures above the hippocampi.', 'ارتفاع هیپوکامپ‌ها را درست زیر شاخ‌های تمپورال مقایسه کنید. در برش‌های سطح میان‌مغز، به گشادی فیشورهای کوروئید در بالای هیپوکامپ‌ها توجه کنید.'), 'medial'),
      [axialFlair, original + '22196-axial-flair.jpeg', L('Prüfe die periventrikulären und tiefen Marklagerhyperintensitäten als separaten Begleitbefund.', 'Review periventricular and deep white matter hyperintensities as a separate accompanying finding.', 'هایپراینتنسیتی‌های پری‌ونتریکولار و عمقی را به‌عنوان یافتهٔ همراه جداگانه بررسی کنید.')],
    ],
    findings: [
      L('Bilaterale mesial-temporale Volumenminderung mit betonter Umgebung der Temporalhörner.', 'Bilateral medial temporal volume loss with prominence of the spaces around the temporal horns.', 'کاهش حجم دوطرفهٔ تمپورال داخلی با برجستگی فضاهای اطراف شاخ تمپورال.'),
      L('Zusätzliche Marklagerveränderungen vaskulärer Genese. Für MTA rechts und links einen standardisierten koronaren Schnitt im Vollstapel verwenden.', 'Coexisting vascular white matter change. Select a standardised coronal slice in the full stack to grade MTA on each side.', 'تغییرات همراه مادهٔ سفید با منشأ عروقی. برای نمرهٔ MTA هر سمت یک برش کرونال استاندارد را در سری کامل انتخاب کنید.'),
    ],
    diagnosis: L('Amnestischer Phänotyp mit mesial-temporaler Atrophie. Die Falldiskussion nennt Alzheimer-Krankheit und LATE als klinisch und morphologisch überlappende Erklärungen. Eine vaskuläre Begleitkomponente ist im MRT sichtbar.', 'Amnestic phenotype with medial temporal atrophy. The case discussion considers Alzheimer disease and LATE as clinically and morphologically overlapping explanations. Coexisting vascular change is visible on MRI.', 'فنوتیپ فراموشی با آتروفی تمپورال داخلی. در بحث کیس، آلزایمر و LATE به‌عنوان علل با همپوشانی بالینی و تصویری مطرح شده‌اند. تغییرات عروقی همراه در MRI دیده می‌شود.'),
  },
  {
    id: '43384', study: '46740', author: 'Gabrielle Matta',
    label: L('Posterior', 'Posterior', 'خلفی'),
    history: L('55-jähriger Mann mit kognitiver und funktioneller Verschlechterung über vier Jahre. Im Verlauf bestanden Schwierigkeiten beim Ankleiden, bei der Sprache und bei Alltagsaufgaben.', 'A 55-year-old man with four years of cognitive and functional decline, including difficulty dressing, language problems and impaired daily activities.', 'مرد ۵۵ ساله با چهار سال افت شناختی و عملکردی، همراه با مشکل در لباس پوشیدن، زبان و کارهای روزمره.'),
    views: [
      sliceView(axialFlair, L('Vergleiche im oberen Hirnabschnitt die breiten parietalen Sulci unten im Bild mit den schmaleren frontalen Sulci oben. Blättere durch die benachbarten Schnitte. Die Atrophie ist beidseits sichtbar.', 'In the high axial images, compare the widened parietal sulci at the bottom of the image with the narrower frontal sulci at the top. Browse adjacent levels. Both parietal lobes are affected.', 'در برش‌های اکسیال فوقانی، شیارهای پهن پاریتال در پایین تصویر را با شیارهای باریک‌تر فرونتال در بالای تصویر مقایسه کنید. درگیری هر دو لوب پاریتال را در برش‌های مجاور دنبال کنید.'), 'posteriorFlair'),
      sliceView(sagittalT1, L('Orientiere dich am hinteren Balken und suche darüber den Precuneus. Verfolge die hinteren Sulci beim Wechsel von der Mittellinie in die parasagittalen Ebenen.', 'Find the posterior corpus callosum, then look above it for the precuneus. Follow the posterior sulci as you move between midline and parasagittal slices.', 'بخش خلفی جسم پینه‌ای را پیدا کنید. پره‌کونئوس در بالای آن است. شیارهای خلفی را از خط وسط تا برش‌های پاراساژیتال دنبال کنید.'), 'posteriorSagittal'),
      [coronalT1, original + '43384-coronal-t1.jpeg', L('Dieser koronare Schnitt zeigt die vergleichsweise gut erhaltenen mesialen Temporallappen. Den parietalen Schwerpunkt siehst du in den oberen axialen Schichten besonders gut.', 'This coronal level shows the relatively preserved medial temporal lobes. Compare it with the parietal predominance on the high axial slices.', 'در این برش کرونال، تمپورال داخلی نسبتاً حفظ شده است. آن را با غلبهٔ آتروفی پاریتال در برش‌های فوقانی اکسیال مقایسه کنید.')],
    ],
    findings: [
      L('Ausgeprägter bilateraler parietaler Volumenverlust, links etwas stärker, mit erweiterten intraparietalen Sulci und geringen Volumina der oberen Parietalläppchen.', 'Marked bilateral parietal loss, slightly greater on the left, with widened intraparietal sulci and reduced superior parietal lobular volume.', 'کاهش حجم واضح پاریتال دوطرفه، کمی بیشتر در چپ، با گشادی شیارهای اینتراپاریتال و کاهش حجم لوبول‌های پاریتال فوقانی.'),
      L('Die mesialen Temporallappen erscheinen erhalten. Der Fall illustriert, warum eine alleinige MTA-Beurteilung ein posteriores Muster übersehen kann.', 'The medial temporal lobes appear preserved. This illustrates how assessment limited to MTA can miss a posterior pattern.', 'تمپورال داخلی حفظ‌شده به نظر می‌رسد. این کیس نشان می‌دهد ارزیابی محدود به MTA ممکن است الگوی خلفی را از دست بدهد.'),
    ],
    diagnosis: L('Posterior betontes Atrophiemuster im klinischen Kontext eines PCA-Syndroms. Alzheimer-Pathologie ist in der Falldiskussion die führende Erklärung.', 'Posterior-predominant atrophy in the clinical context of PCA syndrome. Alzheimer pathology is the leading explanation in the case discussion.', 'آتروفی با غلبهٔ خلفی در زمینهٔ بالینی سندرم PCA. در بحث کیس، پاتولوژی آلزایمر محتمل‌ترین علت است.'),
  },
  {
    id: '92412', study: '110344', author: 'Frank Gaillard',
    label: L('Frontal', 'Frontal', 'فرونتال'),
    history: L('70-jähriger Mann mit zweijähriger Verhaltensänderung und Enthemmung.', 'A 70-year-old man with two years of behavioural change and disinhibition.', 'مرد ۷۰ ساله با دو سال تغییر رفتار و مهارگسیختگی.'),
    views: [
      sliceView(L('Axial · T1', 'Axial · T1', 'اکسیال · T1'), L('Vergleiche die weit geöffneten frontalen Sulci im vorderen Bilddrittel mit dem hinteren Kortex. Blättere zu den Vorderhörnern und vergleiche die beiden Seiten.', 'Compare the widened frontal sulci in the anterior third of the image with the posterior cortex. Browse down to the frontal horns and compare both sides.', 'گشادی شیارهای فرونتال در یک‌سوم قدامی تصویر را با قشر خلفی مقایسه کنید. تا سطح شاخ‌های فرونتال حرکت کنید و دو طرف را بسنجید.'), 'frontal'),
      [coronalT1, original + '92412-coronal-t1.jpeg', L('Nutze den Seitenvergleich. Prüfe im Originalstapel den anterior-posterioren Gradienten und die relative Schonung der Hippokampi.', 'Compare sides. In the original stack, assess the anterior-to-posterior gradient and relative hippocampal sparing.', 'دو طرف را مقایسه کنید. در سری اصلی، شیب درگیری از قدام به خلف و حفظ نسبی هیپوکامپ‌ها را بررسی کنید.')],
    ],
    findings: [
      L('Starke frontale Atrophie beidseits, linksbetont, mit geringerer zusätzlicher Atrophie links temporal.', 'Severe bilateral frontal atrophy, greater on the left, with milder left temporal involvement.', 'آتروفی شدید فرونتال دوطرفه با غلبهٔ چپ و درگیری خفیف‌تر تمپورال چپ.'),
      L('Betonte Vorderhörner ex vacuo. Parietallappen und Hippokampi sind vergleichsweise gut erhalten.', 'Ex vacuo frontal horn enlargement. The parietal lobes and hippocampi are relatively preserved.', 'اتساع اکس‌واکو در شاخ‌های قدامی. لوب‌های پاریتال و هیپوکامپ‌ها نسبتاً حفظ شده‌اند.'),
    ],
    diagnosis: L('Das frontale Verteilungsmuster stützt bei der dokumentierten Verhaltensänderung die behaviorale Variante der frontotemporalen Demenz (bvFTD).', 'Together with the reported behavioural change, the frontal distribution supports behavioural-variant frontotemporal dementia (bvFTD).', 'الگوی فرونتال، در کنار تغییر رفتاری ثبت‌شده، از دمانس فرونتوتمپورال نوع رفتاری (bvFTD) حمایت می‌کند.'),
  },
  {
    id: '22224', study: '22260', author: 'Frank Gaillard',
    label: L('Anterior temporal', 'Anterior temporal', 'تمپورال قدامی'),
    history: L('50-jähriger Mann mit über zwei Jahre zunehmender rezeptiver und expressiver Sprachstörung.', 'A 50-year-old man with two years of progressive receptive and expressive language impairment.', 'مرد ۵۰ ساله با دو سال اختلال پیش‌رونده در درک و بیان زبان.'),
    views: [
      sliceView(axialFlair, L('In der Ausgangsschicht ist der Temporalpol links (rechts im Bild) schmaler. Vergleiche beim Wechsel nach kranial die Temporalhörner und den stärker ausgesparten hinteren Kortex.', 'On the opening slice, the left temporal pole (image right) is markedly smaller. As you move superiorly, compare the temporal horns and the relatively preserved posterior cortex.', 'در برش آغازین، قطب تمپورال چپ (سمت راست تصویر) به‌وضوح کوچک‌تر است. در برش‌های بالاتر، شاخ‌های تمپورال و حفظ نسبی قشر خلفی را مقایسه کنید.'), 'anteriorFlair'),
      sliceView(coronalT1, L('Vergleiche die vorderen Temporallappen unterhalb der Sylvischen Fissuren. In den benachbarten Schichten lässt sich der stärkere Volumenverlust links entlang des Temporalpols verfolgen.', 'Compare the anterior temporal lobes below the Sylvian fissures. On neighbouring slices, follow the greater left-sided volume loss along the temporal pole.', 'لوب‌های تمپورال قدامی را زیر شیارهای سیلوین مقایسه کنید. در برش‌های مجاور، کاهش حجم بیشتر سمت چپ را در امتداد قطب تمپورال دنبال کنید.'), 'anteriorCoronal'),
    ],
    findings: [
      L('Ausgeprägter Volumenverlust links anterior temporal, mit Erweiterung des linken Temporalhorns.', 'Marked left anterior temporal volume loss with enlargement of the left temporal horn.', 'کاهش حجم واضح تمپورال قدامی چپ با گشادی شاخ تمپورال چپ.'),
      L('Geringere Beteiligung des linken frontalen Operkulums und weniger ausgeprägte Volumenminderung der Hippokampi.', 'Milder involvement of the left frontal operculum and less pronounced hippocampal loss.', 'درگیری خفیف‌تر اپرکولوم فرونتال چپ و کاهش حجم کمتر هیپوکامپ‌ها.'),
    ],
    diagnosis: L('Die Originalfalldiskussion ordnet das Muster der semantischen Variante zu. Für svPPA in der klinischen Sprachprüfung vor allem Benennen und Verständnis einzelner Wörter beurteilen.', 'The original case discussion classifies the pattern as the semantic variant. Clinical language assessment for svPPA focuses on naming and single-word comprehension.', 'در بحث کیس اصلی این الگو در نوع معنایی طبقه‌بندی شده است. در ارزیابی زبان برای svPPA، به نامیدن و درک تک‌واژه‌ها توجه کنید.'),
  },
  {
    id: '28774', study: '29075', author: 'Frank Gaillard',
    label: L('Global', 'Global', 'آتروفی کلی'),
    history: L('70-jähriger Mann mit vergleichsweise rascher Verschlechterung von Alltagsfunktion und Kognition. Eine Sprachstörung oder auffällige Gedächtnisstörung stand in der veröffentlichten Anamnese nicht im Vordergrund.', 'A 70-year-old man with relatively rapid functional and cognitive decline. Language impairment or striking memory loss did not dominate the published history.', 'مرد ۷۰ ساله با افت نسبتاً سریع عملکرد روزمره و شناخت. در شرح حال منتشرشده، اختلال زبان یا کاهش چشمگیر حافظه علامت غالب نبود.'),
    views: [
      [coronalT1, original + '28774-coronal-t1.jpg', L('Vergleiche die mesialen Temporallappen beidseits mit der übrigen kortikalen Atrophie. Suche im Vollstapel nach einem klaren regionalen Schwerpunkt.', 'Compare the medial temporal lobes with the rest of the cortex for proportional atrophy. Look for any clear regional predominance in the full stack.', 'آتروفی تمپورال داخلی را دوطرفه با بقیهٔ قشر مقایسه کنید. در سری کامل به دنبال غلبهٔ ناحیه‌ای واضح بگردید.')],
      [axialFlair, original + '28774-axial-flair.jpg', L('Beurteile die punktförmigen Marklagerherde getrennt von der regionalen Volumenverteilung.', 'Assess punctate white matter lesions separately from the distribution of volume loss.', 'کانون‌های نقطه‌ای مادهٔ سفید را جدا از توزیع کاهش حجم ارزیابی کنید.')],
    ],
    findings: [
      L('Globaler Volumenverlust ohne eindeutige regionale Betonung laut Fallbefund.', 'The source report describes global volume loss without definite regional predominance.', 'گزارش اصلی کاهش حجم کلی را بدون غلبهٔ ناحیه‌ای مشخص توصیف می‌کند.'),
      L('Wenige punktförmige FLAIR-Marklagerherde. Im Originalbefund keine akute Ischämie, Raumforderung oder Blutung.', 'A few punctate white matter FLAIR lesions. The source report describes no recent infarct, mass or haemorrhage.', 'چند کانون نقطه‌ای مادهٔ سفید در FLAIR. در گزارش اصلی ایسکمی حاد، توده یا خونریزی دیده نشده است.'),
    ],
    diagnosis: L('Der Fall wird als Lewy-Körper-Demenz geführt. Die strukturelle MRT illustriert die geringe Spezifität des Atrophiemusters. Für die Diagnose sind die klinischen DLB-Merkmale und gegebenenfalls geeignete Biomarker maßgeblich.', 'The source classifies the case as dementia with Lewy bodies. Structural MRI illustrates the limited specificity of the atrophy pattern. Clinical DLB features and appropriate biomarkers guide diagnosis.', 'در منبع، کیس به‌عنوان دمانس با اجسام لویی ثبت شده است. MRI ساختاری اختصاصیت محدود الگوی آتروفی را نشان می‌دهد. ویژگی‌های بالینی DLB و در صورت لزوم زیست‌نشانگرهای مناسب تشخیص را هدایت می‌کنند.'),
  },
  {
    id: '203694', study: '159586', author: 'Siang Ching Raymond Chieng',
    label: L('Lakunen und WMH', 'Lacunes and WMH', 'لاکون و WMH'),
    history: L('75-jährige Frau mit breitbasigem Gang, Instabilität und wiederholten Stürzen. Die MRT sollte unter anderem einen Infarkt im hinteren Stromgebiet abklären.', 'A 75-year-old woman with a broad-based gait, instability and recurrent falls. MRI was obtained in part to assess for posterior circulation infarction.', 'زن ۷۵ ساله با راه‌رفتن با قاعدهٔ باز، ناپایداری و افتادن مکرر. بررسی انفارکت گردش خلفی از دلایل انجام MRI بود.'),
    views: [
      sliceView(axialFlair, L('Beginne oberhalb der Ventrikel, wo die tiefen Hyperintensitäten beidseits zusammenfließen. Blättere weiter zu den Ventrikeln und vergleiche tiefe mit periventrikulären Veränderungen.', 'Start above the ventricles, where the deep white matter hyperintensities become confluent bilaterally. Scroll towards the ventricles and compare deep with periventricular changes.', 'از بالای بطن‌ها شروع کنید. هایپراینتنسیتی‌های عمقی دوطرفه در این سطح به هم می‌پیوندند. به سمت بطن‌ها حرکت کنید و تغییرات عمقی و پری‌ونتریکولار را مقایسه کنید.'), 'vascular'),
      [axialT2, original + '203694-axial-t2.jpeg', L('Suche kleine liquorähnliche Defekte in den tiefen Strukturen. Nutze FLAIR und DWI/ADC im Originalstapel zur Einordnung chronischer Lakunen.', 'Look for small CSF-like cavities in deep structures. Use FLAIR and DWI/ADC in the full stack to characterise chronic lacunes.', 'حفره‌های کوچک مشابه CSF را در ساختارهای عمقی پیدا کنید. برای طبقه‌بندی لاکون‌های مزمن، FLAIR و DWI/ADC را در سری کامل ببینید.')],
    ],
    findings: [
      L('Chronische Lakunen in Basalganglien und Corona radiata beidseits. Keine Diffusionsrestriktion laut Originalbefund.', 'Chronic lacunes in the basal ganglia and corona radiata bilaterally. The source report describes no restricted diffusion.', 'لاکون‌های مزمن در عقده‌های قاعده‌ای و کرونا رادیاتا دوطرفه. طبق گزارش اصلی محدودیت انتشار وجود ندارد.'),
      L('Fazekas 3 im tiefen Marklager und GCA 1 laut Originalbefund. Die leichte globale Atrophie zeigt keine führende Lappenbeteiligung.', 'The source report assigns deep Fazekas 3 and GCA 1. Mild global atrophy has no lobar predominance.', 'در گزارش اصلی فازکاس عمقی ۳ و GCA برابر ۱ است. آتروفی کلی خفیف غلبهٔ لوبار ندارد.'),
    ],
    diagnosis: L('Ausgeprägte zerebrale Mikroangiopathie mit chronischen Lakunen. Der Fall zeigt die vaskuläre Bildlast. Ob sie eine kognitive Störung erklärt, hängt von den klinischen Befunden ab.', 'Marked cerebral small-vessel disease with chronic lacunes. The case illustrates vascular imaging burden. Its contribution to cognitive impairment depends on the clinical findings.', 'بیماری واضح عروق کوچک مغز با لاکون‌های مزمن. کیس بار تصویری عروقی را نشان می‌دهد. سهم آن در اختلال شناختی به یافته‌های بالینی وابسته است.'),
  },
  {
    id: '73685', study: '84481', author: 'Mostafa Elfeky',
    label: L('Ventrikulomegalie', 'Ventriculomegaly', 'بزرگی بطن‌ها'),
    history: L('80-jähriger Mann mit chronischen Kopfschmerzen. Der veröffentlichte Fall dient zur Beurteilung der Liquorraumverteilung.', 'An 80-year-old man with chronic headache. The published case illustrates how to assess the distribution of CSF spaces.', 'مرد ۸۰ ساله با سردرد مزمن. این کیس منتشرشده برای بررسی توزیع فضاهای CSF به کار می‌رود.'),
    views: [
      [L('Koronar · T2', 'Coronal · T2', 'کرونال · T2'), nph + 'coronal-t2.jpeg', L('Vergleiche die engen Sulci hochkonvex mit den weiten Sylvischen Fissuren und lokalisiere den Balkenwinkel.', 'Compare tight high-convexity sulci with widened Sylvian fissures and locate the callosal angle.', 'شیارهای تنگ تحدب فوقانی را با شیارهای گشاد سیلوین مقایسه کنید و محل زاویهٔ کالوزال را پیدا کنید.')],
      [axialT2, nph + 'axial-t2.jpeg', L('Prüfe die Weite der Vorderhörner und ob die äußeren Liquorräume proportional erweitert sind.', 'Assess frontal horn width and whether the subarachnoid spaces are proportionately enlarged.', 'عرض شاخ‌های فرونتال را بررسی کنید و ببینید آیا فضاهای ساب‌آراکنوئید به همان نسبت گشادند.')],
      [sagittalT1, nph + 'sagittal-t1.jpeg', L('Prüfe den dritten Ventrikel, den Balken und die äußeren Liquorräume entlang der Konvexität.', 'Review the third ventricle, corpus callosum and subarachnoid spaces along the convexity.', 'بطن سوم، جسم پینه‌ای و فضاهای ساب‌آراکنوئید در امتداد تحدب را بررسی کنید.')],
    ],
    findings: [
      L('Disproportionale Ventrikulomegalie mit weiten Sylvischen Fissuren und engen hochkonvexen Sulci.', 'Disproportionate ventriculomegaly with widened Sylvian fissures and tight high-convexity sulci.', 'بزرگی نامتناسب بطن‌ها با شیارهای گشاد سیلوین و شیارهای تنگ تحدب فوقانی.'),
      L('Kleiner Balkenwinkel laut Originalbefund. Mamillopontiner Abstand 11 mm. Evans-Index und Balkenwinkel können im Originalstapel in der definierten Ebene geprüft werden.', 'The source report describes a narrow callosal angle and an 11 mm mamillopontine distance. Review the Evans index and callosal angle at the standardised levels in the full study.', 'در گزارش اصلی زاویهٔ کالوزال تنگ و فاصلهٔ مامیلّوپونتین ۱۱ میلی‌متر است. شاخص ایوانز و زاویهٔ کالوزال را در صفحات استاندارد سری کامل می‌توان بررسی کرد.'),
    ],
    diagnosis: L('DESH-Konstellation als bildmorphologischer Hinweis auf Normaldruckhydrozephalus. Die klinischen Kriterien für iNPH erfordern eine separate Beurteilung.', 'DESH morphology supports consideration of normal pressure hydrocephalus. Clinical criteria for iNPH require separate assessment.', 'مورفولوژی DESH هیدروسفالی فشار طبیعی را مطرح می‌کند. معیارهای بالینی iNPH جداگانه ارزیابی می‌شوند.'),
  },
]

export const mtaFigure = {
  id: '42027',
  author: 'Bruno Di Muzio',
  src: original + '42027-mta.jpeg',
  alt: L('Koronare Vergleichsaufnahmen für MTA 0 bis 4, mit Markierungen der Landmarken', 'Coronal comparison images for MTA grades 0 to 4, with annotated landmarks', 'تصاویر مقایسه‌ای کرونال برای درجات ۰ تا ۴ MTA با نشانه‌گذاری ساختارها'),
  caption: L('Vergleiche von Grad 0 bis 4 zunächst die Liquorräume und dann die Höhe des Hippokampus. Die Montage zeigt Vergleichsbilder der Skala.', 'Compare the CSF spaces first, then hippocampal height, from grade 0 through grade 4. The montage illustrates the scale.', 'از درجهٔ ۰ تا ۴ ابتدا فضاهای CSF و سپس ارتفاع هیپوکامپ را مقایسه کنید. این مجموعه درجه‌های مقیاس را نشان می‌دهد.'),
}

export const fazekasFigure = {
  id: '36927',
  author: 'Bruno Di Muzio',
  src: original + '36927-fazekas.jpeg',
  alt: L('Axiale FLAIR-Vergleichsaufnahmen für Fazekas 1 bis 3', 'Axial FLAIR comparison images for Fazekas grades 1 to 3', 'تصاویر مقایسه‌ای FLAIR اکسیال برای درجات ۱ تا ۳ فازکاس'),
  caption: L('Vergleiche punktförmige Herde, beginnende Konfluenz und große zusammenhängende Areale in den drei Bildzeilen.', 'Compare punctate foci, beginning confluence and large confluent regions across the three rows.', 'کانون‌های نقطه‌ای، شروع هم‌پیوستگی و نواحی بزرگ به‌هم‌پیوسته را در سه ردیف تصویر مقایسه کنید.'),
}
