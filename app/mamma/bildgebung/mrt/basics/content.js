export const INTRO = {
  de: 'Wie unterscheidet man normales Drüsengewebe von einer auffälligen Kontrastmittelaufnahme? Zwei histologisch gesicherte Fälle zeigen, wie Morphologie, Diffusion und Kontrastmitteldynamik in der Mamma-MRT zusammenpassen.',
  en: 'How can you distinguish normal background enhancement from a breast lesion? Two cases with histological confirmation show how morphology, diffusion and enhancement kinetics contribute to breast MRI interpretation.',
  fa: 'چگونه جذب طبیعی مادهٔ حاجب در بافت پستان را از یک ضایعه تشخیص دهیم؟ در دو مورد بالینی با تشخیص قطعی پاتولوژی، مورفولوژی ضایعه، انتشار و روند جذب مادهٔ حاجب را در MRI پستان کنار هم بررسی می‌کنیم.',
}

export function lessonContent(lang) {
  const t = (de, en, fa) => lang === 'fa' ? fa : lang === 'en' ? en : de
  const sections = [
    ['indikationen', 'target', t('Indikationen', 'Indications', 'اندیکاسیون‌ها')],
    ['sequenzen', 'layers', t('Sequenzen und Bildverarbeitung', 'Sequences and post-processing', 'سکانس‌ها و پردازش تصاویر')],
    ['fgt-bpe', 'compare', t('Drüsengewebe und BPE', 'FGT and BPE', 'بافت فیبروگلاندولار و BPE')],
    ['kinetik', 'curve', t('Kontrastmitteldynamik', 'Enhancement kinetics', 'دینامیک جذب مادهٔ حاجب')],
    ['systematik', 'workflow', t('Systematische Befundung', 'Systematic interpretation', 'تفسیر و گزارش مرحله‌به‌مرحله')],
    ['faelle', 'cases', t('Fallbeispiele', 'Clinical cases', 'موارد بالینی')],
    ['prinzip', 'check', 'Take Home Message'],
  ].map(([id, icon, label]) => ({ id, icon, label, emphasis: id === 'prinzip' }))
  const indications = [
    ['screening', t('Hochrisiko-Screening', 'High-risk screening', 'غربالگری افراد پرخطر'),
      t('Für wen ist die jährliche MRT sinnvoll?', 'Who benefits from annual MRI?', 'MRI سالانه برای چه افرادی توصیه می‌شود؟'),
      t('Bei genetisch erhöhtem Risiko, etwa durch eine pathogene BRCA1/2-Variante, oder einem Lebenszeitrisiko ab 20 % empfiehlt das ACR (2023) die jährliche Kontrastmittel-MRT ab einem Alter von 25 bis 30 Jahren.',
        'For genetic risk such as a pathogenic BRCA1/2 variant, or a lifetime risk of at least 20%, the ACR (2023) recommends starting annual contrast-enhanced MRI at age 25–30.',
        'طبق توصیهٔ ACR در سال ۲۰۲۳، در افراد با خطر ژنتیکی بالا مانند حاملان واریانت بیماری‌زای BRCA1/2 یا با خطر مادام‌العمر حداقل ۲۰٪، غربالگری سالانه با MRI همراه با تزریق از ۲۵ تا ۳۰ سالگی آغاز می‌شود.')],
    ['staging', t('Präoperatives Staging', 'Preoperative staging', 'مرحله‌بندی پیش از جراحی'),
      t('Wie weit reicht das bekannte Karzinom?', 'What is the extent of the known cancer?', 'وسعت سرطان تأییدشده چقدر است؟'),
      t('Bei histologisch gesichertem Mammakarzinom kann die MRT helfen, die Tumorausdehnung vor der Operation genauer einzuschätzen und weitere Herde in derselben oder der gegenüberliegenden Brust zu erkennen.',
        'In patients with biopsy-proven breast cancer, preoperative MRI can help define tumour extent more precisely and detect additional lesions in either breast.',
        'در صورت تأیید سرطان پستان با بررسی پاتولوژی، MRI پیش از جراحی می‌تواند به تعیین دقیق‌تر وسعت تومور و شناسایی کانون‌های دیگر در همان پستان یا پستان مقابل کمک کند.')],
    ['response', t('Neoadjuvante Therapie', 'Neoadjuvant therapy', 'درمان نئوادجوانت'),
      t('Wie verändert sich der Tumor unter neoadjuvanter Therapie?', 'How has the tumour responded to neoadjuvant therapy?', 'تومور چه پاسخی به درمان نئوادجوانت داده است؟'),
      t('Die MRT dient zur Verlaufskontrolle des Tumoransprechens und zur Einschätzung eines möglichen Residualtumors.',
        'MRI is used to monitor tumour response during treatment and assess possible residual disease.',
        'از MRI برای پیگیری پاسخ تومور به درمان و ارزیابی احتمال باقی‌ماندن تومور استفاده می‌شود.'),
      { warning: t('Auch ohne sichtbare Anreicherung kann mikroskopisch Resttumor vorliegen.',
        'Microscopic residual tumour may be present even when no enhancement is visible.',
        'حتی اگر جذب مادهٔ حاجب دیده نشود، ممکن است بقایای میکروسکوپی تومور وجود داشته باشد.') }],
    ['occult-primary', t('Okkultes Mammakarzinom', 'Occult breast cancer', 'سرطان پستان با منشأ مخفی'),
      t('Wo liegt der Primärtumor?', 'Where is the primary tumour?', 'محل تومور اولیه کجاست؟'),
      t('Bei einer axillären Lymphknotenmetastase mit vermutetem Ursprung in der Brust kann die MRT helfen, den Primärtumor zu finden, wenn er in Mammographie und Sonographie nicht sichtbar ist.',
        'With an axillary lymph node metastasis of suspected breast origin, MRI may reveal a primary tumour occult on mammography and ultrasound.',
        'در صورت متاستاز به لنف‌نود آگزیلاری با منشأ احتمالی پستان، MRI می‌تواند تومور اولیه‌ای را نشان دهد که در ماموگرافی و سونوگرافی دیده نشده است.')],
    ['problem-solving', t('Problem Solving', 'Problem solving', 'Problem Solving'),
      t('Bleibt eine konkrete Frage offen?', 'Is a specific question unresolved?', 'کدام پرسش هنوز بی‌پاسخ مانده است؟'),
      t('Bleibt ein Befund in der Mammographie oder Sonographie trotz vollständiger Abklärung unklar, kann die MRT in ausgewählten Fällen bei der Einordnung helfen.',
        'In selected cases, MRI can help clarify a mammographic or ultrasound finding that remains indeterminate after a full conventional work-up.',
        'اگر یافته‌ای در ماموگرافی یا سونوگرافی پس از تکمیل بررسی‌های معمول همچنان مبهم باشد، در موارد منتخب MRI می‌تواند به تفسیر آن کمک کند.'), {
        examples: [
          t('Nicht sicher erklärbare Asymmetrie', 'Unexplained asymmetry', 'عدم تقارن با علت نامشخص'),
          t('Unklare Architekturstörung', 'Equivocal architectural distortion', 'اختلال مشکوک در معماری بافت پستان'),
          t('Diskrepante Befunde zwischen Mammographie und Sonographie', 'Discordant mammographic and ultrasound findings', 'ناهمخوانی یافته‌های ماموگرافی و سونوگرافی'),
          t('Schwer beurteilbare postoperative Veränderungen', 'Postoperative changes that are difficult to interpret', 'تغییرات پس از جراحی که تفسیر آن‌ها دشوار است'),
        ],
      }],
    ['implant', t('Implantatdiagnostik', 'Implant assessment', 'بررسی ایمپلنت پستان'),
      t('Ist das Silikonimplantat intakt?', 'Is the silicone implant intact?', 'آیا ایمپلنت سیلیکونی سالم است؟'),
      t('Bei reiner Rupturfrage genügen spezielle Sequenzen zur Silikondarstellung ohne intravenöses Kontrastmittel.\n\nBesteht zusätzlich Tumorverdacht, wird das Protokoll um dynamische T1-gewichtete Aufnahmen vor und nach intravenöser Kontrastmittelgabe ergänzt.',
        'For suspected rupture alone, use silicone-specific sequences without IV contrast.\n\nIf malignancy is also suspected, add dynamic T1-weighted imaging before and after IV contrast administration.',
        'اگر هدف فقط ارزیابی پارگی ایمپلنت است، سکانس‌های اختصاصی سیلیکون بدون تزریق وریدی کافی‌اند.\n\nاگر هم‌زمان به بدخیمی شک داریم، تصاویر دینامیک T1 پیش و پس از تزریق وریدی مادهٔ حاجب را به پروتکل اضافه می‌کنیم.')],
  ].map(([id, label, question, copy, extra]) => {
    const [text, followUp] = copy.split('\n\n')
    return { id, label, question, text, followUp, ...extra }
  })

  const steps = [
    [t('Fragestellung', 'Clinical question', 'پرسش بالینی'), t('Indikation, Voraufnahmen und Histologie abgleichen.', 'Review the indication, prior imaging and pathology.', 'اندیکاسیون، تصاویر قبلی و نتایج پاتولوژی را مرور کنید.')],
    [t('Technik', 'Technique', 'تکنیک'), t('Abdeckung, Bewegung, Fettsättigung und Kontrastmittelgabe prüfen. Einschränkungen dokumentieren.', 'Check coverage, motion, fat suppression and contrast delivery. Record limitations.', 'پوشش، حرکت، سرکوب چربی و تزریق را بررسی و محدودیت‌ها را ثبت کنید.')],
    ['FGT', t('Menge des fibroglandulären Gewebes auf nativen Bildern angeben.', 'Grade fibroglandular tissue on precontrast images.', 'مقدار بافت فیبروگلاندولار را در تصاویر پیش از تزریق تعیین کنید.')],
    ['BPE', t('Stärke und Symmetrie in der ersten Serie nach Kontrastmittelgabe beurteilen.', 'Grade level and symmetry on the first postcontrast series.', 'شدت و تقارن را در اولین سری پس از تزریق ارزیابی کنید.')],
    [t('Läsionssuche', 'Detection', 'جست‌وجوی ضایعه'), t('Beide Brüste in der MIP überblicken, dann Schicht für Schicht prüfen. Seite, Lage und Größe dokumentieren.', 'Survey both breasts on MIP, then review each slice. Record side, location and size.', 'ابتدا نمای کلی MIP و سپس تک‌تک برش‌های هر دو پستان را ببینید. سمت، محل و اندازه را ثبت کنید.')],
    [t('Morphologie', 'Morphology', 'مورفولوژی'), t('Bei einer Mass Form und Rand beschreiben, bei NME die Verteilung. Für beide das interne Enhancement angeben.', 'Describe shape and margins for a mass, distribution for NME and internal enhancement for both.', 'برای توده، شکل و حاشیه و برای NME، الگوی توزیع را توصیف کنید. الگوی داخلی Enhancement را برای هر دو بنویسید.')],
    [t('Sequenzvergleich', 'Correlation', 'تطبیق سکانس‌ها'), t('T2-Signal, DWI, ADC und Kinetik an derselben Stelle vergleichen.', 'Compare T2 signal, DWI, ADC and kinetics at the same site.', 'سیگنال T2، تصاویر DWI، نقشهٔ ADC و منحنی جذب را در یک محل مقایسه کنید.')],
    [t('Begleitbefunde', 'Associated findings', 'یافته‌های همراه'), t('Haut, Mamille, Pektoralmuskel, Thoraxwand und erfasste Lymphknoten beurteilen.', 'Assess skin, nipple, pectoralis, chest wall and visible nodes.', 'پوست، نوک پستان، عضلهٔ پکتورال، دیوارهٔ قفسهٔ سینه و لنف‌نودهای قابل مشاهده را بررسی کنید.')],
    [t('Beurteilung', 'Assessment', 'جمع‌بندی'), t('Alle Befunde zusammenführen, BI-RADS-Kategorie und konkrete Empfehlung angeben.', 'Integrate the findings and give a BI-RADS assessment with a specific management recommendation.', 'با جمع‌بندی یافته‌ها، ردهٔ BI-RADS و اقدام پیشنهادی را مشخص کنید.')],
  ]
  const takeHome = [
    [t('Fragestellung vor Protokoll', 'Start with the clinical question', 'انتخاب پروتکل'), t('Zur Tumorsuche gehört die Kontrastmitteldynamik. Bei reiner Implantatrupturfrage ist kein Kontrastmittel nötig.', 'Tumour detection relies on dynamic contrast imaging. Silicone implant rupture alone can be assessed without contrast.', 'برای جست‌وجوی تومور از تصاویر دینامیک با تزریق استفاده می‌شود. بررسی پارگی ایمپلنت سیلیکونی به‌تنهایی نیاز به تزریق ندارد.')],
    [t('Quellbilder prüfen', 'Check source images', 'بررسی تصاویر اصلی'), t('MIP und Subtraktion erleichtern die Suche. Bewegung kann eine Anreicherung vortäuschen.', 'MIP and subtraction aid detection. Motion can mimic enhancement.', 'MIP و تفریق تصاویر به یافتن ضایعه کمک می‌کنند. حرکت ممکن است نمای کاذب جذب مادهٔ حاجب ایجاد کند.')],
    ['FGT ≠ BPE', t('FGT beschreibt die Gewebemenge, BPE die frühe Anreicherung des normalen Parenchyms.', 'FGT describes tissue amount. BPE describes early enhancement of normal tissue.', 'FGT مقدار بافت فیبروگلاندولار و BPE شدت جذب مادهٔ حاجب در پارانشیم طبیعی را نشان می‌دهد.')],
    ['Mass · NME', t('Eine Mass nimmt Raum ein. NME hebt sich ohne Raumforderung vom BPE ab.', 'A mass occupies space. NME is distinct from BPE without forming a mass.', 'توده فضا اشغال می‌کند. در NME جذب مادهٔ حاجب از زمینه متمایز است، اما توده‌ای تشکیل نمی‌دهد.')],
    [t('Gesamtbild entscheidet', 'Integrate findings', 'تفسیر در کنار هم'), t('Morphologie mit T2, DWI/ADC und Kinetik abgleichen. Weder Diffusionsrestriktion noch Washout beweist Malignität.', 'Correlate morphology with T2, DWI/ADC and kinetics. Neither restriction nor washout proves malignancy.', 'مورفولوژی را در کنار T2، ‏DWI/ADC و دینامیک تفسیر کنید. محدودیت انتشار یا Washout به‌تنهایی بدخیمی را اثبات نمی‌کند.')],
  ].map(([title, detail]) => ({ title, detail }))
  return { t, sections, indications, steps, takeHome }
}
