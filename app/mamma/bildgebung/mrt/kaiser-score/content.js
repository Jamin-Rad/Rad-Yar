export const pick = (value, lang) => typeof value === 'string' ? value : value?.[lang] || value?.de || ''

export const COPY = {
  title: { de: 'Kaiser Score', en: 'Kaiser Score', fa: 'امتیاز کایزر' },
  contents: { de: 'Inhaltsverzeichnis', en: 'Contents', fa: 'فهرست مطالب' },
  mamma: { de: 'Mamma', en: 'Breast', fa: 'پستان' },
  imaging: { de: 'Bildgebung', en: 'Imaging', fa: 'تصویربرداری' },
  breastMri: { de: 'Mamma-MRT', en: 'Breast MRI', fa: 'MRI پستان' },
  flashcards: { de: 'Flashcards', en: 'Flashcards', fa: 'Flashcards' },
  sourceNote: { de: 'Evidenzbasierte Entscheidungshilfe', en: 'Evidence-based decision aid', fa: 'ابزار تصمیم‌یار مبتنی بر شواهد' },
  zoom: { de: 'Vergrößern', en: 'Enlarge', fa: 'بزرگ‌نمایی' },
}

export const SECTIONS = [
  { id: 'orientierung', icon: 'compass', label: { de: 'Grundlagen und Merkmale', en: 'Principles and features', fa: 'مبانی و ویژگی‌ها' } },
  { id: 'trainer', icon: 'path', label: { de: 'Interaktiver Entscheidungsweg', en: 'Interactive decision path', fa: 'مسیر تصمیم تعاملی' } },
  { id: 'interpretation', icon: 'gauge', label: { de: 'Score & BI-RADS', en: 'Score & BI-RADS', fa: 'امتیاز و BI-RADS' } },
  { id: 'faelle', icon: 'cases', label: { de: 'Lernfälle', en: 'Learning cases', fa: 'کیس‌های آموزشی' } },
  { id: 'fallstricke', icon: 'shield', label: { de: 'Fallstricke & Merksätze', en: 'Pitfalls & takeaways', fa: 'دام‌ها و نکات کلیدی' } },
  { id: 'quellen', icon: 'book', label: { de: 'Quellen', en: 'Sources', fa: 'منابع' } },
]

