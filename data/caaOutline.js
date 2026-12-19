const L = (de, en, fa) => ({ de, en, fa })
export const CT_TITLE = L('CT und Edinburgh-Kriterien', 'CT and Edinburgh criteria', 'سی‌تی و معیارهای ادینبورگ')
export const CAA_CHAPTERS = [
  { id: 'grundlagen', icon: 'brain', title: L('Grundlagen', 'Foundations', 'مبانی') },
  { id: 'klinik', icon: 'clinical', title: L('Klinische Manifestationen', 'Clinical manifestations', 'تظاهرات بالینی') },
  { id: 'ct-edinburgh', icon: 'ct', title: CT_TITLE },
  { id: 'mrt-diagnostik', icon: 'scan', title: L('MRT-Diagnostik', 'MRI assessment', 'ارزیابی با MRI') },
  { id: 'differenzial', icon: 'vessel', title: L('Differenzialdiagnose', 'Differential diagnosis', 'تشخیص افتراقی') },
  { id: 'fallbeispiele', icon: 'case', title: L('Fallbeispiele', 'Case examples', 'نمونه‌های بالینی') },
  { id: 'takehome', icon: 'spark', title: 'Take Home Message', emphasis: true },
]
export const CAA_TRACKED_IDS = CAA_CHAPTERS.filter(s => !s.emphasis).map(s => s.id)
export const CAA_OVERVIEW = {
  title: L('Zerebrale Amyloidangiopathie', 'Cerebral amyloid angiopathy', 'آنژیوپاتی آمیلوئید مغزی'),
  takehome: [
    {
      title: L('Bei lobären Blutungen im Alter an CAA denken.', 'Consider CAA in older patients with lobar haemorrhage.', 'در سالمندان با خونریزی لوبار، CAA را در نظر بگیرید.'),
      detail: L('Typisch sind lobäre Hirnblutungen, kortikale oder subkortikale Mikroblutungen und oberflächliche Blutungszeichen. Tiefe Blutungen sprechen eher für hypertensive Arteriolosklerose.', 'Typical findings are lobar haemorrhages, cortical or subcortical microbleeds and superficial bleeding markers. Deep haemorrhages favour hypertensive arteriolosclerosis.', 'خونریزی لوبار، میکروخونریزی قشری یا زیرقشری و نشانه‌های خونریزی سطحی از یافته‌های معمول هستند. خونریزی عمقی بیشتر به نفع آرتریولواسکلروز مرتبط با فشار خون است.'),
    },
    {
      title: L('SWI oder T2*-GRE gehört zur CAA-Abklärung.', 'Include SWI or T2*-GRE when investigating CAA.', 'در بررسی CAA، از SWI یا T2*-GRE استفاده کنید.'),
      detail: L('Diese Sequenzen zeigen Mikroblutungen und kortikale superfizielle Siderose. Ergänzend FLAIR für akutes sulkales Blut und Marklagerveränderungen sowie T2 für erweiterte perivaskuläre Räume beurteilen.', 'These sequences reveal microbleeds and cortical superficial siderosis. Also assess FLAIR for acute sulcal blood and white matter changes, and T2 for enlarged perivascular spaces.', 'این سکانس‌ها میکروخونریزی و سیدروز سطحی قشری را نشان می‌دهند. FLAIR را برای خون حاد در Sulci و تغییرات مادهٔ سفید، و T2 را برای فضاهای گشادشده اطراف عروقی نیز بررسی کنید.'),
    },
    {
      title: L('Wandernde Parästhesien können ein Blutungssymptom sein.', 'Spreading paraesthesias can be a symptom of bleeding.', 'پارستزی گسترش‌یابنده می‌تواند از علائم خونریزی باشد.'),
      detail: L('Transiente fokale neurologische Episoden (TFNE) können bei Konvexitäts-SAH oder kortikaler superfizieller Siderose auftreten. Blutungssensitive MRT-Sequenzen prüfen, bevor die Episoden als TIA eingeordnet werden.', 'Transient focal neurological episodes (TFNE) can occur with convexity SAH or cortical superficial siderosis. Review blood-sensitive MRI sequences before classifying these episodes as TIA.', 'اپیزودهای گذرای علائم عصبی کانونی (TFNE) ممکن است با SAH سطح محدب مغز یا سیدروز سطحی قشری همراه باشند. پیش از نسبت‌دادن این اپیزودها به TIA، سکانس‌های MRI حساس به خون را بررسی کنید.'),
    },
    {
      title: L('cSS erkennen: erhöhtes Risiko weiterer Hirnblutungen.', 'Recognise cSS: an increased risk of further brain haemorrhage.', 'cSS را بشناسید: خطر خونریزی مغزی مجدد بیشتر است.'),
      detail: L('Kortikale superfizielle Siderose (cSS) ist ein chronisches Blutungszeichen und mit einem erhöhten Risiko weiterer lobärer Blutungen verbunden. Im Befund klar benennen: relevant für die individuelle Abwägung antithrombotischer Therapien.', 'Cortical superficial siderosis (cSS) is a chronic bleeding marker associated with an increased risk of further lobar haemorrhage. Report it explicitly: it informs the individual risk–benefit assessment of antithrombotic treatment.', 'سیدروز سطحی قشری (cSS) نشانه خونریزی مزمن است و با خطر بیشتر خونریزی لوبار مجدد ارتباط دارد. آن را در گزارش صریح ذکر کنید؛ این یافته در سنجش فردی سود و خطر درمان‌های ضدترومبوتیک اهمیت دارد.'),
    },
    {
      title: L('Boston v2.0: Klinik und MRT müssen zusammenpassen.', 'Boston v2.0: clinical presentation and MRI must fit together.', 'Boston v2.0: علائم بالینی و MRI باید با هم سازگار باشند.'),
      detail: L('Probable CAA: mindestens zwei strikt lobäre Blutungsläsionen oder eine solche Läsion plus ein spezifischer WM-Marker. Voraussetzung sind Alter ≥50 Jahre, passende Klinik, keine tiefen Blutungsläsionen und keine andere erklärende Ursache.', 'Probable CAA requires at least two strictly lobar haemorrhagic lesions or one such lesion plus a specific white matter marker. Prerequisites are age ≥50 years, a compatible presentation, no deep haemorrhagic lesions and no alternative explanatory cause.', 'Probable CAA: دست‌کم دو ضایعهٔ ناشی از خونریزی صرفاً لوبار، یا یک ضایعه از این نوع به‌علاوه یک نشانگر اختصاصی مادهٔ سفید. پیش‌شرط‌ها: سن ⁦≥۵۰⁩ سال، علائم سازگار، نبود ضایعات ناشی از خونریزی عمقی و نبود علت توضیح‌دهنده دیگر.'),
    },
  ],
}

