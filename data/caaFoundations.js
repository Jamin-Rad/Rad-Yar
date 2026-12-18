const L = (de, en, fa) => ({ de, en, fa })
export const CAA_FOUNDATIONS = {
  key: L('Merke', 'Key point', 'نکته کلیدی'),
  warning: L('Cave', 'Caution', 'احتیاط'),
  basics: [
    L('Die CAA beruht auf der pathologischen Ablagerung von β-Amyloid, insbesondere in den Wänden kleiner und mittelgroßer kortikaler und leptomeningealer Arterien sowie Arteriolen.', 'CAA results from pathological β-amyloid deposition, particularly in the walls of small and medium-sized cortical and leptomeningeal arteries and arterioles.', 'CAA ناشی از رسوب پاتولوژیک β-آمیلوئید، به‌ویژه در دیواره شریان‌های کوچک و متوسط و آرتریول‌های کورتیکال و لپتومننژیال است.'),
    L('Die Ablagerungen schädigen die Gefäßwand, beeinträchtigen ihre Elastizität und machen sie anfällig für Rupturen.', 'The deposits damage the vessel wall, impair its elasticity and make it vulnerable to rupture.', 'این رسوبات به دیواره رگ آسیب می‌زنند، انعطاف‌پذیری آن را کاهش می‌دهند و احتمال پارگی را بالا می‌برند.'),
  ],
  pathologyTitle: L('Pathologie', 'Pathology', 'پاتولوژی'),
  associationsTitle: L('Alzheimer & genetische Prädisposition', 'Alzheimer disease & genetic predisposition', 'آلزهایمر و زمینه ژنتیکی'),
  systemicWarning: L('Die sporadische β-Amyloid-CAA ist keine Manifestation einer systemischen Amyloidose.', 'Sporadic β-amyloid CAA is not a manifestation of systemic amyloidosis.', 'CAA اسپورادیک ناشی از β-آمیلوئید، تظاهر آمیلوئیدوز سیستمیک نیست.'),
  backgroundTitle: L('Häufigkeit, Alter & Geschlechter', 'Frequency, age & sex', 'شیوع، سن و جنسیت'),
  background: [
    { title: L('Häufigkeit', 'Frequency', 'شیوع'), paragraphs: [
      L('CAA gehört zu den wichtigsten Ursachen spontaner lobärer ICH im höheren Lebensalter.', 'CAA is a leading cause of spontaneous lobar ICH in older adults.', 'CAA از مهم‌ترین علل خونریزی داخل مغزی (ICH) خودبه‌خودیِ لوبار در سالمندان است.'),
      L('Als grobe Orientierung werden etwa 15 % der spontanen intrazerebralen Blutungen im höheren Lebensalter der CAA zugeschrieben; publizierte Schätzungen reichen von 5–20 %.', 'As a rough guide, about 15% of spontaneous intracerebral haemorrhages in older adults are attributed to CAA; published estimates range from 5% to 20%.', 'به‌عنوان برآورد تقریبی، حدود ۱۵٪ خونریزی‌های داخل مغزی خودبه‌خودی در سالمندان به CAA نسبت داده می‌شود؛ برآوردهای منتشرشده بین ۵ تا ۲۰٪ است.'),
    ] },
    { title: L('Alter & Formen', 'Age & forms', 'سن و انواع بیماری'), paragraphs: [
      L('Die sporadische Form betrifft überwiegend Menschen über 60 Jahre und die Häufigkeit steigt mit dem Alter.', 'The sporadic form mainly affects people over 60 and becomes more frequent with age.', 'نوع اسپورادیک بیشتر در افراد بالای ۶۰ سال دیده می‌شود و با افزایش سن شایع‌تر است.'),
      L('Hereditäre Formen, zum Beispiel Dutch-type CAA durch eine APP-Mutation, können deutlich früher auftreten.', 'Hereditary forms, such as Dutch-type CAA caused by an APP mutation, may present much earlier.', 'انواع ارثی، مانند CAA نوع هلندی ناشی از جهش APP، می‌توانند بسیار زودتر بروز کنند.'),
    ] },
    { title: L('Geschlechter', 'Sex', 'جنسیت'), paragraphs: [
      L('Männer und Frauen sind ungefähr gleich häufig betroffen.', 'Men and women are affected approximately equally often.', 'مردان و زنان تقریباً به یک اندازه درگیر می‌شوند.'),
      L('Das Geschlecht ist kein Boston-Kriterium.', 'Sex is not a Boston criterion.', 'جنسیت جزو معیارهای Boston نیست.'),
    ] },
  ],
  associations: [
    { title: L('Alzheimer-Assoziation', 'Association with Alzheimer disease', 'ارتباط با آلزهایمر'), facts: [
      { label: L('Zusammenhang', 'Association', 'ارتباط با CAA'), text: L('Bei Menschen mit Alzheimer kommt eine CAA häufig zusätzlich vor.', 'CAA often coexists with Alzheimer disease.', 'CAA اغلب همراه با بیماری آلزهایمر دیده می‌شود.') },
      { label: L('Häufigkeit', 'Prevalence', 'شیوع'), text: L('In einer Metaanalyse wurde bei etwa 79 % der untersuchten Alzheimer-Fälle eine milde bis schwere CAA im Hirngewebe nachgewiesen.', 'A meta-analysis found histological evidence of CAA, ranging from mild to severe, in about 79% of the Alzheimer cases studied.', 'در یک فراتحلیل، شواهد بافت‌شناختی CAA با شدت خفیف تا شدید در حدود ۷۹٪ موارد آلزهایمرِ بررسی‌شده یافت شد.') },
      { label: L('ARIA unter Anti-Aβ-Therapie', 'ARIA during anti-Aβ therapy', 'خطر ARIA در درمان ضد Aβ'), text: L('Bei Alzheimer sind vorbestehende lobäre Mikroblutungen und cSS auch für das Risiko amyloidassoziierter Bildveränderungen (ARIA) unter Anti-Aβ-Antikörpern relevant.', 'In Alzheimer disease, pre-existing lobar microbleeds and cSS also inform the risk of amyloid-related imaging abnormalities (ARIA) during anti-Aβ antibody treatment.', 'در آلزایمر، میکروخونریزی‌های لوبار و cSS در MRI پایه برای ارزیابی خطر تغییرات تصویربرداری مرتبط با آمیلوئید (ARIA) هنگام درمان با آنتی‌بادی ضد Aβ هم اهمیت دارند.') },
    ] },
    { title: L('Genetische Prädisposition', 'Genetic predisposition', 'زمینه ژنتیکی'), paragraphs: [
      L('Das APP-Gen liegt auf Chromosom 21. Bei Trisomie 21 führt die zusätzliche Genkopie zu mehr Amyloid-Vorläuferprotein und begünstigt frühe β-Amyloid-Ablagerungen, auch in Gefäßwänden.', 'The APP gene is on chromosome 21. In trisomy 21, the additional gene copy increases production of amyloid precursor protein and favours early β-amyloid deposition, including in vessel walls.', 'ژن APP روی کروموزوم ۲۱ قرار دارد. در تریزومی ۲۱، نسخه اضافی ژن تولید پروتئین پیش‌ساز آمیلوئید را افزایش می‌دهد و زمینه رسوب زودرس β-آمیلوئید، از جمله در دیواره عروق، را فراهم می‌کند.'),
    ] },
  ],
  amyloid: [
    L('CAA und Alzheimer teilen die β-Amyloid-Pathologie mit unterschiedlichen Ablagerungsorten:', 'CAA and Alzheimer disease both involve β-amyloid, but the characteristic sites of deposition differ:', 'در CAA و آلزهایمر، پروتئین β-آمیلوئید رسوب می‌کند، اما محل شاخص رسوب متفاوت است:'),
    L('Gefäßwand bei CAA.', 'Vessel walls in CAA.', 'دیواره رگ در CAA.'),
    L('Parenchymale Plaques bei Alzheimer.', 'Parenchymal plaques in Alzheimer disease.', 'پلاک‌های پارانشیمی در آلزهایمر.'),
  ],
}