export const FEATURES = [
  {
    id: 'root', title: { de: 'Root Sign', en: 'Root sign', fa: 'علامت ریشه‌ای (Root sign)' },
    sequence: { de: 'T1 nach Kontrastmittelgabe. Den Rand auf frühen und späten Subtraktionsbildern vergleichen.', en: 'Postcontrast T1. Compare the margin on early and delayed subtraction images.', fa: 'تصاویر T1 پس از تزریق. حاشیهٔ ضایعه را در تصاویر تفریقی زودرس و تأخیری مقایسه کنید.' },
    focus: { de: 'Geht vom Rand eine feine Spitze strahlenförmig ins Gewebe aus? Eine eindeutige Spikula genügt. Auf Nachbarschichten ein Gefäß ausschließen.', en: 'Look for a fine projection radiating into adjacent tissue. One definite spicule is enough. Check adjacent slices to exclude a vessel.', fa: 'به زوائد باریک و شعاعی در حاشیهٔ ضایعه دقت کنید. یک اسپیکول واضح کافی است. در برش‌های مجاور مطمئن شوید که این ساختار رگ نیست.' },
    example: { de: 'Vom hellen Herd ziehen mehrere spitze Ausläufer ins umliegende Gewebe. Das Root Sign ist positiv.', en: 'Several pointed projections extend from the bright mass into adjacent tissue. The root sign is positive.', fa: 'چند زائدهٔ نوک‌تیز از تودهٔ روشن به بافت اطراف کشیده شده‌اند. علامت ریشه‌ای مثبت است.' },
  },
  {
    id: 'curve', title: { de: 'Kurventyp', en: 'Curve type', fa: 'نوع منحنی' },
    sequence: { de: 'Dynamische T1-Serie vor und nach Kontrastmittelgabe (DCE).', en: 'Dynamic T1 series before and after contrast injection (DCE).', fa: 'سری دینامیک T1 پیش و پس از تزریق مادهٔ حاجب (DCE).' },
    focus: { de: 'Dieselbe anreichernde Stelle im Verlauf vergleichen. Nach dem frühen Anstieg steigt das Signal weiter (persistierend), bleibt stabil (Plateau) oder fällt ab (Wash-out).', en: 'Follow the same enhancing area. After the initial rise, the signal continues to increase (persistent), levels off (plateau) or decreases (washout).', fa: 'یک ناحیهٔ مشخص از ضایعه را در فازهای مختلف مقایسه کنید. پس از افزایش اولیه، سیگنال ممکن است همچنان افزایش یابد، ثابت بماند (پلاتو) یا کاهش یابد (Wash-out).' },
  },
  {
    id: 'margin', title: { de: 'Rand', en: 'Margin', fa: 'حاشیه' },
    sequence: { de: 'Frühe kontrastverstärkte T1-Aufnahmen und die zugehörige Subtraktion.', en: 'Early postcontrast T1 images and the corresponding subtraction.', fa: 'تصاویر T1 فاز زودرس پس از تزریق و تصاویر تفریقی متناظر.' },
    focus: { de: 'Ohne Root Sign die gesamte Kontur verfolgen. Ist sie überall scharf begrenzt oder geht sie stellenweise unregelmäßig in das umliegende Gewebe über?', en: 'If the root sign is absent, trace the entire outline. Is it sharply defined throughout, or does part of it blend irregularly into adjacent tissue?', fa: 'اگر علامت ریشه‌ای وجود ندارد، تمام حاشیه را دنبال کنید. آیا مرز ضایعه در همه‌جا مشخص است یا در بخشی از آن به‌طور نامنظم در بافت اطراف محو می‌شود؟' },
    example: { de: 'Die Kontur ist leicht gelappt, aber rundum glatt und scharf begrenzt. Der Rand ist umschrieben.', en: 'The contour is gently lobulated but smooth and sharply defined throughout. The margin is circumscribed.', fa: 'با وجود لوبولاسیون خفیف، حاشیهٔ توده در تمام محیط صاف و مشخص است.' },
  },
  {
    id: 'enhancement', title: { de: 'Internes Enhancement', en: 'Internal enhancement', fa: 'الگوی جذب داخلی' },
    sequence: { de: 'Frühe T1-Subtraktion, bei Bedarf mit der Spätphase vergleichen.', en: 'Early T1 subtraction, compared with the delayed phase if needed.', fa: 'تصویر تفریقی T1 در فاز زودرس و در صورت نیاز مقایسه با فاز تأخیری.' },
    focus: { de: 'Rand und Zentrum vergleichen. Neben einer ungleichmäßigen Anreicherung sind ein breiter, unregelmäßiger Randsaum oder gruppierte kleine Ringe bei Non-Mass Enhancement verdächtig.', en: 'Compare the rim and centre. Look for heterogeneous enhancement, a thick irregular rim or clustered rings in non-mass enhancement.', fa: 'حاشیه و مرکز را مقایسه کنید. به جذب ناهمگن، حاشیهٔ حلقوی ضخیم و نامنظم یا حلقه‌های کوچک خوشه‌ای در جذب غیرتوده‌ای توجه کنید.' },
    example: { de: 'Der helle Randsaum ist rechts deutlich breiter als links. Das Zentrum bleibt dunkel (Rim Enhancement).', en: 'The bright rim is much thicker on the right than on the left. The centre remains dark (rim enhancement).', fa: 'حلقهٔ روشن در سمت راست تصویر ضخیم‌تر از سمت چپ است. مرکز ضایعه تیره مانده است (Rim Enhancement).' },
  },
  {
    id: 'edema', title: { de: 'Perifokales Ödem', en: 'Perifocal oedema', fa: 'ادم پریفوکال' },
    sequence: { de: 'T2 mit Fettsättigung oder STIR. Die Lage der Läsion mit T1 nach Kontrastmittelgabe abgleichen.', en: 'Fat-suppressed T2 or STIR. Confirm lesion location on postcontrast T1.', fa: 'تصاویر T2 با سرکوب چربی یا STIR. محل ضایعه را با T1 پس از تزریق تطبیق دهید.' },
    focus: { de: 'Auf helles Signal im Gewebe um die Läsion oder diffus in derselben Brust achten. Zysten und erweiterte Milchgänge abgrenzen.', en: 'Look for high signal around the lesion or diffusely in the same breast. Distinguish it from cysts and dilated ducts.', fa: 'به سیگنال بالا در بافت اطراف ضایعه یا به‌صورت منتشر در همان پستان توجه کنید. کیست‌ها و مجاری شیری متسع را از ادم افتراق دهید.' },
    example: { de: 'Helle Streifen im Gewebe außerhalb der dunklen Raumforderung zeigen ein perifokales Ödem.', en: 'Bright streaks in the tissue outside the dark mass illustrate perifocal oedema.', fa: 'رگه‌های روشن در بافت اطراف تودهٔ تیره، نمای ادم اطراف ضایعه را نشان می‌دهند.' },
  },
]

