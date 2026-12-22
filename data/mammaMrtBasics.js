import { QUESTION_CONTENT } from './mammaBasicsClinical'
const L = (de, en, fa) => ({ de, en, fa })

export const MAMMA_MRT_QUESTIONS = Object.fromEntries(['de', 'en', 'fa'].map(lang => [lang, QUESTION_CONTENT.map(item => ({
  id: `mamma-mrt-basics-${lang}-${item.id}`,
  tags: ['mamma-mrt-basics', 'mamma', 'mrt'],
  fach: 'mamma',
  question: item.question[lang],
  options: item.options.map((text, index) => ({ id: String.fromCharCode(65 + index), text: text[lang] })),
  correct: item.correct,
  explanation: item.explanation[lang],
  wrongExplanations: Object.fromEntries(Object.entries(item.wrongExplanations).map(([id,text]) => [id,text[lang]])),
  source: item.source,
  ...(item.plate ? { image: {
    src: '/mamma/mrt/basics/case-' + item.plate + '.jpg',
    // Display panel G of each teaching plate without showing the histology.
    panel: item.plate === 1
      ? { viewBox: '3 760 379 207', width: 750, height: 1263 }
      : { viewBox: '12 783 354 205', width: 750, height: 1337 },
    alt: L('Axiale T1-Aufnahme nach Injektion', 'Axial postcontrast T1 image', 'تصویر محوری T1 پس از تزریق')[lang],
    caption: L('Ausschnitt · rechte Brust im Bild links', 'Detail · right breast on the left', 'بخشی از تصویر · پستان راست در سمت چپ تصویر')[lang],
    credit: 'Muthuvel et al. (2024) · Fig. ' + (item.plate + 6) + 'G · CC BY 4.0',
    sourceUrl: item.source,
  } } : {}),
}))]))

