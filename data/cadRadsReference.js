// Educational reference based on the 2022 multisociety consensus (Cury et al.).
const t = (de, en = de, fa = de) => ({ de, en, fa })
const row = (code, de, en, fa) => [t(code), t(de, en, fa)]
const columns = [t('Code', 'Code', 'کد'), t('Bedeutung', 'Meaning', 'معنی')]
const base = '/referenzen/klassifikationen/'

export const CAD_RADS_REFERENCE = {
  id: 'cad-rads',
  name: t('CAD-RADS 2.0'),
  kompakt: t(
    'Koronar-CT-Angiografie: stärkste Stenose pro Patient, gesamte Plaquelast und relevante Zusatzbefunde getrennt dokumentieren.',
    'Coronary CT angiography: report maximum stenosis per patient, overall plaque burden and relevant modifiers separately.',
    'سی‌تی آنژیوگرافی کرونر: بیشترین تنگی، بار کلی پلاک و یافته‌های تکمیلی را جداگانه گزارش کنید.',
  ),
  erklaerung: t(
    'Die Stenose ist eine Einengung des Lumendurchmessers, nicht der Fläche. Berücksichtige beurteilbare Koronarsegmente mit einem Durchmesser >1,5 mm. CAD-RADS ergänzt den strukturierten Befund, ersetzt ihn aber nicht.',
    'Stenosis is measured by luminal diameter, not area. Consider evaluable coronary segments >1.5 mm in diameter. CAD-RADS complements, but does not replace, the structured report.',
    'تنگی بر اساس قطر لومن سنجیده می‌شود، نه مساحت. سگمان‌های قابل ارزیابی با قطر بیش از ۱٫۵ میلی‌متر را در نظر بگیرید. این کد مکمل گزارش ساختاریافته است، نه جایگزین آن.',
  ),
  imagePosition: 'beforeTables',
  images: [
    { src: base + 'cad-rads-stenosis.svg', alt: t(
      'Schematische Gefäße mit zunehmender Durchmesserstenose von 0 bis 100 Prozent. Die nicht diagnostische Kategorie N ist separat gezeigt.',
      'Schematic vessels with progressive diameter stenosis from 0 to 100 percent. The nondiagnostic category N is shown separately.',
      'نمای شماتیک عروق با تنگی قطری از صفر تا صد درصد. ردهٔ غیرقابل ارزیابی N جداگانه نشان داده شده است.',
    ) },
    { src: base + 'cad-rads-4b.svg', alt: t(
      'Zwei Wege zu CAD-RADS 4B: linker Hauptstamm mindestens 50 Prozent oder LAD, LCX und RCA jeweils mindestens 70 Prozent. Schematisch.',
      'Two paths to CAD-RADS 4B: left main at least 50 percent, or LAD, LCX and RCA each at least 70 percent. Schematic.',
      'دو حالت CAD-RADS 4B: تنگی تنهٔ اصلی چپ حداقل ۵۰ درصد، یا تنگی هر سه شریان LAD، LCX و RCA حداقل ۷۰ درصد. شماتیک.',
    ) },
  ],
  tables: [
    { title: t('1. Stenosegrad', '1. Stenosis severity', '۱. شدت تنگی'), cols: columns, rows: [
      row('0', 'Keine Plaque und keine Stenose.', 'No plaque and no stenosis.', 'بدون پلاک و تنگی.'),
      row('1', 'Plaque ohne Lumeneinengung oder 1–24 %.', 'Plaque without luminal narrowing or 1–24%.', 'پلاک بدون تنگی لومن، یا تنگی ۱ تا ۲۴٪.'),
      row('2', '25–49 %: leicht.', '25–49%: mild.', '۲۵ تا ۴۹٪: خفیف.'),
      row('3', '50–69 %: mittelgradig.', '50–69%: moderate.', '۵۰ تا ۶۹٪: متوسط.'),
      row('4A', '70–99 % in einem oder zwei Gefäßen, ohne 4B-Kriterium.', '70–99% in one or two vessels, without a 4B criterion.', '۷۰ تا ۹۹٪ در یک یا دو رگ، بدون معیار 4B.'),
      row('4B', 'Linker Hauptstamm ≥50 % oder alle drei Gefäße (LAD, LCX und RCA) jeweils ≥70 %.', 'Left main ≥50%, or all three vessels (LAD, LCX and RCA) each ≥70%.', 'تنهٔ اصلی چپ ≥۵۰٪، یا هر سه رگ LAD، LCX و RCA هرکدام ≥۷۰٪.'),
      row('5', '100 %: mindestens ein Totalverschluss.', '100%: at least one total occlusion.', '۱۰۰٪: دست‌کم یک انسداد کامل.'),
      row('N', 'Relevantes Segment nicht beurteilbar und in den übrigen Segmenten keine Stenose ≥50 % nachweisbar. Bei sicherer Stenose ≥50 % den belegten Grad angeben und /N anhängen.', 'A relevant segment is nondiagnostic and no stenosis ≥50% is shown in evaluable segments. If a stenosis ≥50% is confirmed, give the supported grade and append /N.', 'یک سگمان مهم قابل ارزیابی نیست و در سگمان‌های قابل ارزیابی تنگی ≥۵۰٪ دیده نمی‌شود. اگر تنگی ≥۵۰٪ قطعی است، درجهٔ قابل اثبات را بنویسید و /N اضافه کنید.'),
    ] },
    { title: t('2. Plaquelast', '2. Plaque burden', '۲. بار پلاک'), cols: columns, rows: [
      row('P1', 'Gering: 1–2 Segmente mit Plaque (SIS).', 'Mild: 1–2 segments with plaque (SIS).', 'کم: ۱ تا ۲ سگمان دارای پلاک.'),
      row('P2', 'Mäßig: 3–4 Segmente mit Plaque (SIS).', 'Moderate: 3–4 segments with plaque (SIS).', 'متوسط: ۳ تا ۴ سگمان دارای پلاک.'),
      row('P3', 'Hoch: 5–7 Segmente mit Plaque (SIS).', 'Severe: 5–7 segments with plaque (SIS).', 'زیاد: ۵ تا ۷ سگمان دارای پلاک.'),
      row('P4', 'Sehr hoch: ≥8 Segmente mit Plaque (SIS).', 'Extensive: ≥8 segments with plaque (SIS).', 'بسیار زیاد: ۸ سگمان یا بیشتر دارای پلاک.'),
    ] },
    { title: t('3. Zusatzmerkmale', '3. Modifiers', '۳. تعدیل‌کننده‌ها'), cols: columns, rows: [
      row('N', 'Nicht diagnostisches Segment. Die Regel für die Kombination mit dem Stenosegrad steht oben.', 'Nondiagnostic segment. See above for combining with the stenosis grade.', 'سگمان غیرقابل ارزیابی؛ قاعدهٔ ترکیب با درجهٔ تنگی در بالا آمده است.'),
      row('HRP', 'Mindestens zwei Merkmale in derselben Plaque: punktförmige Verkalkung, geringe Dichte <30 HU, positives Remodeling (Index >1,1), Napkin-Ring-Zeichen.', 'At least two features in the same plaque: spotty calcium, low attenuation <30 HU, positive remodelling (index >1.1), napkin-ring sign.', 'حداقل دو ویژگی در همان پلاک: کلسیفیکاسیون نقطه‌ای، دانسیته کمتر از ۳۰ HU، بازسازی مثبت (شاخص بیش از ۱٫۱)، نمای حلقهٔ دستمال‌سفره.'),
      row('I+ / I− / I±', 'Nur nach CT-FFR oder Stress-CT-Perfusion. Läsionsbezogene CT-FFR: ≤0,75 positiv, 0,76–0,80 grenzwertig, >0,80 negativ; etwa 1–2 cm distal messen. Bei Stressperfusion: reversibel / nicht reversibel / grenzwertig.', 'Only after CT-FFR or stress CT perfusion. Lesion-specific CT-FFR: ≤0.75 positive, 0.76–0.80 borderline, >0.80 negative; measure about 1–2 cm downstream. Stress perfusion: reversible / no reversible defect / borderline.', 'فقط پس از CT-FFR یا پرفیوژن استرس CT. در CT-FFR مرتبط با ضایعه: ≤۰٫۷۵ مثبت، ۰٫۷۶ تا ۰٫۸۰ مرزی، >۰٫۸۰ منفی؛ حدود ۱ تا ۲ سانتی‌متر پس از ضایعه اندازه‌گیری شود. در پرفیوژن استرس: نقص برگشت‌پذیر / بدون نقص برگشت‌پذیر / مرزی.'),
      row('S', 'Mindestens ein Koronarstent.', 'At least one coronary stent.', 'وجود دست‌کم یک استنت کرونر.'),
      row('G', 'Mindestens ein Koronarbypass. Eine durch einen offenen Bypass überbrückte native Stenose bestimmt den Grad nicht; Graft, Anastomose und distales Gefäß beurteilen.', 'At least one coronary bypass graft. A native stenosis bypassed by a patent graft does not drive the grade; assess the graft, anastomosis and distal vessel.', 'وجود دست‌کم یک بای‌پس کرونر. تنگی رگ بومی که با بای‌پس باز دور زده شده، درجه را تعیین نمی‌کند؛ گرافت، آناستوموز و رگ دیستال را ارزیابی کنید.'),
      row('E', 'Relevante nicht atherosklerotische Ausnahme, etwa Koronardissektion oder Kompression bei Koronaranomalie.', 'Significant nonatherosclerotic exception, e.g. coronary dissection or compression from a coronary anomaly.', 'یافتهٔ مهم غیرآترواسکلروتیک، مانند دایسکشن کرونر یا فشار ناشی از ناهنجاری کرونر.'),
    ] },
    { title: t('4. Befundbeispiele', '4. Reporting examples', '۴. مثال‌های گزارش'), cols: columns, rows: [
      row('1/P3', 'Maximal 20 % Stenose, Plaque in sechs Segmenten.', 'Maximum stenosis 20%; plaque in six segments.', 'بیشترین تنگی ۲۰٪ و پلاک در شش سگمان.'),
      row('3/P2/N', 'LAD 55 %, mittlere RCA nicht beurteilbar, P2 verlässlich beurteilbar.', 'LAD 55%; mid RCA nondiagnostic; P2 reliably assessable.', 'تنگی LAD برابر ۵۵٪، RCA میانی غیرقابل ارزیابی، بار پلاک P2 قابل ارزیابی.'),
      row('N/P2', 'Maximal 35 % in den beurteilbaren Segmenten, mittlere RCA nicht beurteilbar, P2 verlässlich beurteilbar.', 'Maximum 35% in evaluable segments; mid RCA nondiagnostic; P2 reliably assessable.', 'بیشترین تنگی در سگمان‌های قابل ارزیابی ۳۵٪، RCA میانی غیرقابل ارزیابی، بار پلاک P2 قابل ارزیابی.'),
      row('4B/P2', 'Linker Hauptstamm 55 %, Plaquelast P2.', 'Left main 55%; plaque burden P2.', 'تنگی تنهٔ اصلی چپ ۵۵٪ و بار پلاک P2.'),
    ] },
  ],
  detail: [
    { stage: t('Plaque ist nicht gleich Stenose', 'Plaque is not the same as stenosis', 'پلاک با تنگی یکی نیست'),
      text: t('Der SIS zählt alle Segmente mit Plaque, unabhängig von der Stenose. Alternativen sind Koronarkalkscore und visuelle Beurteilung der gesamten Plaque. Bei unterschiedlichen Ergebnissen im Konsensus die höchste ermittelte Plaquekategorie verwenden. Ohne Plaque kein P angeben.',
        'SIS counts all segments with plaque regardless of their stenosis. Alternatives include coronary calcium scoring and visual assessment of overall plaque. If methods yield different results, the consensus uses the highest assessed plaque category. Omit P when no plaque is present.',
        'SIS تعداد سگمان‌های دارای پلاک را مستقل از تنگی می‌شمارد. امتیاز کلسیم و ارزیابی دیداری کل پلاک روش‌های دیگرند. در صورت اختلاف روش‌ها، طبق سند اجماع بالاترین ردهٔ به‌دست‌آمده را به‌کار ببرید. اگر پلاک وجود ندارد، P ننویسید.') },
    { stage: t('Reihenfolge', 'Code order', 'ترتیب کد'),
      text: t('Stenosegrad / P / N / HRP / I / S / G / E. Nur zutreffende Teile angeben. Bei primär nicht diagnostischer Untersuchung steht N anstelle des Stenosegrades; P nur bei verlässlicher Einschätzung.',
        'Stenosis grade / P / N / HRP / I / S / G / E. Include only applicable parts. In a primarily nondiagnostic study, N replaces the stenosis grade; include P only if reliable.',
        'درجهٔ تنگی / P / N / HRP / I / S / G / E. فقط اجزای مربوط را بنویسید. اگر مطالعه در مجموع غیرقابل ارزیابی است، N جای درجهٔ تنگی می‌آید؛ P فقط در صورت ارزیابی قابل اعتماد.') },
    { stage: t('Klinischer Kontext', 'Clinical context', 'زمینهٔ بالینی'),
      text: t('Akute und stabile Beschwerden haben unterschiedliche Befundkonsequenzen. Die Kategorie allein ersetzt weder die klinische Beurteilung noch lokale Abläufe.',
        'Acute and stable symptoms have different reporting implications. The category alone does not replace clinical assessment or local pathways.',
        'پیامد گزارش در علائم حاد و پایدار متفاوت است. رده به‌تنهایی جای ارزیابی بالینی یا مسیرهای محلی را نمی‌گیرد.') },
  ],
  sources: [{ label: 'Cury et al. CAD-RADS 2.0 (2022), SCCT / ACC / ACR / NASCI', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9627235/' }],
}