export const UI = {
  de: {
    trainerEyebrow: 'Drei Entscheidungen · ein nachvollziehbarer Pfad', trainerTitle: 'Baue den Score selbst auf', trainerIntro: 'Beginne mit dem Root Sign. Der Baum zeigt nur das Merkmal, das auf deinem Pfad wirklich noch gebraucht wird.',
    reset: 'Neu starten', back: 'Einen Schritt zurück', choose: 'Wähle eine Antwort', step: 'Schritt', of: 'von 3', path: 'Dein Pfad', result: 'Ergebnis', openCalculator: 'Mit dem klinischen Rechner prüfen',
    questions: {
      root: ['Root Sign vorhanden?', 'Bereits eine einzelne sichere Spikula zählt.'],
      curve: ['Welcher Kurventyp liegt vor?', 'Beurteile den suspektesten sicher erkennbaren Kurvenanteil.'],
      margin: ['Wie ist der Rand?', 'Diese Abfrage erscheint nur, wenn kein Root Sign vorliegt.'],
      enhancement: ['Wie ist das interne Enhancement?', 'Diese Abfrage entscheidet den Wash-out-Pfad ohne Root Sign.'],
      edema: ['Ist perifokales Ödem vorhanden?', 'Diese Abfrage differenziert den Plateau-/Wash-out-Pfad mit Root Sign.'],
    },
    options: {
      no: ['Nein', 'keine sichere Spikula'], yes: ['Ja', 'mindestens eine sichere Spikula'],
      persistent: ['Persistierend', 'Signal steigt weiter'], plateau: ['Plateau', 'Signal bleibt annähernd stabil'], washout: ['Wash-out', 'Signal fällt in der Spätphase'],
      circumscribed: ['Umschrieben', 'scharf begrenzt'], irregular: ['Irregulär', 'nicht umschrieben'],
      homogeneous: ['Homogen', 'gleichmäßige Aufnahme'], heterogeneous: ['Heterogen / Rim', 'inkl. clustered-ring'],
      absent: ['Nicht vorhanden', 'kein suspektes Ödem'], present: ['Vorhanden', 'perifokal oder ipsilateral diffus'],
    },
    labels: { root: 'Root Sign', curve: 'Kurve', margin: 'Rand', enhancement: 'Enhancement', edema: 'Ödem' },
    risks: {
      low: ['niedriger Bereich', 'BI-RADS 2/3', 'Im Kaiser-Modell unterhalb der Biopsieschwelle. Klinischen Kontext und Voraufnahmen trotzdem berücksichtigen.'],
      intermediate: ['intermediärer Bereich', 'BI-RADS 4', 'Histologische Abklärung ist im Kaiser-Modell ab Score 5 vorgesehen.'],
      high: ['hoher Bereich', 'BI-RADS 5', 'Hohe Malignitätswahrscheinlichkeit; bei benignem Biopsieergebnis Radiologie-Pathologie-Konkordanz besonders kritisch prüfen.'],
    },
    presets: 'Geführte Beispiele', load: 'Pfad laden',
  },
  en: {
    trainerEyebrow: 'Three decisions · one traceable path', trainerTitle: 'Build the score yourself', trainerIntro: 'Start with the root sign. The tree reveals only the feature still required on your path.',
    reset: 'Start over', back: 'One step back', choose: 'Choose an answer', step: 'Step', of: 'of 3', path: 'Your path', result: 'Result', openCalculator: 'Check in the clinical calculator',
    questions: {
      root: ['Is the root sign present?', 'A single definite spicule is sufficient.'],
      curve: ['Which curve type is present?', 'Assess the most suspicious curve component definitely present.'],
      margin: ['What is the margin?', 'This question appears only when the root sign is absent.'],
      enhancement: ['What is the internal enhancement?', 'This question determines the wash-out path without a root sign.'],
      edema: ['Is perifocal oedema present?', 'This question differentiates plateau/wash-out paths with a root sign.'],
    },
    options: {
      no: ['No', 'no definite spicule'], yes: ['Yes', 'at least one definite spicule'],
      persistent: ['Persistent', 'signal continues to rise'], plateau: ['Plateau', 'signal remains near-stable'], washout: ['Wash-out', 'signal falls on delayed imaging'],
      circumscribed: ['Circumscribed', 'sharply defined'], irregular: ['Irregular', 'non-circumscribed'],
      homogeneous: ['Homogeneous', 'uniform enhancement'], heterogeneous: ['Heterogeneous / rim', 'including clustered-ring'],
      absent: ['Absent', 'no suspicious oedema'], present: ['Present', 'perifocal or diffuse ipsilateral'],
    },
    labels: { root: 'Root sign', curve: 'Curve', margin: 'Margin', enhancement: 'Enhancement', edema: 'Oedema' },
    risks: {
      low: ['low range', 'BI-RADS 2/3', 'Below the biopsy threshold in the Kaiser model. Clinical context and priors still matter.'],
      intermediate: ['intermediate range', 'BI-RADS 4', 'Histological verification is intended from score 5 in the Kaiser model.'],
      high: ['high range', 'BI-RADS 5', 'High likelihood of malignancy; scrutinise radiology–pathology concordance if biopsy is benign.'],
    },
    presets: 'Guided examples', load: 'Load path',
  },
  fa: {
    trainerEyebrow: 'حداکثر سه تصمیم · یک مسیر قابل‌پیگیری', trainerTitle: 'خودتان امتیاز را بسازید', trainerIntro: 'از علامت ریشه‌ای (Root sign) شروع کنید. درخت فقط ویژگی‌ای را نشان می‌دهد که در مسیر شما واقعاً لازم است.',
    reset: 'شروع دوباره', back: 'یک گام عقب', choose: 'یک پاسخ انتخاب کنید', step: 'گام', of: 'از ۳', path: 'مسیر شما', result: 'نتیجه', openCalculator: 'بررسی با محاسبه‌گر بالینی',
    questions: {
      root: ['آیا علامت ریشه‌ای (Root sign) وجود دارد؟', 'وجود یک اسپیکول قطعی کافی است.'],
      curve: ['نوع منحنی چیست؟', 'مشکوک‌ترین بخش قطعی منحنی را ارزیابی کنید.'],
      margin: ['حاشیه چگونه است؟', 'این پرسش فقط در نبود علامت ریشه‌ای (Root sign) ظاهر می‌شود.'],
      enhancement: ['افزایش سیگنال پس از تزریق داخلی چگونه است؟', 'این پرسش مسیر شست‌وشوی سریع بدون علامت ریشه‌ای (Root sign) را تعیین می‌کند.'],
      edema: ['آیا ادم پریفوکال وجود دارد؟', 'این پرسش مسیر پلاتو/شست‌وشوی سریع همراه علامت ریشه‌ای (Root sign) را تفکیک می‌کند.'],
    },
    options: {
      no: ['خیر', 'اسپیکول قطعی ندارد'], yes: ['بله', 'حداقل یک اسپیکول قطعی'],
      persistent: ['پایدار', 'سیگنال همچنان افزایش می‌یابد'], plateau: ['پلاتو', 'سیگنال تقریباً ثابت می‌ماند'], washout: ['واش‌اوت', 'سیگنال در فاز تأخیری کاهش می‌یابد'],
      circumscribed: ['با حاشیه مشخص', 'حاشیه واضح'], irregular: ['نامنظم', 'حاشیه نامشخص'],
      homogeneous: ['همگن', 'جذب یکنواخت'], heterogeneous: ['ناهمگن / حلقوی', 'شامل حلقه‌های خوشه‌ای'],
      absent: ['وجود ندارد', 'ادم مشکوک دیده نمی‌شود'], present: ['وجود دارد', 'پریفوکال یا منتشر یک‌طرفه'],
    },
    labels: { root: 'علامت ریشه‌ای (Root sign)', curve: 'منحنی', margin: 'حاشیه', enhancement: 'تقویت پس از تزریق', edema: 'ادم' },
    risks: {
      low: ['محدوده کم‌خطر', 'BI-RADS 2/3', 'در مدل Kaiser پایین‌تر از آستانه بیوپسی است؛ با این حال زمینه بالینی و تصاویر قبلی باید لحاظ شوند.'],
      intermediate: ['محدوده میانی', 'BI-RADS 4', 'در مدل Kaiser از امتیاز ۵ به بالا بررسی بافت‌شناسی توصیه می‌شود.'],
      high: ['محدوده پرخطر', 'BI-RADS 5', 'احتمال بدخیمی بالاست؛ در صورت بیوپسی خوش‌خیم، تطابق رادیولوژی–پاتولوژی باید با دقت بررسی شود.'],
    },
    presets: 'مثال‌های هدایت‌شده', load: 'بارگذاری مسیر',
  },
}

