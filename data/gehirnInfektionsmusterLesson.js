import { teachingNote } from './teachingNote.js'

const L = (de, en, fa) => ({ de, en, fa })

// PDF-led educational draft, Gehirn.pdf pp. 63–68. Not a clinical protocol.
export const GEHIRN_INFEKTIONSMUSTER = {
  title: L('Infektiöse Hirnerkrankungen: Bildmuster', 'Infectious brain disease: imaging patterns', 'بیماری‌های عفونی مغز: الگوهای تصویربرداری'),
  intro: L('Ordnen Sie das Muster zuerst nach Verteilung, Diffusion und Kontrastmittelverhalten. Klinik und Labor bleiben entscheidend; die Bildgebung allein legt den Erreger nicht fest.', 'First classify the pattern by distribution, diffusion and enhancement. Clinical and laboratory data remain essential; imaging alone does not identify the pathogen.', 'ابتدا الگو را بر اساس توزیع، انتشار و enhancement دسته‌بندی کنید. داده‌های بالینی و آزمایشگاهی ضروری‌اند؛ تصویربرداری به‌تنهایی عامل بیماری را مشخص نمی‌کند.'),
  topics: [
    { id:'hiv', pages:'63–64', title:L('HIV-Enzephalopathie und wichtige Differenzialdiagnosen','HIV encephalopathy and key differentials','انسفالوپاتی HIV و افتراق‌های مهم'), ...teachingNote(L([
        ["MRT-Muster", "Das PDF zeigt ein eher symmetrisches, konfluierendes T2/FLAIR-Muster im tiefen und periventrikulären Marklager, oft mit Atrophie und ohne raumfordernden Effekt. Die dort beschriebenen Aussparungen und das fehlende Enhancement helfen beim Mustervergleich."],
        ["Abgrenzung", "PML kann asymmetrischer sein und U-Fasern einbeziehen; Lymphom und Toxoplasmose können Läsionen mit Enhancement verursachen."],
        ["Klinischer Kontext", "Diese Hinweise ersetzen weder Immunstatus noch Labor/Verlauf."]
      ], [
        ["MRI pattern", "The PDF shows a relatively symmetric, confluent T2/FLAIR pattern in deep and periventricular white matter, often with atrophy and no mass effect. The described sparing and lack of enhancement help compare patterns."],
        ["Differential diagnosis", "PML may be more asymmetric and involve U-fibres; lymphoma and toxoplasmosis may produce enhancing lesions."],
        ["Clinical context", "These clues do not replace immune status, laboratory data or follow-up."]
      ], [
        ["الگوی MRI", "PDF الگویی نسبتاً متقارن و همگرا در ماده سفید عمقی و اطراف بطنی، اغلب همراه آتروفی و بدون اثر توده‌ای نشان می‌دهد. نواحی سالم‌مانده و نبود enhancement به مقایسه الگو کمک می‌کند."],
        ["افتراق", "PML ممکن است نامتقارن‌تر باشد و فیبرهای U را درگیر کند؛ لنفوم و توکسوپلاسموز می‌توانند ضایعات enhancement‌شونده بدهند."],
        ["زمینهٔ بالینی", "این سرنخ‌ها جایگزین وضعیت ایمنی، آزمایش یا پیگیری نیستند."]
      ]))},
    { id:'hsv', pages:'65–66', title:L('HSV-Enzephalitis: limbisches Verteilungsmuster','HSV encephalitis: a limbic distribution pattern','انسفالیت HSV: الگوی توزیع لیمبیک'), ...teachingNote(L([
        ["Verteilung", "Im PDF werden medialer Temporallappen, Insula und inferofrontale Areale betont; die Basalganglien sind typischerweise ausgespart."],
        ["MRT-Signale", "DWI kann früh auffällig sein, FLAIR zeigt die betroffenen Areale ebenfalls. Blutprodukte und gyrale oder leptomeningeale Aufnahme können vorkommen."],
        ["Differenzialdiagnosen", "Limbische Enzephalitis, periiktale Veränderungen und Gliom sind wichtige Differenzialdiagnosen."],
        ["Zeitkritische Therapie", "Der PDF-Text nennt Aciclovir als zeitkritische Therapie; diese Lektion ist kein Behandlungsalgorithmus."]
      ], [
        ["Distribution", "The PDF emphasizes the mesial temporal lobes, insula and inferofrontal regions, with typical sparing of the basal ganglia."],
        ["MRI findings", "DWI may become abnormal early; FLAIR also shows the involved regions. Blood products and gyral or leptomeningeal enhancement may occur."],
        ["Differential diagnoses", "Limbic encephalitis, peri-ictal change and glioma are important differentials."],
        ["Time-sensitive therapy", "The PDF identifies aciclovir as time-critical treatment; this lesson is not a treatment algorithm."]
      ], [
        ["توزیع", "PDF لوب تمپورال داخلی (مزیال)، اینسولا و نواحی پیشانی تحتانی را برجسته می‌کند و معمولاً عقده‌های قاعده‌ای سالم می‌مانند."],
        ["یافته‌های MRI", "DWI ممکن است زودتر غیرطبیعی شود و FLAIR نیز نواحی درگیر را نشان می‌دهد. محصولات خونی و enhancement ژیرال یا لپتومننژیال ممکن‌اند."],
        ["تشخیص‌های افتراقی", "انسفالیت لیمبیک، تغییرات پری‌ایکتال و گلیوما افتراق‌های مهم‌اند."],
        ["درمان زمان‌حساس", "PDF به آسیکلوویر به‌عنوان درمان زمان‌حساس اشاره می‌کند؛ این درس الگوریتم درمانی نیست."]
      ]))},
    { id:'abszess', pages:'67–68', title:L('Abszess oder nekrotische Metastase?','Abscess or necrotic metastasis?','آبسه یا متاستاز نکروتیک؟'), ...teachingNote(L([
        ["Gemeinsame Zeichen", "Beide können einen Ring und perifokales Ödem zeigen."],
        ["Diffusion und Rand", "Das PDF hebt beim reifen Abszess ein zentral DWI-hohes Signal mit niedrigem ADC sowie einen eher glatten, dünnen Ring hervor; eine nekrotische Metastase zeigt häufig andere zentrale Diffusions- und Randmuster."],
        ["Fallstrick", "Hämorrhagische Tumoren können die Diffusion verfälschen: SWI/T2* und klinischer Kontext ergänzen. Kein einzelnes Zeichen ist absolut."]
      ], [
        ["Shared findings", "Both may show a ring and surrounding oedema."],
        ["Diffusion and rim", "For a mature abscess, the PDF emphasizes central DWI hyperintensity with low ADC and a relatively smooth, thin rim; a necrotic metastasis often has different central diffusion and rim patterns."],
        ["Pitfall", "Haemorrhagic tumours can confound diffusion: add SWI/T2* and clinical context. No single sign is absolute."]
      ], [
        ["یافته‌های مشترک", "هر دو ممکن است حلقه و ادم پیرامونی داشته باشند."],
        ["انتشار و حاشیه", "برای آبسه بالغ، PDF سیگنال بالای مرکزی در DWI با ADC پایین و حلقه نسبتاً صاف و نازک را برجسته می‌کند؛ متاستاز نکروتیک اغلب الگوی انتشار مرکزی و حاشیه متفاوت دارد."],
        ["دام تشخیصی", "تومور خونریزی‌دهنده ممکن است انتشار را مخدوش کند؛ SWI/T2* و زمینه بالینی را اضافه کنید. هیچ نشانه‌ای مطلق نیست."]
      ]))},
  ],
  prompt: L('Bei einer ringförmigen Läsion mit Ödem prüfen Sie zuerst das Zentrum in DWI und ADC, dann den Rand in T2 und nach Kontrastmittel. Beweist diese Kombination allein einen Abszess? Nein; beziehen Sie SWI/T2*, Anzahl, Infektions- oder Tumorkontext und klinische Daten ein.', 'For a ring-enhancing lesion with oedema, inspect the centre on DWI and ADC, then compare the rim on T2 and post-contrast images. Does this alone prove an abscess? No; correlate with SWI/T2*, multiplicity, infectious or tumour context and clinical data.', 'در ضایعه حلقوی همراه ادم، ابتدا مرکز را در DWI و ADC و سپس حاشیه را در T2 و تصاویر پس از کنتراست بررسی کنید. آیا این به‌تنهایی آبسه را ثابت می‌کند؟ خیر؛ با SWI/T2*، تعداد ضایعات، زمینه عفونی یا توموری و داده‌های بالینی تطبیق دهید.'),
  source: L("Epidemiologie, Prozentwerte, diagnostische Schwellen und Behandlungsschemata sind nicht unabhängig validiert und werden hier nicht als Regeln gelehrt.", "Epidemiology, percentages, diagnostic thresholds and treatment regimens have not been independently validated and are not taught here as rules.", "اپیدمیولوژی، درصدها، آستانه‌های تشخیصی و طرح‌های درمانی مستقلاً اعتبارسنجی نشده‌اند و به‌عنوان قاعده آموزش داده نمی‌شوند."),
}
