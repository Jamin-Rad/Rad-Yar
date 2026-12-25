export const article = 'https://link.springer.com/article/10.1007/s13244-018-0611-8'
export const sources = [
  { tag: 'Kaiser Score', title: 'How to use the Kaiser score as a clinical decision rule for diagnosis in multiparametric breast MRI', citation: 'Dietzel M, Baltzer PAT. Insights Imaging. 2018, 9, 325–335.', href: article },
  { tag: 'Mass / NME', title: 'Diagnostic performance of Kaiser score in the evaluation of breast cancer using MRI', citation: 'Mohammadzadeh S et al. Eur J Radiol. 2025, 186, 112055.', href: 'https://pubmed.ncbi.nlm.nih.gov/40121897/' },
  { tag: 'BI-RADS 4', title: 'Can structured integration of BI-RADS criteria by a clinical decision rule reduce the number of unnecessary biopsies in BI-RADS 4 lesions?', citation: 'Vatteroni G, Dietzel M, Baltzer PAT. Eur Radiol. 2025.', href: 'https://pubmed.ncbi.nlm.nih.gov/39694886/' },
  { tag: 'DWI / ADC', title: 'Breast lesions on MRI in mass and non-mass enhancement', citation: 'Kaiser score and modified Kaiser score + for readers of variable experience. PMCID PMC11631689.', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11631689/' },
]

export function content(lang) {
  const t = (de, en, fa) => lang === 'fa' ? fa : lang === 'en' ? en : de
  const labels = {
    root: t('Spikulation', 'Spiculation', 'اسپیکولاسیون'),
    curve: t('Kinetik', 'Kinetics', 'کینتیک'),
    margin: t('Begrenzung', 'Margin', 'حاشیه'),
    pattern: t('Internes Enhancement', 'Internal enhancement', 'الگوی جذب داخلی'),
    edema: t('Ödem', 'Oedema', 'ادم'),
    no: t('Ohne Spikulation', 'No spiculation', 'بدون اسپیکول'),
    yes: t('Mit Spikulation', 'Spiculation present', 'با اسپیکول'),
    persistent: t('Persistierend', 'Persistent', 'افزایشی'),
    plateau: t('Plateau', 'Plateau', 'پلاتو'),
    washout: t('Washout', 'Washout', 'شست‌وشو'),
    smooth: t('Glatt', 'Circumscribed', 'صاف'),
    irregular: t('Irregulär', 'Irregular', 'نامنظم'),
    uniform: t('Homogen oder zentrifugal', 'Homogeneous or centrifugal', 'همگن یا از مرکز به محیط'),
    mixed: t('Heterogen, zentripetal oder randbetont', 'Heterogeneous, centripetal or rim', 'ناهمگن، از محیط به مرکز یا حلقوی'),
    absent: t('Kein Ödem', 'No oedema', 'بدون ادم'),
    present: t('Ödem vorhanden', 'Oedema present', 'همراه ادم'),
    low: t('Geringer Verdacht', 'Low suspicion', 'احتمال کم بدخیمی'),
    medium: t('Suspekt', 'Suspicious', 'مشکوک به بدخیمی'),
    high: t('Hochgradig suspekt', 'Highly suspicious', 'بسیار مشکوک به بدخیمی'),
  }
  const sections = [
    { id: 'orientierung', label: t('BI-RADS 3 oder 4?', 'BI-RADS 3 or 4?', 'BI-RADS ۳ یا ۴؟') },
    { id: 'merkmale', label: t('Die fünf Merkmale', 'The five features', 'پنج ویژگی') },
    { id: 'trainer', label: t('Entscheidungsbaum', 'Decision tree', 'درخت تصمیم') },
    { id: 'faelle', label: t('Vier klinische Beispiele', 'Four clinical cases', 'چهار کیس بالینی') },
    { id: 'interpretation', label: t('ADC, NME und BI-RADS', 'ADC, NME and BI-RADS', 'ADC، NME و BI-RADS') },
    { id: 'fallstricke', label: t('Merkregeln', 'Key rules', 'نکات کلیدی'), emphasis: true },
  ]
  const takeHome = [
    { title: t('Eine sichere Spikula genügt für mindestens KS 6.', 'One definite spicule means at least KS 6.', 'یک اسپیکول قطعی برای حداقل امتیاز ۶ کافی است.'),
      detail: t('Bei persistierender Kurve endet dieser Pfad direkt bei 6. Prüfe, ob wirklich ein Ausläufer der Läsion vorliegt.',
        'With persistent enhancement this path ends at 6. Confirm that the strand truly arises from the lesion.',
        'در منحنی افزایشی این مسیر مستقیماً به ۶ می‌رسد. مطمئن شوید که زائده واقعاً از ضایعه منشأ می‌گیرد.') },
    { title: t('Ohne Spikulation entscheiden bei Typ I und II der Rand, bei Typ III das Innere.',
        'Without spiculation, assess the margin for types I and II and the internal pattern for type III.',
        'بدون اسپیکول، در نوع I و II حاشیه و در نوع III الگوی جذب داخلی را بررسی کنید.'),
      detail: t('Bei einem Plateau ändert ein irregulärer Rand den Score von 2 auf 5. Beim Washout trennt das Enhancement KS 4 von KS 8.',
        'With a plateau, an irregular margin changes 2 to 5. With washout, the enhancement pattern distinguishes 4 from 8.',
        'در پلاتو، نامنظمی حاشیه امتیاز را از ۲ به ۵ می‌رساند. در شست‌وشو، الگوی جذب داخلی بین ۴ و ۸ تمایز می‌دهد.') },
    { title: t('Mit Spikulation entscheidet bei Typ II und III das Ödem.',
        'With spiculation, oedema decides the score for types II and III.',
        'با اسپیکول، در نوع II و III ادم تعیین‌کننده است.'),
      detail: t('Mit Ödem steigt der Score beim Plateau von 7 auf 10 und beim Washout von 9 auf 11.',
        'Oedema raises the score from 7 to 10 for plateau and from 9 to 11 for washout.',
        'ادم امتیاز پلاتو را از ۷ به ۱۰ و امتیاز شست‌وشو را از ۹ به ۱۱ افزایش می‌دهد.') },
  ]
  return { t, labels, sections, takeHome }
}