const FLASHCARD_CONTENT = [
  ['Protokoll', 'Welche Funktionen hat die T1-Sequenz vor Kontrastmittel in einem Mamma-MRT-Protokoll?', 'Sie dient als Ausgangsbasis und ermöglicht die spätere Subtraktion.', 'Zusätzlich hilft sie, Fett, Blutprodukte und vorbestehend hohes T1-Signal zu erkennen.', 'Protocol', 'What are the functions of the pre-contrast T1 sequence in a breast MRI protocol?', 'It provides the baseline and enables subsequent subtraction.', 'It also helps identify fat, blood products and pre-existing high T1 signal.', 'پروتکل', 'سکانس T1 پیش از تزریق در پروتکل MRI پستان چه کاربردهایی دارد؟', 'تصویر پایه را فراهم می‌کند و تفریق تصاویر بعدی را امکان‌پذیر می‌سازد.', 'همچنین در تشخیص چربی، فرآورده‌های خونی و سیگنال بالای T1 که پیش از تزریق وجود داشته کمک‌کننده است.'],
  ['Subtraktion', 'Welchen diagnostischen Zweck erfüllt die Subtraktion in der kontrastmittelgestützten Mamma-MRT?', 'Sie hebt die Signalzunahme nach Kontrastmittelgabe hervor.', 'Dazu wird das Präkontrastbild vereinfacht vom Postkontrastbild abgezogen.', 'Subtraction', 'What diagnostic purpose does subtraction serve in contrast-enhanced breast MRI?', 'It highlights the increase in signal after injection.', 'The pre-contrast image is subtracted from the post-contrast image.', 'تفریق تصاویر', 'تفریق تصاویر در MRI پستان با تزریق چه هدف تشخیصی دارد؟', 'افزایش سیگنال پس از تزریق را برجسته می‌کند.', 'برای این کار تصویر پیش از تزریق از تصویر پس از تزریق کم می‌شود.'],
  ['MIP', 'Wofür wird die MIP bei der systematischen Auswertung einer Mamma-MRT eingesetzt?', 'Für einen schnellen Überblick über beide Brüste und zum Suchen auffälliger Enhancements.', 'Die MIP zeigt den höchsten Signalwert entlang der Blickrichtung. Überlagerungen auf den Quellbildern auflösen.', 'MIP', 'How is the MIP used during systematic breast MRI interpretation?', 'For a rapid bilateral overview and to search for suspicious enhancement.', 'MIP displays the highest signal along each line of sight. Resolve overlap on individual slices.', 'MIP', 'MIP در ارزیابی سیستماتیک MRI پستان چه کاربردی دارد؟', 'برای مرور سریع هر دو پستان و یافتن نواحی با جذب غیرطبیعی مادهٔ حاجب.', 'در MIP بیشترین سیگنال در امتداد دید نمایش داده می‌شود. برای رفع ابهام ناشی از هم‌پوشانی، برش‌های اصلی را ببینید.'],
  ['Diffusion', 'Beweist ein niedriger ADC eine maligne Brustläsion?', 'Nein. Auch gutartige Läsionen können die Diffusion einschränken.', 'DWI und ADC sind zusätzliche Bausteine und müssen mit Morphologie, T2-Signal und Kinetik korreliert werden.', 'Diffusion', 'Does a low ADC prove a breast lesion is malignant?', 'No. Benign lesions can also restrict diffusion.', 'DWI and ADC are adjuncts and must be correlated with morphology, T2 signal and kinetics.', 'انتشار', 'آیا ADC پایین در ضایعهٔ پستان بدخیمی را اثبات می‌کند؟', 'خیر. ضایعات خوش‌خیم هم ممکن است محدودیت انتشار داشته باشند.', 'DWI و ADC یافته‌های تکمیلی‌اند و باید با مورفولوژی، سیگنال T2 و دینامیک تطبیق داده شوند.'],
  ['FGT', 'Was beschreibt FGT bei der Befundung einer Mamma-MRT?', 'Die Menge des fibroglandulären Brustgewebes.', 'A steht für fast nur Fett, B für vereinzelte Anteile, C für heterogen verteiltes und D für sehr viel fibroglanduläres Gewebe.', 'FGT', 'What does FGT describe in breast MRI reporting?', 'The amount of fibroglandular breast tissue.', 'A is almost entirely fat, B scattered, C heterogeneous and D extreme fibroglandular tissue.', 'FGT', 'FGT در گزارش MRI پستان چه چیزی را توصیف می‌کند؟', 'مقدار بافت فیبروگلاندولار پستان.', 'در A تقریباً تمام بافت پستان چربی است. در B بافت فیبروگلاندولار پراکنده، در C توزیع آن ناهمگون و در D مقدار آن بسیار زیاد است.'],
  ['BPE', 'Was beschreibt BPE bei der Befundung einer kontrastmittelgestützten Mamma-MRT?', 'Die Kontrastmittelanreicherung des normalen fibroglandulären Gewebes.', 'Die BI-RADS-Kategorien sind minimal, mild, moderate und marked.', 'BPE', 'What does BPE describe in contrast-enhanced breast MRI reporting?', 'Contrast enhancement of normal fibroglandular tissue.', 'The BI-RADS categories are minimal, mild, moderate and marked.', 'BPE', 'BPE در گزارش MRI پستان با تزریق چه چیزی را توصیف می‌کند؟', 'شدت جذب مادهٔ حاجب در بافت فیبروگلاندولار طبیعی پستان.', 'شدت BPE را در چهار درجهٔ حداقل، خفیف، متوسط و شدید گزارش می‌کنیم.'],
  ['Focus', 'Was bezeichnete ein Focus im historischen BI-RADS-MRT-Lexikon?', 'Ein punktförmiges Enhancement kleiner als 5 mm.', 'Historische Definition; in BI-RADS v2025 entfällt Focus als eigenständige Befundkategorie.', 'Focus', 'What did a focus describe in the historical BI-RADS MRI lexicon?', 'A punctate enhancement smaller than 5 mm.', 'Historical definition; BI-RADS v2025 removes focus as a separate finding category.', 'کانون', 'در نسخه‌های پیشین BI-RADS، اصطلاح Focus در MRI چه معنایی داشت؟', 'کانون جذب کوچک‌تر از ۵ میلی‌متر که توصیف دقیق شکل و حاشیهٔ آن ممکن نبود.', 'در نسخهٔ ۲۰۲۵، Focus دیگر یک ردهٔ مستقل نیست.'],
  ['Mass', 'Wie ist eine Mass in der Mamma-MRT definiert und welche Merkmale werden beurteilt?', 'Eine Mass ist eine dreidimensionale Raumforderung.', 'Beurteilt werden Form, Rand, internes Enhancement und nach BI-RADS v2025 auch die T2-Signalintensität.', 'Mass', 'How is a mass defined in breast MRI and which features are assessed?', 'A mass is a three-dimensional space-occupying lesion.', 'Shape, margin and internal enhancement are assessed, together with T2 signal intensity in BI-RADS v2025.', 'توده', 'توده در MRI پستان چگونه تعریف می‌شود و چه ویژگی‌هایی ارزیابی می‌شوند؟', 'توده یک ضایعهٔ سه‌بعدی فضاگیر است.', 'شکل، حاشیه و الگوی جذب داخلی پس از تزریق و در BI-RADS v2025 شدت سیگنال T2 نیز ارزیابی می‌شوند.'],
  ['NME', 'Wie ist ein Non-Mass Enhancement in der Mamma-MRT definiert?', 'Ein vom normalen BPE abgrenzbares Enhancement ohne dreidimensionale Mass.', 'Verteilung und internes Enhancement beschreiben. Die Verteilung kann fokal, linear, segmental, regional oder diffus sein.', 'NME', 'How is non-mass enhancement defined in breast MRI?', 'Enhancement distinguishable from normal BPE without a three-dimensional mass.', 'Describe distribution and internal enhancement. Distribution may be focal, linear, segmental, regional or diffuse.', 'NME', 'تعریف NME در MRI پستان چیست؟', 'جذب مادهٔ حاجب که از BPE متمایز است اما توده تشکیل نمی‌دهد.', 'توزیع و الگوی داخلی جذب را توصیف کنید. توزیع ممکن است فوکال، خطی، سگمنتال، ناحیه‌ای یا منتشر باشد.'],
]