export const PRESETS = [
  {
    id: 'fibro', score: 1, answers: { root: 'no', curve: 'persistent', margin: 'circumscribed' },
    title: { de: 'Umschriebene persistierende Mass', en: 'Circumscribed persistent mass', fa: 'توده با حاشیه واضح و منحنی پایدار' },
    note: { de: 'Typischer niedrig-riskanter Pfad; zum Beispiel bei passender Morphologie eines Fibroadenoms.', en: 'A typical low-risk path, for example with fibroadenoma-like morphology.', fa: 'یک مسیر تیپیک کم‌خطر؛ برای مثال در مورفولوژی سازگار با فیبروآدنوم.' },
  },
  {
    id: 'plateau', score: 5, answers: { root: 'no', curve: 'plateau', margin: 'irregular' },
    title: { de: 'Irregulärer Plateau-Befund', en: 'Irregular plateau lesion', fa: 'ضایعه نامنظم با منحنی پلاتو' },
    note: { de: 'Die Morphologie hebt den Befund genau über die Biopsieschwelle.', en: 'Morphology moves the lesion just above the biopsy threshold.', fa: 'مورفولوژی ضایعه را درست از آستانه بیوپسی عبور می‌دهد.' },
  },
  {
    id: 'rim', score: 8, answers: { root: 'no', curve: 'washout', enhancement: 'heterogeneous' },
    title: { de: 'Wash-out mit suspektem Enhancement', en: 'Wash-out with suspicious enhancement', fa: 'شست‌وشوی سریع با افزایش سیگنال پس از تزریق مشکوک' },
    note: { de: 'Heterogenes, Rim- oder clustered-ring Enhancement führt in den hohen Bereich.', en: 'Heterogeneous, rim or clustered-ring enhancement leads to the high range.', fa: 'افزایش سیگنال پس از تزریق از نوع ناهمگن، حلقوی یا حلقه‌های خوشه‌ای مسیر را به محدوده پرخطر می‌برد.' },
  },
  {
    id: 'rooted', score: 11, answers: { root: 'yes', curve: 'washout', edema: 'present' },
    title: { de: 'Root Sign, Wash-out und Ödem', en: 'Root sign, wash-out and oedema', fa: 'علامت ریشه‌ای (Root sign) همراه شست‌وشوی سریع و ادم' },
    note: { de: 'Kombination maximal suspekter sicherer Merkmale.', en: 'Combination of maximally suspicious definite features.', fa: 'ترکیب ویژگی‌های قطعی با بیشترین درجه شک.' },
  },
]

export const SOURCES = [
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5990997/', label: 'Dietzel & Baltzer · Insights into Imaging · 2018' },
  { href: 'https://pubmed.ncbi.nlm.nih.gov/23579418/', label: 'Baltzer et al. · European Radiology · 2013' },
  { href: 'https://pubmed.ncbi.nlm.nih.gov/40121897/', label: 'Mohammadzadeh et al. · European Journal of Radiology · 2025' },
]