// Sources for the reading lesson; individual claims are mapped in docs/caa-content-review.md.
export const CAA_SOURCES = [
  { href: 'https://pubmed.ncbi.nlm.nih.gov/40023176/', label: 'PRESTIGE-AF · Anticoagulation after intracerebral haemorrhage in atrial fibrillation, 2025' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12591839/', label: 'PRESTIGE-AF · Neuroimaging markers and recurrent stroke, 2025' },
  { href: 'https://doi.org/10.1016/S1474-4422(18)30006-1', label: 'Rodrigues et al. · Edinburgh CT and genetic diagnostic criteria, 2018' },
  { href: 'https://pubmed.ncbi.nlm.nih.gov/35314501/', label: 'Simplified Edinburgh CT Criteria · External validation, 2022' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9097498/', label: 'Kozberg et al. · A practical approach to the management of cerebral amyloid angiopathy' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3414436/', label: 'Greenberg et al. · Cerebral microbleeds: a guide to detection and interpretation' },
  { href: 'https://www.ema.europa.eu/en/medicines/human/EPAR/leqembi', label: 'EMA · Leqembi · Product information (ARIA)' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5307932/', label: 'Heit et al. · Imaging of Intracranial Hemorrhage, 2017' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3328163/', label: 'Choi et al. · Differentiating Hemorrhagic Infarct and Intracerebral Hemorrhage, 2012' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10579515/', label: 'Van Ly et al. · Convexity subarachnoid haemorrhage: a practical guide, 2023' },
  { href: 'https://pubmed.ncbi.nlm.nih.gov/31945583/', label: 'Paradise et al. · PVS rating on T1-weighted and FLAIR images' },
  { href: 'https://www.frontiersin.org/journals/aging-neuroscience/articles/10.3389/fnagi.2025.1632252/full', label: 'CAA narrative review · Epidemiology and sex distribution, 2025' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3079153/', label: 'Yamada · CAA systematic review: estimated ICH contribution, 2011' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9389452/', label: 'Charidimou et al. · Boston criteria v2.0 · Lancet Neurology, 2022' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11592298/', label: 'Jensen-Kondering et al. · CAA imaging review, 2024 · Fig. 5–7, 9–11 (CC BY 4.0)' },
  { href: 'https://alz-journals.onlinelibrary.wiley.com/doi/10.1002/alz.12366', label: 'Jäkel et al. · CAA prevalence: systematic review & meta-analysis, 2022' },
  { href: 'https://pubmed.ncbi.nlm.nih.gov/34016709/', label: 'Smith et al. · CAA-related transient focal neurological episodes, 2021' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5660938/', label: 'Carmona-Iragui et al. · CAA in Down syndrome and Alzheimer disease, 2017' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10962436/', label: 'Temporal ordering of biomarkers in Dutch-type hereditary CAA, 2024' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9855754/', label: 'Koemans et al. · Sex differences in CAA onset and progression, 2023' },
  { href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12680281/', label: 'Akers et al. · Cavernous malformation consensus recommendations, 2025' },
  { href: 'https://www.ncbi.nlm.nih.gov/mesh/68016657', label: 'NLM MeSH · CAA and systemic amyloidosis' },
]