export const MAMMA_MRT_FLASHCARDS = FLASHCARD_CONTENT.map((item, index) => ({
  id: `mamma-mrt-basics-${String(index + 1).padStart(2, '0')}`,
  topicId: 'mamma-mrt-basics',
  category: L(item[0], item[4], item[8]),
  front: L(item[1], item[5], item[9]),
  answer: L(item[2], item[6], item[10]),
  explanation: L(item[3], item[7], item[11]),
  ...(index === 6 ? { source: 'https://cs.acr.org/-/media/ACR/NOINDEX/Research/ACRIN/Legacy-Trials/ACRIN-6667_Protocol.pdf', references: ['https://edge.sitecorecloud.io/americancoldf5f-acrorgf92a-productioncb02-3650/media/ACR/Files/RADS/BI-RADS/BI-RADS-Summary-Form-MRI.pdf'] } : {}),
}))

export const MAMMA_MRT_FLASHCARD_TOPIC = {
  id: 'mamma-mrt-basics', area: 'Mamma', chapter: 'Bildgebung · MRT', icon: 'MR', iconImage: '/fach/mamma.png', color: '#db2777', href: '/flashcards/mamma-mrt-basics',
  title: L('Mamma-MRT: Basics', 'Breast MRI: Basics', 'مبانی MRI پستان'),
  subtitle: L('Indikationen · Sequenzen · FGT/BPE · Dynamik · Fallbeispiele', 'Indications · sequences · FGT/BPE · kinetics · cases', 'اندیکاسیون‌ها · سکانس‌ها · FGT/BPE · دینامیک · موارد بالینی'),
}

