export const INTRO = {
  de: 'Wie unterscheidet man normales Drüsengewebe von einer auffälligen Kontrastmittelaufnahme? Zwei histologisch gesicherte Fälle zeigen, wie Morphologie, Diffusion und Kontrastmitteldynamik in der Mamma-MRT zusammenpassen.',
  en: 'How can you distinguish normal background enhancement from a breast lesion? Two cases with histological confirmation show how morphology, diffusion and enhancement kinetics contribute to breast MRI interpretation.',
  fa: 'چگونه جذب طبیعی مادهٔ حاجب در بافت پستان را از یک ضایعه تشخیص دهیم؟ در دو مورد بالینی با تشخیص قطعی پاتولوژی، مورفولوژی ضایعه، انتشار و روند جذب مادهٔ حاجب را در MRI پستان کنار هم بررسی می‌کنیم.',
}

export function lessonContent(lang) {
  const t = (de, en, fa) => lang === 'fa' ? fa : lang === 'en' ? en : de
  const sections = [
    ['indikationen', 'target', t('Indikationen', 'Indications', 'اندیکاسیون‌ها')],
    ['technik', 'technique', t('Untersuchungstechnik', 'Examination technique', 'تکنیک انجام MRI')],
    ['sequenzen', 'layers', t('Sequenzen und Bildverarbeitung', 'Sequences and post-processing', 'سکانس‌ها و پردازش تصاویر')],
    ['fgt-bpe', 'compare', t('Drüsengewebe und BPE', 'FGT and BPE', 'بافت فیبروگلاندولار و BPE')],
    ['kinetik', 'curve', t('Kontrastmitteldynamik', 'Enhancement kinetics', 'دینامیک جذب مادهٔ حاجب')],
    ['systematik', 'workflow', t('Systematische Befundung', 'Systematic interpretation', 'تفسیر و گزارش مرحله‌به‌مرحله')],
    ['faelle', 'cases', t('Fallbeispiele', 'Clinical cases', 'موارد بالینی')],
    ['prinzip', 'check', 'Take Home Message'],
  ].map(([id, icon, label]) => ({ id, icon, label, emphasis: id === 'prinzip' }))
  const indications = [
    [t('Früherkennung', 'Screening', 'غربالگری'),
      t('Für wen ist die jährliche MRT sinnvoll?', 'Who benefits from annual MRI?', 'MRI سالانه برای چه افرادی توصیه می‌شود؟'),
      t('Bei genetisch erhöhtem Risiko, etwa durch eine pathogene BRCA1/2-Variante, oder einem Lebenszeitrisiko ab 20 % empfiehlt das ACR (2023) die jährliche Kontrastmittel-MRT ab einem Alter von 25 bis 30 Jahren. Der genaue Beginn und die ergänzende Mammographie richten sich nach dem Risikoprofil.',
        'For genetic risk such as a pathogenic BRCA1/2 variant, or a lifetime risk of at least 20%, the ACR (2023) recommends starting annual contrast-enhanced MRI at age 25–30. The exact starting age and timing of mammography depend on the risk profile.',
        'طبق توصیهٔ ACR در سال ۲۰۲۳، در افراد با خطر ژنتیکی بالا مانند حاملان واریانت بیماری‌زای BRCA1/2 یا با خطر مادام‌العمر حداقل ۲۰٪، غربالگری سالانه با MRI همراه با تزریق از ۲۵ تا ۳۰ سالگی آغاز می‌شود. سن دقیق شروع و زمان افزودن ماموگرافی به میزان و نوع خطر بستگی دارد.')],
    [t('Staging', 'Staging', 'تعیین وسعت'),
      t('Wie weit reicht das bekannte Karzinom?', 'What is the extent of the known cancer?', 'وسعت سرطان تأییدشده چقدر است؟'),
      t('Bei ausgewählten Patientinnen vor der Operation die Ausdehnung bestimmen und beide Brüste auf weitere Herde prüfen. Zusätzliche suspekte Befunde vor einer Änderung des Operationsplans abklären.',
        'In selected patients, assess local extent and look for additional lesions in both breasts before surgery. Investigate suspicious additional findings before changing the surgical plan.',
        'در بیماران منتخب پیش از جراحی، وسعت تومور و وجود کانون‌های دیگر را در هر دو پستان بررسی کنید. پیش از تغییر برنامهٔ جراحی، یافته‌های مشکوک جدید به بررسی تکمیلی نیاز دارند.')],
    [t('Therapiekontrolle', 'Response', 'پاسخ به درمان'),
      t('Wie verändert sich der Tumor unter neoadjuvanter Therapie?', 'How has the tumour responded to neoadjuvant therapy?', 'تومور چه پاسخی به درمان نئوادجوانت داده است؟'),
      t('Größe und Verteilung des verbleibenden Enhancements mit der Ausgangs-MRT vergleichen. Auch ohne sichtbare Anreicherung kann mikroskopisch Resttumor vorliegen.',
        'Compare the size and distribution of residual enhancement with baseline MRI. Microscopic disease may persist even when enhancement disappears.',
        'اندازه و توزیع Enhancement باقی‌مانده را با MRI پیش از درمان مقایسه کنید. حتی در غیاب Enhancement، احتمال باقی‌ماندن تومور میکروسکوپی وجود دارد.')],
    [t('Abklärung', 'Problem solving', 'بررسی تکمیلی'),
      t('Bleibt eine konkrete Frage offen?', 'Is a specific question unresolved?', 'کدام پرسش هنوز بی‌پاسخ مانده است؟'),
      t('Bei axillärer Metastase mit Verdacht auf einen Ursprung in der Brust kann die MRT einen in Mammographie und Ultraschall okkulten Primärtumor zeigen. Auch einzelne unklare Befunde nach vollständiger konventioneller Abklärung können eine MRT rechtfertigen.',
        'With axillary metastasis of suspected breast origin, MRI may reveal a primary tumour occult on mammography and ultrasound. Selected inconclusive findings after a full conventional work-up may also warrant MRI.',
        'در صورت متاستاز به لنف‌نود آگزیلاری با منشأ احتمالی پستان، MRI می‌تواند تومور اولیه‌ای را نشان دهد که در ماموگرافی و سونوگرافی دیده نشده است. در موارد منتخب، ابهام پس از تکمیل بررسی‌های معمول نیز می‌تواند اندیکاسیون MRI باشد.')],
    [t('Implantate', 'Implants', 'ایمپلنت'),
      t('Ist das Silikonimplantat intakt?', 'Is the silicone implant intact?', 'آیا ایمپلنت سیلیکونی سالم است؟'),
      t('Bei reiner Rupturfrage genügen spezielle Sequenzen zur Silikondarstellung ohne intravenöses Kontrastmittel. Bei Tumorverdacht ist ein anderes Protokoll erforderlich.',
        'For suspected rupture alone, use silicone-specific sequences without IV contrast. Suspected malignancy requires a different protocol.',
        'اگر هدف فقط ارزیابی پارگی ایمپلنت است، سکانس‌های اختصاصی سیلیکون بدون تزریق وریدی کافی‌اند. در صورت شک به بدخیمی، پروتکل متفاوتی لازم است.')],
  ].map(([label, title, text], key) => ({ key, label, title, text }))

  const technique = [
    [t('Lagerung', 'Positioning', 'وضعیت بیمار'),
      t('In Bauchlage hängen beide Brüste frei in den Öffnungen der Brustspule. Eingeklemmtes Gewebe und Hautfalten vor Beginn korrigieren.',
        'Position the patient prone with both breasts hanging freely in the dedicated coil. Correct skin folds or trapped tissue before scanning.',
        'بیمار به شکم می‌خوابد و هر پستان آزادانه در یکی از دهانه‌های کویل اختصاصی قرار می‌گیرد. پیش از تصویربرداری، چین پوستی و گیر افتادن بافت را برطرف کنید.')],
    [t('Abdeckung', 'Coverage', 'پوشش آناتومیک'),
      t('Auf den Planungsbildern beide Seiten bis zur Thoraxwand und die axillären Ausläufer prüfen.',
        'Check both breasts on the localisers, including the posterior tissue up to the chest wall and the axillary tails.',
        'در تصاویر لوکالایزر، پوشش کامل هر دو پستان تا دیوارهٔ قفسهٔ سینه و امتداد آگزیلاری بافت پستان را بررسی کنید.')],
    [t('Dynamik', 'Dynamic series', 'تصاویر دینامیک'),
      t('Nach der Sicherheitsprüfung eine native T1-Serie und mehrere zeitlich definierte Serien nach intravenöser Gadoliniumgabe mit gleicher Schichtplanung aufnehmen.',
        'After safety screening, acquire baseline T1 images and repeat at defined intervals after IV gadolinium using the same slice prescription.',
        'پس از بررسی ایمنی، ابتدا تصاویر T1 پیش از تزریق و سپس چند سری در زمان‌های مشخص پس از تزریق وریدی گادولینیوم با همان موقعیت برش‌ها تهیه کنید.')],
    [t('Bildqualität', 'Quality check', 'کنترل کیفیت'),
      t('Sind die Serien deckungsgleich? Ist das Fett gleichmäßig unterdrückt? Die Anreicherung in den Gefäßen hilft, die Kontrastmittelgabe zu überprüfen.',
        'Check alignment and uniform fat suppression. Vascular enhancement helps confirm contrast delivery.',
        'هم‌ترازی تصاویر و یکنواختی سرکوب سیگنال چربی را بررسی کنید. مشاهدهٔ مادهٔ حاجب در عروق به تأیید تزریق موفق کمک می‌کند.')],
  ]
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
  return { t, sections, indications, technique, steps, takeHome }
}