MAMMA_MRT_FLASHCARDS.push(
  {
    id:'mamma-mrt-basics-risk-context', topicId:'mamma-mrt-basics', category:L('Indikation','Indication','اندیکاسیون'),
    front:L('Warum ist Symptomfreiheit bei genetischem Hochrisiko kein Grund, die MRT-Vorsorge zurückzustellen?','Why is absence of symptoms not a reason to defer MRI surveillance in genetic high risk?','چرا بی‌علامت بودن در خطر ژنتیکی بالا دلیل تعویق پایش MRI نیست؟'),
    answer:L('Screening untersucht asymptomatische Personen mit definiertem Risiko. Genetisches Hochrisiko kann regelmäßige MRT-Überwachung begründen.','Screening addresses asymptomatic people at defined risk. Genetic high risk can support regular MRI surveillance.','غربالگری برای افراد بدون علامت با خطر مشخص است. خطر ژنتیکی بالا می‌تواند پایش منظم MRI را توجیه کند.'),
    explanation:L('Das ACR empfiehlt bei genetischem Hochrisiko oder einem Lebenszeitrisiko ab 20 % die jährliche MRT ab 25–30 Jahren.','The ACR recommends annual MRI starting at ages 25–30 for genetic high risk or lifetime risk of at least 20%.','طبق توصیهٔ ACR در خطر ژنتیکی بالا یا خطر مادام‌العمر حداقل ۲۰٪، MRI سالانه از ۲۵ تا ۳۰ سالگی آغاز می‌شود.'),source:'https://pubmed.ncbi.nlm.nih.gov/37150275/',
  },
  {
    id:'mamma-mrt-basics-biopsy-limit', topicId:'mamma-mrt-basics', category:L('Abklärung','Workup','بررسی تشخیصی'),
    front:L('Was ändert eine negative MRT an der Biopsieindikation gut zugänglicher suspekter mammographischer Verkalkungen?','How does negative MRI affect biopsy of accessible suspicious mammographic calcifications?','MRI منفی چه اثری بر اندیکاسیون بیوپسی کلسیفیکاسیون مشکوک و قابل دسترس در ماموگرافی دارد؟'),
    answer:L('Sie hebt die begründete Biopsieindikation nicht auf.','It does not cancel the established biopsy indication.','با وجود MRI منفی، نمونه‌برداری همچنان لازم است.'),
    explanation:L('Die Bildführung richtet sich nach der zuverlässigen Sichtbarkeit des Zielbefunds; fehlendes Enhancement ersetzt keine Gewebeabklärung.','Guidance follows reliable visibility of the target; absent enhancement does not replace tissue assessment.','برای هدایت بیوپسی از روشی استفاده کنید که کلسیفیکاسیون‌ها را به‌وضوح نشان می‌دهد.'),source:'https://www.acr.org/-/media/ACR/Files/Practice-Parameters/MR-Contrast-Breast.pdf',
  },
  {
    id:'mamma-mrt-basics-adc-roi', topicId:'mamma-mrt-basics', category:L('ADC-Messung','ADC measurement','اندازه‌گیری ADC'),
    front:L('Wo liegt eine gezielte kleine ADC-ROI in einer heterogenen anreichernden Brustläsion?','Where is a targeted small ADC ROI placed in a heterogeneous enhancing breast lesion?','در ضایعه‌ای با جذب ناهمگن، ROI کوچک برای اندازه‌گیری ADC را کجا قرار می‌دهید؟'),
    answer:L('Im geeigneten dunkelsten ADC-Bereich des anreichernden soliden Anteils, korreliert mit DWI.','In the appropriate darkest ADC region of the enhancing solid component, correlated with DWI.','در تیره‌ترین ناحیهٔ بدون آرتیفکت در نقشهٔ ADC که متناظر با بخش جامد دارای جذب است.'),
    explanation:L('Nekrose, nicht anreichernde oder verrauschte Voxel und Artefakte vermeiden; ROI vollständig in der Läsion. ADC mit übriger Bildgebung interpretieren.','Avoid necrosis, non-enhancing or noisy voxels and artifact; keep the ROI entirely within the lesion. Interpret ADC with the other imaging.','از نکروز، وکسل‌های بدون جذب یا پرنویز و آرتیفکت اجتناب کنید؛ ROI کاملاً داخل ضایعه باشد. ADC همراه سایر تصاویر تفسیر شود.'),source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7033067/',
  },
  {
    id:'mamma-mrt-basics-subtraction-motion', topicId:'mamma-mrt-basics', category:L('Subtraktion','Subtraction','تفریق'),
    front:L('Warum müssen benachbarte helle und dunkle Subtraktionskanten nach Bewegung in den Quellbildern geprüft werden?','Why should adjacent bright and dark subtraction edges after motion be checked on source images?','چرا لبه‌های روشن و تیرهٔ مجاور در تفریق پس از حرکت باید در تصاویر اصلی بررسی شوند؟'),
    answer:L('Sie können durch Fehlregistrierung statt durch echtes Enhancement entstehen.','They may result from misregistration rather than true enhancement.','ممکن است ناشی از ناهم‌ترازی باشند، نه جذب واقعی.'),
    explanation:L('Prä-/Postkontrastbilder und Ausrichtung vergleichen, bevor eine Läsionskinetik aus dem Rand gemessen wird.','Compare pre/post-contrast images and alignment before measuring lesion kinetics from the edge.','پیش از اندازه‌گیری دینامیک ضایعه از لبه، تصاویر پیش/پس از تزریق و هم‌ترازی مقایسه شوند.'),source:'https://www.acr.org/-/media/ACR/Files/Practice-Parameters/MR-Contrast-Breast.pdf',
  },
)

// Preserve existing review IDs. New cards use stable, descriptive suffixes.
const clinicalSource = 'https://pubmed.ncbi.nlm.nih.gov/26002130/'
const protocolSource = 'https://doi.org/10.1148/radiol.2019182947'
const lexiconSource = 'https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Reporting-and-Data-Systems/BI-RADS'
const diffusionSource = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7033067/'
const study = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11487457/#FIG'
const indications = L('Indikationen','Indications','اندیکاسیون‌ها')
const kinetics = L('Dynamik','Kinetics','دینامیک')
const cases = L('Fallbeispiele','Clinical cases','موارد بالینی')

function card(key, category, source, front, answer, explanation) {
  return { id: 'mamma-mrt-basics-' + key, topicId: 'mamma-mrt-basics', category, front, answer, explanation, source }
}

MAMMA_MRT_FLASHCARDS.push(
  card('implant', indications, clinicalSource,
    L('Braucht die MRT bei reiner Frage nach einer Silikonimplantatruptur Gadolinium?',
      'Is gadolinium needed when the only question is silicone implant rupture?',
      'اگر هدف فقط بررسی پارگی ایمپلنت سیلیکونی باشد، تزریق گادولینیوم لازم است؟'),
    L('Nein. Silikonspezifische Sequenzen genügen.','No. Use silicone-specific sequences.','خیر. سکانس‌های اختصاصی سیلیکون کافی‌اند.'),
    L('Bei zusätzlichem Tumorverdacht ist eine kontrastmittelgestützte Untersuchung erforderlich.',
      'An additional concern for malignancy calls for a contrast-enhanced examination.',
      'در صورت شک هم‌زمان به بدخیمی، بررسی با تزریق مادهٔ حاجب لازم است.')),
  card('extent', indications, clinicalSource,
    L('Welche Frage beantwortet die präoperative MRT bei gesichertem Mammakarzinom?',
      'What can preoperative MRI assess in confirmed breast cancer?',
      'پس از تأیید سرطان پستان، هدف MRI پیش از جراحی چیست؟'),
    L('Tumorausdehnung und weitere Herde in beiden Brüsten.','Tumour extent and additional lesions in either breast.','تعیین وسعت تومور و جست‌وجوی کانون‌های دیگر در هر دو پستان.'),
    L('Neue suspekte Befunde vor einer Änderung des Operationsplans abklären.',
      'Investigate additional suspicious findings before changing the surgical plan.',
      'پیش از تغییر برنامهٔ جراحی، یافته‌های مشکوک جدید را بررسی کنید.')),
  card('occult', indications, clinicalSource,
    L('Axilläre Metastase mit vermutetem Ursprung in der Brust, Mammographie und Ultraschall unauffällig. Wozu dient die MRT?',
      'Axillary metastasis suggests a breast primary, but mammography and ultrasound are negative. What is MRI looking for?',
      'متاستاز آگزیلاری با منشأ احتمالی پستان وجود دارد، اما ماموگرافی و سونوگرافی منفی‌اند. هدف MRI چیست؟'),
    L('Suche nach einem okkulten Primärtumor.','To locate an occult primary tumour.','یافتن تومور اولیهٔ پنهان در پستان.'),
    L('Die MRT kann einen konventionell nicht sichtbaren Herd für die gezielte Abklärung lokalisieren.',
      'MRI may localise a lesion missed on conventional imaging for targeted assessment.',
      'MRI می‌تواند محل ضایعه‌ای را که در بررسی‌های معمول دیده نشده برای ارزیابی هدفمند مشخص کند.')),
  card('response', indications, clinicalSource,
    L('Beweist fehlendes Enhancement nach neoadjuvanter Therapie eine pathologische Komplettremission?',
      'Does absent enhancement after neoadjuvant therapy prove pathological complete response?',
      'آیا از بین رفتن جذب پس از درمان نئوادجوانت به معنی پاسخ کامل پاتولوژیک است؟'),
    L('Nein. Mikroskopische Tumorreste bleiben möglich.','No. Microscopic residual tumour may persist.','خیر. ممکن است تومور در حد میکروسکوپی باقی مانده باشد.'),
    L('Größe und Verteilung der verbleibenden Anreicherung mit der Ausgangs-MRT vergleichen.',
      'Compare the size and distribution of remaining enhancement with baseline MRI.',
      'اندازه و توزیع جذب باقی‌مانده را با MRI پیش از درمان مقایسه کنید.')),
  card('t2', L('T2-Signal','T2 signal','سیگنال T2'), protocolSource,
    L('Beweist ein hohes Signal in der fettgesättigten T2 eine einfache Zyste?',
      'Does bright signal on fat-suppressed T2 establish a simple cyst?',
      'آیا سیگنال بالا در T2 با سرکوب چربی برای تشخیص کیست ساده کافی است؟'),
    L('Nein. Auch solide Läsionen können T2-hell sein.','No. Solid lesions can also be T2 bright.','خیر. ضایعات جامد نیز ممکن است در T2 روشن باشند.'),
    L('Form, Rand und interne Kontrastmittelaufnahme prüfen. Auch Ödem ist oft T2-hell.',
      'Check shape, margins and internal enhancement. Oedema is often bright on T2 as well.',
      'شکل، حاشیه و جذب داخلی مادهٔ حاجب را بررسی کنید. ادم هم در T2 اغلب روشن است.')),
  card('shine', L('Diffusion','Diffusion','انتشار'), diffusionSource,
    L('Wie unterscheiden Sie Restriktion von T2-Shine-through bei heller DWI mit hohem b-Wert?',
      'How do you distinguish restriction from T2 shine-through on bright high-b-value DWI?',
      'اگر ضایعه در DWI با b بالا روشن باشد، چگونه محدودیت انتشار را از T2 shine-through افتراق می‌دهید؟'),
    L('Den ADC an derselben Stelle prüfen. Ein erniedrigter ADC spricht für Restriktion.',
      'Check ADC at the same site. Low ADC supports restriction.',
      'ADC را در همان محل بررسی کنید. کاهش ADC به نفع محدودیت انتشار است.'),
    L('Bei normalem oder hohem ADC kann ein langes T2 das hohe DWI-Signal erklären.',
      'With normal or high ADC, a long T2 can explain bright DWI signal.',
      'اگر ADC طبیعی یا بالا باشد، طولانی بودن T2 می‌تواند علت سیگنال بالای DWI باشد.')),
  card('bpe-symmetry', L('BPE','BPE','BPE'), lexiconSource,
    L('Wann beurteilen Sie das BPE und was dokumentieren Sie zusätzlich zum Grad?',
      'When do you assess BPE and what do you report besides its level?',
      'BPE را چه زمانی ارزیابی می‌کنید و علاوه بر شدت چه چیزی را گزارش می‌کنید؟'),
    L('Primär in der ersten Postkontrastserie. Zusätzlich die Symmetrie angeben.',
      'Primarily on the first postcontrast series. Also describe symmetry.',
      'مبنای ارزیابی اولین سری پس از تزریق است. تقارن را هم گزارش کنید.'),
    L('Bei Asymmetrie Voraufnahmen und frühere Eingriffe prüfen und eine umschriebene Läsion suchen.',
      'For asymmetric BPE, review prior studies and interventions and look for a distinct lesion.',
      'در صورت عدم تقارن، تصاویر و مداخلات قبلی را مرور کنید و به دنبال ضایعهٔ مجزا بگردید.')),
  card('early', kinetics, lexiconSource,
    L('Wie wird der frühe Signalanstieg nach BI-RADS v2025 eingeteilt?',
      'How does BI-RADS v2025 grade the early signal rise?',
      'در BI-RADS نسخهٔ ۲۰۲۵ افزایش اولیهٔ سیگنال چگونه طبقه‌بندی می‌شود؟'),
    L('Langsam unter 50 %, mittel 50–100 %, schnell über 100 %.',
      'Slow below 50%, medium from 50% to 100%, fast above 100%.',
      'آهسته کمتر از ۵۰٪، متوسط ۵۰ تا ۱۰۰٪ و سریع بیش از ۱۰۰٪.'),
    L('Das Signal der ersten 60–120 Sekunden mit dem Nativsignal vergleichen. Eine Verdopplung entspricht 100 % Anstieg und zählt noch als mittel.',
      'Compare signal in the first 60–120 seconds with baseline. Doubling is a 100% rise and still counts as medium.',
      'سیگنال ۶۰ تا ۱۲۰ ثانیهٔ نخست را با مقدار پیش از تزریق مقایسه کنید. دو برابر شدن یعنی افزایش ۱۰۰٪ و هنوز در گروه متوسط است.')),
  card('delayed', kinetics, lexiconSource,
    L('Wann liegt in der Spätphase ein Plateau vor?','What defines a delayed plateau?','معیار پلاتو در فاز تأخیری چیست؟'),
    L('Das Signal ändert sich gegenüber der Frühphase um höchstens 10 % in beide Richtungen.',
      'Signal changes by no more than 10% in either direction relative to the early phase.',
      'سیگنال نسبت به فاز اولیه حداکثر ۱۰٪ افزایش یا کاهش می‌یابد.'),
    L('Mehr als 10 % Zunahme bedeutet persistierende Anreicherung, mehr als 10 % Abfall bedeutet Washout.',
      'A rise above 10% is persistent enhancement. A fall exceeding 10% is washout.',
      'افزایش بیش از ۱۰٪ الگوی افزایشی و افت بیش از ۱۰٪ الگوی Washout است.')),
  card('kinetic-roi', kinetics, protocolSource,
    L('Wo messen Sie die Kontrastmitteldynamik einer heterogenen Läsion?',
      'Where should you sample enhancement kinetics in a heterogeneous lesion?',
      'برای بررسی منحنی جذب در یک ضایعهٔ ناهمگن، ROI را کجا قرار می‌دهید؟'),
    L('In einem früh anreichernden soliden Anteil.','In an early-enhancing solid component.','در بخش جامد با جذب زودرس مادهٔ حاجب.'),
    L('In allen Phasen dieselbe Stelle erfassen. Bewegung kann die ROI in Nachbargewebe verschieben.',
      'Sample the same site in every phase. Motion can shift the ROI into adjacent tissue.',
      'در تمام فازها محل یکسانی را بسنجید. حرکت بیمار ممکن است ROI را روی بافت مجاور بیندازد.')),
  card('report', L('Befundung','Reporting','گزارش'), lexiconSource,
    L('Was gehört nach der Läsionsbeschreibung noch in den MRT-Befund?',
      'What should follow lesion characterisation in a breast MRI report?',
      'پس از توصیف ضایعه، چه مواردی را در گزارش MRI پستان می‌آورید؟'),
    L('Begleitbefunde, BI-RADS-Kategorie und konkrete Empfehlung.',
      'Associated findings, BI-RADS assessment and a specific recommendation.',
      'یافته‌های همراه، ردهٔ BI-RADS و اقدام پیشنهادی مشخص.'),
    L('Haut, Mamille, Pektoralmuskel, Thoraxwand und sichtbare Lymphknoten systematisch prüfen.',
      'Review the skin, nipple, pectoralis muscle, chest wall and visible lymph nodes.',
      'پوست، نوک پستان، عضلهٔ پکتورال، دیوارهٔ قفسهٔ سینه و لنف‌نودهای قابل مشاهده را بررسی کنید.')),
  card('case-oval', cases, study + '7',
    L('Fall 1 · Welche Merkmale sprachen trotz Restriktion für ein Fibroadenom?',
      'Case 1 · Which features favoured fibroadenoma despite restriction?',
      'مورد اول · با وجود محدودیت انتشار، کدام یافته‌ها به نفع فیبروآدنوم بودند؟'),
    L('Ovale Form, glatte Begrenzung und homogene Anreicherung.',
      'Oval shape, circumscribed margins and uniform enhancement.',
      'شکل بیضی، حدود مشخص و جذب یکنواخت مادهٔ حاجب.'),
    L('Die Kurve zeigte ein Plateau. Die Histologie bestätigte das Fibroadenom.',
      'The delayed curve showed a plateau. Histology confirmed fibroadenoma.',
      'منحنی در فاز تأخیری پلاتو داشت. پاتولوژی فیبروآدنوم را تأیید کرد.')),
  card('case-irregular', cases, study + '8',
    L('Fall 2 · Was machte die Läsion trotz unauffälliger Mammographie suspekt?',
      'Case 2 · What made the lesion suspicious despite no obvious mammographic mass?',
      'مورد دوم · با وجود دیده نشدن تودهٔ واضح در ماموگرافی، کدام یافته‌ها مشکوک بودند؟'),
    L('Unregelmäßiger Rand, heterogene Anreicherung, Restriktion und Washout.',
      'Irregular margins, heterogeneous enhancement, restriction and washout.',
      'حاشیهٔ نامنظم، جذب ناهمگن، محدودیت انتشار و افت تأخیری سیگنال.'),
    L('Entscheidend war die Kombination der Befunde. Die Histologie ergab ein invasives duktales Karzinom.',
      'The combined findings raised suspicion. Histology showed invasive ductal carcinoma.',
      'مجموع یافته‌ها شک به بدخیمی را جذب کرد. پاتولوژی کارسینوم داکتال مهاجم را نشان داد.')),
)
