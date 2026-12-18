import { HRCT_CLINICAL_REVISIONS } from './hrctClinicalRevisions'
import { HRCT_INCREASED_DENSITY_EXTRA_CARDS } from './hrctIncreasedDensityCases'

const L = (de, en, fa) => ({ de, en, fa })

const img = (src, de, en, fa, rid, pdfSource) => ({
  src,
  caption: L(de, en, fa),
  ...(rid ? { radiopaediaUrl: `https://radiopaedia.org/cases/${rid}` } : {}),
  ...(pdfSource ? { pdfSource } : {}),
})

export const HRCT_LESSONS = {
  'hrct-dichteanhebung': {
    id: 'hrct-dichteanhebung',
    slug: 'dichteanhebung',
    sourceReferences: [{ source: 'Thorax.pdf', pages: [11, 12, 13, 14, 15, 17], printedPages: [10, 11, 12, 13, 14, 16] }],
    title: L('HRCT: Dichteanhebung', 'HRCT: Increased Density', 'HRCT: افزایش دانسیته'),
    definition: L('Systematische Einordnung von Milchglas, Konsolidierung, Atelektase und pulmonalen Rundherden.', 'Systematic classification of ground-glass opacity, consolidation, atelectasis and pulmonary nodules.', 'طبقه‌بندی سیستماتیک کدورت شیشه‌مات، کنسولیدیشن، آتلکتازی و ندول‌های ریوی.'),
    heroCards: [
      { value: L('GGO', 'GGO', 'GGO'), label: L('Gefäße sichtbar', 'vessels remain visible', 'عروق قابل مشاهده'), text: L('partielle Luftverdrängung', 'partial air displacement', 'جایگزینی نسبی هوا') },
      { value: L('Konsolidierung', 'Consolidation', 'کنسولیدیشن'), label: L('Gefäße verdeckt', 'vessels obscured', 'عروق محو'), text: L('alveoläre Füllung', 'alveolar filling', 'پرشدگی آلوئولی') },
      { value: L('≤ 30 mm', '≤30 mm', '≤۳۰ میلی‌متر'), label: L('Nodulus', 'nodule', 'ندول'), text: L('darüber: Raumforderung', 'larger: mass', 'بزرگ‌تر: توده') },
    ],
    sections: [
      {
        id: 'atelektase', icon: '🫁', title: L('Atelektase & Volumenverlust', 'Atelectasis & Volume Loss', 'آتلکتازی و کاهش حجم'),
        lead: L('Für eine Atelektase ist der Volumenverlust entscheidend; eine Dichteanhebung allein genügt nicht.', 'Volume loss is the key feature of atelectasis; increased opacity alone is not enough.', 'ویژگی کلیدی آتلکتازی کاهش حجم است؛ افزایش دانسیته به‌تنهایی کافی نیست.'),
        cards: [
          { title: L('Was zeigt den Volumenverlust?', 'How to recognise volume loss', 'کاهش حجم را چگونه تشخیص دهیم؟'), text: L('Atelektase bedeutet Minderbelüftung; häufig wird Luft distal einer Bronchusobstruktion resorbiert. Das betroffene Segment oder der betroffene Lappen ist kleiner und dichter. Fissuren, Hilus, Mediastinum sowie bronchovaskuläre Strukturen können sich verlagern; das Zwerchfell kann auf der betroffenen Seite höher stehen.\nEine gleichzeitige Dichteanhebung kann bis zur Konsolidierung reichen.', 'Atelectasis is reduced ventilation; air distal to a bronchial obstruction is often resorbed. The affected segment or lobe is smaller and denser. Fissures, the hilum, mediastinum and bronchovascular structures may shift; the ipsilateral diaphragm may be elevated.\nIncreased opacity can range up to consolidation.', 'آتلکتازی به‌معنای کاهش تهویه است؛ اغلب هوای واقع در سمت دیستال انسداد برونش بازجذب می‌شود. سگمان یا لوب درگیر کوچک‌تر و متراکم‌تر است. فیشورها، ناف ریه، مدیاستن و ساختارهای برونکوواسکولار ممکن است جابه‌جا شوند؛ دیافراگم همان سمت می‌تواند بالاتر قرار گیرد.\nافزایش دانسیته ممکن است تا حد کنسولیدیشن برسد.') },
          { title: L('Rundatelektase: Worauf achten?', 'Rounded atelectasis: what to look for', 'آتلکتازی گرد: به چه نکته‌ای توجه کنیم؟'), text: L('Die pleuranahe Verdichtung ist glatt begrenzt und rundlich bis dreieckig. Bei einer viszeralen Pleuraschwiele kann Lungengewebe eingefaltet werden.\nAchten Sie auf das gebogene bronchovaskuläre Bündel, das in die Läsion einzieht und zum Hilus weist: das Kometenschweifzeichen. Es ist charakteristisch und stützt die Diagnose im passenden Kontext, aber nicht allein beweisend.', 'The pleural-based opacity is smooth and rounded to triangular. Visceral pleural scarring can fold adjacent lung.\nLook for the curving bronchovascular bundle entering the lesion and pointing toward the hilum: the comet-tail sign. It is characteristic and supports the diagnosis in context, but is not proof by itself.', 'کدورت مجاور پلور حاشیه‌ای صاف و شکلی گرد تا مثلثی دارد. اسکار پلور احشایی می‌تواند بافت ریه را تا بزند.\nدستهٔ برونکوواسکولار را دنبال کنید که خمیده وارد ضایعه می‌شود و به‌سوی ناف ریه می‌رود: علامت دم‌دنباله‌دار. این علامت شاخص است و در زمینهٔ مناسب از تشخیص حمایت می‌کند، اما به‌تنهایی اثبات‌کننده نیست.') },
        ],
        cave: L('Eine Rundatelektase kann eine periphere Neoplasie imitieren. Fehlen Pleuraabnormität, Volumenverlust oder die typische einziehende Struktur, ist die Diagnose weniger sicher; atypische Morphologie, Wachstum oder andere suspekte Zeichen verlangen eine gezielte Differenzialdiagnostik.', 'Rounded atelectasis can mimic a peripheral neoplasm. Without pleural abnormality, volume loss or the characteristic converging structures, the diagnosis is less secure; atypical morphology, growth or other suspicious findings warrant a focused differential work-up.', 'آتلکتازی گرد می‌تواند شبیه نئوپلاسم محیطی باشد. اگر ناهنجاری پلور، کاهش حجم یا ساختارهای همگرای شاخص وجود نداشته باشند، اطمینان به تشخیص کمتر است؛ مورفولوژی آتیپیک، رشد یا سایر یافته‌های مشکوک نیازمند بررسی افتراقی هدفمند است.'),
        images: [
          img('/hrct/dichteanhebung/image2.jpeg', 'Rundatelektase in der CT · Radiopaedia rID 8563; Bild in Thorax.pdf p. 11', 'Rounded atelectasis on CT · Radiopaedia case rID 8563; image reproduced in Thorax.pdf p. 11', 'آتلکتازی گرد در CT · کیس Radiopaedia با شناسه rID 8563؛ تصویر در صفحهٔ ۱۱ Thorax.pdf آمده است', 8563),
        ],
      },
      {
        id: 'ggo', icon: '🌫️', title: L('Milchglas vs. Konsolidierung', 'Ground Glass vs Consolidation', 'شیشه‌مات در برابر کنسولیدیشن'),
        lead: L('Der Unterschied ist morphologisch: Werden Gefäße und Bronchialwände noch erkannt?', 'The distinction is morphological: are vessels and bronchial walls still visible?', 'تفاوت مورفولوژیک است: آیا عروق و دیواره برونش‌ها هنوز دیده می‌شوند؟'),
        cards: [
          { title: L('Milchglas', 'Ground-glass opacity', 'کدورت شیشه‌مات'), text: L('Leichte Dichteanhebung ohne vollständige Verdeckung der Gefäße; möglich bei partieller Alveolenfüllung, interstitieller Verdickung oder Kollaps.', 'Mild opacity that does not completely obscure vessels; may reflect partial alveolar filling, interstitial thickening or collapse.', 'افزایش خفیف دانسیته بدون محوشدن کامل عروق؛ ناشی از پرشدگی نسبی آلوئول، ضخیم‌شدگی بینابینی یا کلاپس.') },
          { title: L('Konsolidierung', 'Consolidation', 'کنسولیدیشن'), text: L('Dichte Alveolenfüllung verdeckt Gefäßränder; ein positives Luftbronchogramm kann erhalten bleiben.', 'Dense alveolar filling obscures vascular margins; an air bronchogram may remain visible.', 'پرشدگی متراکم آلوئول‌ها حاشیه عروق را محو می‌کند؛ ممکن است برونکوگرام هوایی باقی بماند.') },
          { title: L('Bei passender Lungenembolie', 'With a matching pulmonary embolus', 'در آمبولی ریوی منطبق'), text: L('Eine pleurabasierte keilförmige Verdichtung im Gebiet eines akut verschlossenen Lungengefäßes stützt eine embolieassoziierte Parenchymreaktion. Sie wird häufig als Infarkt bezeichnet; akut können aber Ödem und Blutung ohne Nekrose vorliegen.\nDie CT-Form allein beweist keinen Gewebsuntergang.', 'A pleural-based wedge-shaped opacity in the territory of an acutely occluded pulmonary vessel supports an embolism-associated parenchymal reaction. It is often termed infarction, but acute oedema and haemorrhage can occur without necrosis.\nCT shape alone does not prove tissue death.', 'کدورت گوه‌ای با قاعدهٔ پلورال در قلمرو رگ ریوی تازه‌مسدود، از واکنش پارانشیمی مرتبط با آمبولی حمایت می‌کند. اغلب انفارکت نامیده می‌شود، ولی ادم و خون‌ریزی حاد ممکن است بدون نکروز باشند.\nشکل CT به‌تنهایی مرگ بافتی را ثابت نمی‌کند.') },
          { title: L('Ausdehnung und Form beschreiben', 'Describe extent and shape', 'گستره و شکل را توصیف کنید'), text: L('Eine Dichteanhebung kann homogen, fleckig oder flächig/konfluierend sein. Eine rundliche Form kann eher an einen Rundherd oder eine Raumforderung denken lassen.\nDie Form allein ist nicht diagnostisch: Gefäßzeichnung, Volumenverlust und Begleitzeichen bleiben entscheidend.', 'An opacity may be homogeneous, patchy or extensive/confluent. A rounded shape may instead resemble a pulmonary nodule or mass.\nShape alone is not diagnostic: assess vessel visibility, volume loss and associated findings as well.', 'افزایش دانسیته می‌تواند یکنواخت، لکه‌ای یا گسترده/به‌هم‌پیوسته باشد. شکل گرد ممکن است بیشتر شبیه ندول یا تودهٔ ریوی باشد.\nشکل به‌تنهایی تشخیصی نیست؛ مشاهده‌پذیری عروق، کاهش حجم و یافته‌های همراه را نیز بررسی کنید.') },
        ],
        images: [
          img('/hrct/dichteanhebung/image4.jpeg', 'Milchglasverdichtung · rID 21062', 'Ground-glass opacity · rID 21062', 'کدورت شیشه‌مات · rID 21062', 21062),
          img('/hrct/dichteanhebung/image5.jpeg', 'Konsolidierung · Thorax.pdf, PDF S. 13 (Druckseite 12) · Radiopaedia rID 30227', 'Consolidation · Thorax.pdf, PDF p. 13 (printed p. 12) · Radiopaedia rID 30227', 'کنسولیدیشن · Thorax.pdf، صفحهٔ PDF ۱۳ (چاپی ۱۲) · رادیوپدیا rID 30227', 30227, 'Thorax.pdf, PDF p. 13 (printed p. 12); visible source ID: Radiopaedia rID 30227'),
          img('/hrct/dichteanhebung/image6.png', 'Reverse-Halo-/Atoll-Zeichen · Thorax.pdf, PDF S. 13 (Druckseite 12) · Radiopaedia rID 26531', 'Reverse halo/atoll sign · Thorax.pdf, PDF p. 13 (printed p. 12) · Radiopaedia rID 26531', 'علامت هالهٔ معکوس/آتول · Thorax.pdf، صفحهٔ PDF ۱۳ (چاپی ۱۲) · رادیوپدیا rID 26531', 26531, 'Thorax.pdf, PDF p. 13 (printed p. 12); visible source ID: Radiopaedia rID 26531'),
        ],
        cave: L('„Infiltrat“ ist unspezifisch. Beschreibe zuerst Milchglas, Konsolidierung, Verteilung und Begleitzeichen.', '“Infiltrate” is nonspecific. First describe GGO, consolidation, distribution and associated signs.', '«اینفیلتراسیون» غیراختصاصی است؛ ابتدا شیشه‌مات، کنسولیدیشن، توزیع و علائم همراه را توصیف کنید.'),
      },
      {
        id: 'oedem', icon: '💧', title: L('Hydrostatisches Ödem als Verteilungsmuster', 'Hydrostatic oedema as a distribution pattern', 'ادم هیدروستاتیک به‌عنوان الگوی توزیع'),
        lead: L('Die Kombination aus glatter Septenverdickung und Milchglas mit abhängiger perihilärer/basaler Betonung unterstützt ein hydrostatisches Ödem.', 'Smooth septal thickening with GGO and dependent perihilar/basal predominance supports hydrostatic oedema.', 'ترکیب ضخیم‌شدگی صاف سپتا و شیشه‌مات با غلبه وابسته به جاذبه در اطراف ناف ریه و قاعده، به نفع ادم هیدروستاتیک است.'),
        cards: [
          { title: L('Begleitzeichen', 'Associated signs', 'یافته‌های همراه'), text: L('Peribronchovaskuläres Cuffing, Flüssigkeit in Fissuren, Kardiomegalie und Pleuraergüsse können hinzukommen.', 'Peribronchovascular cuffing, fissural fluid, cardiomegaly and pleural effusions may accompany the pattern.', 'کافینگ اطراف برونش‌ـ‌عروق، مایع در فیشورها، کاردیومگالی و افیوژن پلور ممکن است همراه باشند.') },
          { title: L('Nicht-kardiogen abgrenzen', 'Distinguish non-cardiogenic oedema', 'افتراق از ادم غیرکاردیوژنیک'), text: L('Die PDF-Gegenüberstellung nennt beim nicht-kardiogenen Ödem eher periphere/fleckige Verteilung, meist normale Herzgröße und seltenere Pleuraergüsse. Das Muster bleibt kontextabhängig.', 'The PDF comparison describes non-cardiogenic oedema as more peripheral/patchy, with usually normal heart size and less frequent pleural effusions. The pattern remains context-dependent.', 'مقایسه PDF در ادم غیرکاردیوژنیک توزیع محیطی‌تر و لکه‌ای‌تر، اندازه معمولاً طبیعی قلب و افیوژن پلور کمتر را ذکر می‌کند. تفسیر الگو همچنان وابسته به زمینه است.') },
        ],
        cave: L('Die Bildmorphologie allein beweist weder eine kardiale Ursache noch den Volumenstatus. Mit Klinik und Voraufnahmen abgleichen.', 'Imaging morphology alone proves neither a cardiac cause nor volume status. Correlate with clinical context and prior studies.', 'مورفولوژی تصویر به‌تنهایی علت قلبی یا وضعیت حجم را ثابت نمی‌کند؛ با زمینه بالینی و تصاویر قبلی تطبیق دهید.'),
      },
      {
        id: 'noduli', icon: '🎯', title: L('Pulmonale Noduli & Raumforderungen', 'Pulmonary Nodules & Masses', 'ندول‌ها و توده‌های ریوی'),
        lead: L('Größe, Dichte, Morphologie und Wachstum bestimmen die Risikoeinschätzung.', 'Size, attenuation, morphology and growth determine risk assessment.', 'اندازه، دانسیته، مورفولوژی و رشد، ارزیابی خطر را تعیین می‌کنند.'),
        cards: [
          { title: L('Größenbegriffe', 'Size terminology', 'اصطلاحات اندازه'), text: L('Nodulus bis einschließlich 30 mm; Mikronodulus bezeichnet die Untergruppe unter 6 mm. Eine größere rundliche Läsion wird als Raumforderung bezeichnet. Diese Größenbegriffe legen keine Histologie fest.', 'Nodule up to and including 30 mm; micronodule denotes the subgroup below 6 mm. A larger rounded lesion is termed a mass. These size terms do not establish histology.', 'ندول تا ۳۰ میلی‌متر شامل خود این مقدار؛ میکروندول زیرگروه کمتر از ۶ میلی‌متر است. ضایعهٔ گرد بزرگ‌تر توده نامیده می‌شود. این اصطلاحات اندازه، بافت‌شناسی را تعیین نمی‌کنند.') },
          { title: L('Dichtetyp', 'Attenuation type', 'نوع دانسیته'), text: L('Solide, reine Milchglas- oder teilsolide Noduli getrennt beurteilen; die solide Komponente ist bei subsoliden Läsionen prognostisch wichtig.', 'Assess solid, pure ground-glass and part-solid nodules separately; the solid component is prognostically important in subsolid lesions.', 'ندول‌های جامد، شیشه‌مات خالص و نیمه‌جامد جداگانه ارزیابی شوند؛ جزء جامد در ضایعات ساب‌سالید اهمیت پیش‌آگهی دارد.') },
          { title: L('Perifissuraler Nodulus', 'Perifissural nodule', 'ندول پری‌فیشورال'), text: L('Typisch glatt, linsen- oder dreieckförmig und fissurennah; entspricht meist einem intrapulmonalen Lymphknoten.', 'Typically smooth, lentiform or triangular and fissure-related; usually an intrapulmonary lymph node.', 'معمولاً صاف، عدسی یا مثلثی و نزدیک فیشور؛ اغلب یک گره لنفاوی داخل‌ریوی است.') },
          { title: L('Vergleichbar messen', 'Use comparable measurements', 'اندازه‌گیری قابل‌مقایسه'), text: L('Für den Verlauf möglichst vergleichbare vorhandene dünne CT-Rekonstruktionen mit ähnlichem Filter und konsistenter Messmethode verwenden. Unterschiedliche Schichtdicken können kleine scheinbare Größenunterschiede erzeugen.\nBei teilsoliden Noduli Gesamtgröße und soliden Anteil getrennt messen: Ein wachsender solider Anteil bleibt auch bei stabilem Gesamtdurchmesser relevant.', 'For follow-up, use comparable available thin-section CT reconstructions with similar filters and a consistent measurement method where possible. Different section thicknesses can create small apparent size differences.\nMeasure overall size and solid component separately in part-solid nodules: a growing solid component remains relevant despite stable total diameter.', 'برای پیگیری، در حد امکان از بازسازی‌های نازک CT موجود و قابل‌مقایسه با فیلتر مشابه و روش اندازه‌گیری ثابت استفاده کنید. ضخامت‌های متفاوت برش می‌توانند اختلاف کوچک ظاهری در اندازه ایجاد کنند.\nدر ندول نیمه‌جامد، اندازهٔ کلی و جزء جامد را جداگانه بسنجید؛ رشد جزء جامد حتی با ثبات قطر کلی مهم است.') },
        ],
        images: [
          img('/hrct/dichteanhebung/image7.png', 'Typische und atypische perifissurale Noduli', 'Typical and atypical perifissural nodules', 'ندول‌های پری‌فیشورال تیپیک و آتیپیک'),
          img('/hrct/dichteanhebung/image8.jpeg', 'Pulmonaler Nodulus · rID 38425', 'Pulmonary nodule · rID 38425', 'ندول ریوی · rID 38425', 38425),
          img('/hrct/dichteanhebung/image9.jpeg', 'Subsolider Nodulus · rID 69260', 'Subsolid nodule · rID 69260', 'ندول ساب‌سالید · rID 69260', 69260),
        ],
      },
    ],
    takehome: [
      L('Volumenverlust trennt Atelektase von reiner alveolärer Füllung.', 'Volume loss separates atelectasis from pure alveolar filling.', 'کاهش حجم، آتلکتازی را از پرشدگی خالص آلوئولی جدا می‌کند.'),
      L('Bei Milchglas bleiben Gefäße sichtbar; Konsolidierung verdeckt sie.', 'Vessels remain visible in GGO but are obscured by consolidation.', 'در شیشه‌مات عروق دیده می‌شوند؛ کنسولیدیشن آن‌ها را محو می‌کند.'),
      L('Noduli immer nach Größe, Dichte, Rand, Lage und Wachstum einordnen.', 'Classify nodules by size, attenuation, margin, location and growth.', 'ندول را بر اساس اندازه، دانسیته، حاشیه، محل و رشد طبقه‌بندی کنید.'),
    ],
  },
  'hrct-retikulaer-nodulaer': {
    id: 'hrct-retikulaer-nodulaer', slug: 'retikulaer-nodulaer',
    sourceReferences: [{ source: 'Thorax.pdf', pages: [16, 18, 19, 20, 21], printedPages: [15, 17, 18, 19, 20] }],
    title: L('HRCT: Retikulär & Nodulär', 'HRCT: Reticular & Nodular', 'HRCT: الگوهای رتیکولار و ندولار'),
    definition: L('Verteilung schlägt Diagnose: Septen, Fissuren, Lobuluszentrum und hämatogene Streuung systematisch unterscheiden.', 'Distribution drives diagnosis: distinguish septa, fissures, lobular centres and haematogenous spread.', 'توزیع مسیر تشخیص را تعیین می‌کند: سپتا، فیشورها، مرکز لوبول و انتشار هماتوژن را تفکیک کنید.'),
    heroCards: [
      { value: L('Perilymphatisch', 'Perilymphatic', 'پری‌لنفاتیک'), label: L('Pleura/Fissuren', 'pleura/fissures', 'پلور/فیشورها'), text: L('z. B. Sarkoidose', 'e.g. sarcoidosis', 'مثلاً سارکوئیدوز') },
      { value: L('Zentrilobulär', 'Centrilobular', 'سنترلوبولار'), label: L('Pleura ausgespart', 'pleura spared', 'پلور محفوظ'), text: L('Atemwege', 'small airways', 'راه‌های هوایی کوچک') },
      { value: L('Random', 'Random', 'تصادفی'), label: L('hämatogen', 'haematogenous', 'هماتوژن'), text: L('Miliarmuster/Metastasen', 'miliary disease/metastases', 'میلیاری/متاستاز') },
    ],
    sections: [
      {
        id: 'retikulaer', icon: '🕸️', title: L('Retikuläres Muster', 'Reticular Pattern', 'الگوی رتیکولار'),
        lead: L('Septenverdickung wird als glatt, irregulär oder nodulär beschrieben und mit der Verteilung kombiniert.', 'Septal thickening is described as smooth, irregular or nodular and combined with its distribution.', 'ضخیم‌شدگی سپتا به‌صورت صاف، نامنظم یا ندولار توصیف و با توزیع ترکیب می‌شود.'),
        cards: [
          { title: L('Was bildet das feine Netz?', 'What forms the fine network?', 'شبکهٔ ظریف چگونه شکل می‌گیرد؟'), text: L('Unzählige feine lineare Verschattungen bilden ein Retikulum. Dahinter können verdickte Interlobulärsepten oder fibrotische Veränderungen stehen; das Muster allein trennt diese Ursachen nicht.', 'Numerous fine linear opacities form a reticulum. Thickened interlobular septa or fibrotic change may produce it; the pattern alone does not distinguish these causes.', 'کدورت‌های خطی ظریف و متعدد شبکه‌ای رتیکولار می‌سازند. ضخیم‌شدن سپتا‌ی بین‌لوبولی یا تغییرات فیبروتیک می‌توانند آن را ایجاد کنند؛ خود الگو این علت‌ها را از هم جدا نمی‌کند.') },
          { title: L('Wann ist ein Muster retikulonodulär?', 'When is a pattern reticulonodular?', 'چه زمانی الگو رتیکولوندولار است؟'), text: L('Wenn zum Netz aus Retikulation kleine rundliche Noduli hinzukommen. Beschreiben Sie beide Komponenten; daraus folgt allein noch keine Ätiologie.', 'When small rounded nodules are superimposed on a reticular network. Describe both components; neither alone establishes the cause.', 'وقتی ندول‌های گرد کوچک بر شبکهٔ رتیکولار افزوده شوند. هر دو جزء را توصیف کنید؛ این الگو به‌تنهایی علت را مشخص نمی‌کند.') },
          { title: L('Glatt', 'Smooth', 'صاف'), text: L('Typisch bei interstitiellem Ödem; häufig zusammen mit Milchglas, Pleuraergüssen und Kardiomegalie.', 'Typical of interstitial oedema; often accompanied by GGO, pleural effusions and cardiomegaly.', 'تیپیک ادم بینابینی؛ اغلب همراه شیشه‌مات، افیوژن پلور و کاردیومگالی.') },
          { title: L('Irregulär', 'Irregular', 'نامنظم'), text: L('Spricht mit Traktionsbronchiektasen und Architekturstörung für Fibrose.', 'With traction bronchiectasis and architectural distortion, suggests fibrosis.', 'همراه برونشکتازی کششی و اختلال معماری به نفع فیبروز است.') },
          { title: L('Wann an lymphangitische Tumorausbreitung denken?', 'When should lymphangitic tumour spread be considered?', 'چه زمانی انتشار لنفانژیتی تومور مطرح می‌شود؟'), text: L('Unregelmäßig oder nodulär verdickte Septen, häufig asymmetrisch, können bei bekannter Malignität zusammen mit Lungenknötchen oder hilärer/mediastinaler Lymphadenopathie den Verdacht stützen. Keines dieser Zeichen ist spezifisch; auch fokale oder einseitige Beteiligung beweist die Diagnose nicht.\nDie im PDF genannten festen 50-%-Anteile werden wegen unterschiedlicher Studienpopulationen und Definitionen nicht als allgemeine Häufigkeit übernommen.', 'Irregular or nodular septal thickening, often asymmetric, may support suspicion in a patient with known malignancy, especially with pulmonary nodules or hilar/mediastinal lymphadenopathy. None of these signs is specific; focal or unilateral involvement does not prove the diagnosis.\nThe PDF’s fixed 50% figures are not presented as general frequencies because study populations and definitions vary.', 'ضخیم‌شدگی نامنظم یا ندولار سپتا که اغلب نامتقارن است، در فرد دارای بدخیمی شناخته‌شده و همراه با ندول‌های ریوی یا لنفادنوپاتی هیلار/مدیاستن می‌تواند ظن را تقویت کند. هیچ‌یک از این نشانه‌ها اختصاصی نیست؛ درگیری فوکال یا یک‌طرفه نیز تشخیص را ثابت نمی‌کند.\nدرصدهای ثابت ۵۰٪ در PDF به‌دلیل تفاوت جمعیت‌ها و تعریف‌های مطالعات، به‌عنوان فراوانی عمومی ارائه نمی‌شوند.') },
          { title: L('Weitere Differenzialdiagnosen', 'Other differentials', 'تشخیص‌های افتراقی دیگر'), text: L('Lymphom kann ein ähnliches interstitielles Muster zeigen.\nBei Kindern mit HIV ist eine lymphozytäre interstitielle Pneumonie (LIP) eine seltene, kontextabhängige Differenzialdiagnose.', 'Lymphoma can show a similar interstitial pattern.\nIn children with HIV, lymphocytic interstitial pneumonia (LIP) is a rare, context-dependent differential diagnosis.', 'لنفوم می‌تواند الگوی بینابینی مشابهی نشان دهد.\nدر کودکان مبتلا به HIV، پنومونی بینابینی لنفوسیتی (LIP) یک تشخیص افتراقی نادر و وابسته به زمینه است.') },
        ],
        images: [
          img('/hrct/retikulaer-nodulaer/image10.png', 'Asymmetrische noduläre Septenverdickung bei lymphangitischer Tumorausbreitung · rID 44439', 'Asymmetric nodular septal thickening in lymphangitic tumour spread · rID 44439', 'ضخیم‌شدگی ندولار و نامتقارن سپتا در انتشار لنفانژیتی تومور · rID 44439', 44439, 'Thorax.pdf p.16; visually matched to the case frame. Local asset derivation from the PDF crop versus separate source download is undocumented; rID 44439 attribution retained, contributor/license terms not independently verified.'),
          img('/hrct/retikulaer-nodulaer/image11.jpeg', 'Kardiogenes Lungenödem · rID 33582', 'Cardiogenic pulmonary oedema · rID 33582', 'ادم کاردیوژنیک ریه · rID 33582', 33582),
          img('/hrct/retikulaer-nodulaer/image12.jpeg', 'Glatt verdickte Septen bei Ödem', 'Smooth septal thickening in oedema', 'ضخیم‌شدگی صاف سپتا در ادم'),
          img('/hrct/retikulaer-nodulaer/image13.jpeg', 'Ödem mit Milchglas und Ergüssen', 'Oedema with GGO and effusions', 'ادم با شیشه‌مات و افیوژن'),
          img('/hrct/retikulaer-nodulaer/image14.png', 'Retikulation und Honeycombing', 'Reticulation and honeycombing', 'رتیکولاسیون و هانی‌کومبینگ'),
        ],
      },
      {
        id: 'verteilung', icon: '🧭', title: L('Noduläre Verteilung', 'Nodular Distribution', 'توزیع ندولار'),
        lead: L('Die wichtigste Frage lautet nicht nur „Welche Noduli?“, sondern „Wo im sekundären Lobulus liegen sie?“', 'The key question is not only “what nodules?” but “where are they within the secondary lobule?”', 'پرسش اصلی فقط «چه ندولی؟» نیست، بلکه «در کجای لوبول ثانویه؟» است.'),
        cards: [
          { title: L('Perilymphatisch', 'Perilymphatic', 'پری‌لنفاتیک'), text: L('Entlang Pleura, Fissuren, Septen und bronchovaskulären Bündeln; klassisch Sarkoidose.', 'Along pleura, fissures, septa and bronchovascular bundles; classic for sarcoidosis.', 'در امتداد پلور، فیشورها، سپتا و باندل‌های برونکوواسکولار؛ کلاسیک برای سارکوئیدوز.') },
          { title: L('Zentrilobulär', 'Centrilobular', 'سنترلوبولار'), text: L('5–10 mm Abstand zu Pleura und Fissuren; kleine Atemwege oder peribronchioläre Prozesse.', 'A 5–10 mm gap from pleura and fissures; small-airway or peribronchiolar disease.', 'فاصله ۵–۱۰ میلی‌متری از پلور و فیشورها؛ بیماری راه هوایی کوچک یا پری‌برونشیولار.') },
          { title: L('Random', 'Random', 'تصادفی'), text: L('Gleichmäßige Beteiligung von Zentrum und Peripherie durch hämatogene Streuung.', 'Uniform central and peripheral involvement due to haematogenous spread.', 'درگیری یکنواخت مرکز و محیط بر اثر انتشار هماتوژن.') },
        ],
        images: [
          img('/hrct/retikulaer-nodulaer/image15.png', 'Algorithmus zur Nodulusverteilung', 'Algorithm for nodular distribution', 'الگوریتم توزیع ندول'),
          img('/hrct/retikulaer-nodulaer/image16.png', 'Perilymphatische Noduli bei Sarkoidose · rID 89958', 'Perilymphatic nodules in sarcoidosis · rID 89958', 'ندول‌های پری‌لنفاتیک در سارکوئیدوز · rID 89958', 89958),
          img('/hrct/retikulaer-nodulaer/image17.jpeg', 'Zentrilobuläre Noduli · rID 24616', 'Centrilobular nodules · rID 24616', 'ندول‌های سنترلوبولار · rID 24616', 24616),
          img('/hrct/retikulaer-nodulaer/image18.jpeg', 'Azinozentrische Noduli bei HP · rID 17192', 'Ill-defined centrilobular nodules in HP · rID 17192', 'ندول‌های سنترلوبولار در HP · rID 17192', 17192),
          img('/hrct/retikulaer-nodulaer/image21.jpeg', 'Random verteilte Noduli', 'Randomly distributed nodules', 'ندول‌های با توزیع تصادفی'),
        ],
      },
      {
        id: 'treeinbud', icon: '🌿', title: L('Tree-in-bud & zystische Evolution', 'Tree-in-bud & Cystic Evolution', 'Tree-in-bud و تحول کیستیک'),
        lead: L('Tree-in-bud bildet gefüllte und erweiterte zentrilobuläre Bronchiolen ab; Verteilung und Klinik grenzen die Ursache ein.', 'Tree-in-bud represents impacted and dilated centrilobular bronchioles; distribution and clinical context narrow the cause.', 'Tree-in-bud بیانگر برونشیول‌های سنترلوبولار پر و گشاد است؛ توزیع و زمینه بالینی تشخیص افتراقی را محدود می‌کند.'),
        cards: [
          { title: L('Tree-in-bud / mukoid impaktion', 'Tree-in-bud / mucus impaction', 'Tree-in-bud / انسداد مخاطی'), text: L('Verzweigte, zentrilobuläre Verdichtungen mit knospenartig erweiterten Enden entsprechen gefüllten und erweiterten Bronchiolen. Die PDF nennt Schleim oder Eiter als möglichen Inhalt und endo-/peribronchiale Entzündungen als typischen Kontext. Das Muster ist bronchiolär, keine perilymphatische Verteilung; Ursache nur mit Klinik und Verteilung einordnen.', 'Branching centrilobular opacities with bud-like dilated tips correspond to filled and dilated bronchioles. The PDF names mucus or pus as possible contents and endobronchial/peribronchial inflammation as a typical context. This is a bronchiolar, not perilymphatic pattern; interpret the cause with clinical context and distribution.', 'کدورت‌های شاخه‌دار سنترلوبولار با انتهای گشاد و جوانه‌مانند با برونشیول‌های پر و گشاد مطابقت دارند. PDF مخاط یا چرک را از محتویات احتمالی و التهاب اندوبرونشیال/پری‌برونشیال را زمینهٔ تیپیک ذکر می‌کند. این الگویی برونشیولار است، نه پری‌لنفاتیک؛ علت را با زمینهٔ بالینی و توزیع تفسیر کنید.') },
          { title: L('Langerhans-Zell-Histiozytose', 'Langerhans cell histiocytosis', 'هیستیوسیتوز سلول لانگرهانس'), text: L('Bei Rauchern entwickeln sich oberlappenbetonte Noduli zu bizarren Zysten; kostophrenische Winkel bleiben relativ ausgespart.', 'In smokers, upper-lobe nodules evolve into bizarre cysts with relative sparing of the costophrenic angles.', 'در سیگاری‌ها ندول‌های غالب لوب فوقانی به کیست‌های عجیب تبدیل می‌شوند و زوایای کوستوفرنیک نسبتاً محفوظ می‌مانند.') },
        ],
        images: [
          img('/hrct/retikulaer-nodulaer/image19.png', 'Blütenzweig als Tree-in-bud-Merkhilfe', 'Blossoming branch as a tree-in-bud mnemonic', 'شاخه شکوفه‌دار به‌عنوان یادآور Tree-in-bud'),
          img('/hrct/retikulaer-nodulaer/image20.jpeg', 'Tree-in-bud bei Bronchiolitis · Thorax.pdf, PDF-S. 20 (Druck-S. 19) · rID 12039', 'Tree-in-bud in bronchiolitis · Thorax.pdf, PDF p. 20 (printed p. 19) · rID 12039', 'الگوی Tree-in-bud در برونشیولیت · Thorax.pdf، صفحهٔ PDF ۲۰ (صفحهٔ چاپی ۱۹) · rID 12039', 12039, { source: 'Thorax.pdf', page: 20, printedPage: 19, radiopaediaId: 12039, match: 'Visually matched to the PDF p.20 axial CT panel; local asset derivation is not recorded.' }),
          img('/hrct/retikulaer-nodulaer/image22.jpeg', 'Frühe LCH mit Noduli · rID 161054', 'Early LCH with nodules · rID 161054', 'LCH اولیه با ندول · rID 161054', 161054),
          img('/hrct/retikulaer-nodulaer/image23.jpeg', 'Späte LCH mit irregulären Zysten · rID 161054', 'Late LCH with irregular cysts · rID 161054', 'LCH دیررس با کیست‌های نامنظم · rID 161054', 161054),
        ],
      },
    ],
    takehome: [
      L('Glatte Septen mit kardialen Begleitzeichen stützen Ödem; noduläre Septen können lymphangitisch sein; irreguläre Septen mit persistierenden Traktionszeichen stützen Fibrose. Keine Zuordnung ist allein beweisend.', 'Smooth septa with accompanying cardiac signs support oedema; nodular septa can reflect lymphangitic disease; irregular septa with persistent traction signs support fibrosis. None alone proves the cause.', 'سپتای صاف با نشانه‌های قلبی همراه از ادم حمایت می‌کند؛ سپتای ندولار ممکن است لنفانژیتیک باشد؛ سپتای نامنظم با نشانه‌های کششی پایدار از فیبروز حمایت می‌کند. هیچ‌کدام به‌تنهایی علت را اثبات نمی‌کنند.'),
      L('Bevorzugt fissurale/pleurale und bronchovaskuläre Noduli: perilymphatisch. Lobulär zentral mit unmittelbarer Pleuraaussparung: zentrilobulär. Auch Random-Noduli können die Pleura erreichen.', 'Preferential fissural/pleural and bronchovascular nodules: perilymphatic. Lobular central nodules sparing the immediate pleura: centrilobular. Random nodules can also reach the pleura.', 'ندول‌های ترجیحاً فیشورال/پلورال و برونکوواسکولار: پری‌لنفاتیک. ندول‌های مرکزی لوبول با حفظ بافت ریهٔ بلافاصله مجاور پلور: سنترلوبولار. ندول‌های تصادفی هم می‌توانند به پلور برسند.'),
      L('Tree-in-bud beschreibt zentrilobuläre Verzweigungen mit knospenartigen Enden, meist bei bronchiolärer Entzündung/Füllung. Es legt keinen einzelnen Erreger fest.', 'Tree-in-bud describes centrilobular branches with bud-like ends, usually with bronchiolar inflammation/filling. It does not identify a particular organism.', 'Tree-in-bud شاخه‌های سنترلوبولار با انتهای جوانه‌مانند را توصیف می‌کند که معمولاً با التهاب/پرشدگی برونشیولی همراه‌اند. عامل خاصی را تعیین نمی‌کند.'),
    ],
  },
  'hrct-architekturmuster': {
    id: 'hrct-architekturmuster', slug: 'architekturmuster',
    sourceReferences: [{ source: 'Thorax.pdf', pages: [22, 23], printedPages: [21, 22] }],
    title: L('HRCT: Architekturmuster', 'HRCT: Architectural Patterns', 'HRCT: الگوهای معماری'),
    definition: L('Honeycombing, Mosaikmuster und Crazy Paving anhand ihrer Bausteine und Verteilung sicher unterscheiden.', 'Distinguish honeycombing, mosaic attenuation and crazy paving by their components and distribution.', 'هانی‌کومبینگ، موزائیک و کریزی‌پیونگ را بر اساس اجزا و توزیع تفکیک کنید.'),
    heroCards: [
      { value: L('Honeycombing', 'Honeycombing', 'هانی‌کومبینگ'), label: L('Fibrosezeichen', 'fibrotic sign', 'نشانهٔ فیبروز'), text: L('subpleurale Zysten und Architekturverlust', 'subpleural cysts and architectural loss', 'کیست‌های ساب‌پلورال و تخریب معماری') },
      { value: L('Mosaik', 'Mosaic', 'موزائیک'), label: L('3 Mechanismen', '3 mechanisms', '۳ مکانیسم'), text: L('Lunge, Atemweg, Gefäß', 'lung, airway, vessel', 'ریه، راه هوایی، عروق') },
      { value: L('Crazy Paving', 'Crazy paving', 'کریزی‌پیونگ'), label: L('GGO + Septen', 'GGO + septa', 'GGO + سپتا'), text: L('nicht spezifisch', 'nonspecific', 'غیراختصاصی') },
    ],
    sections: [
      {
        id: 'honeycombing', icon: '🍯', title: L('Honeycombing', 'Honeycombing', 'هانی‌کومبینگ'),
        lead: L('Honeycombing ist ein Fibrosezeichen mit zerstörter Lungenarchitektur, nicht einfach eine Ansammlung beliebiger Zysten.', 'Honeycombing is a sign of fibrosis with destroyed lung architecture, not merely a collection of arbitrary cysts.', 'هانی‌کومبینگ علامت فیبروز با تخریب معماری ریه است، نه صرفاً مجموعه‌ای از کیست‌ها.'),
        cards: [
          { title: L('Morphologie', 'Morphology', 'مورفولوژی'), text: L('Benachbarte, gut abgrenzbare subpleurale Zysten; meist 3–10 mm, gelegentlich bis 25 mm. Wanddicke und Schichtung variieren.', 'Adjacent, well-defined subpleural cystic spaces, usually 3–10 mm and occasionally up to 25 mm. Wall thickness and layering vary.', 'فضاهای کیستیک مجاور و مشخص در ساب‌پلورال؛ معمولاً ۳–۱۰ میلی‌متر و گاهی تا ۲۵ میلی‌متر. ضخامت دیواره و لایه‌بندی متغیر است.') },
          { title: L('Kontext', 'Context', 'زمینه'), text: L('Zusammen mit Retikulation, Traktionsbronchiektasen und Volumenverlust; basal-subpleural typisch für UIP.', 'Occurs with reticulation, traction bronchiectasis and volume loss; basal subpleural distribution is typical of UIP.', 'همراه رتیکولاسیون، برونشکتازی کششی و کاهش حجم؛ توزیع بازال ساب‌پلورال تیپیک UIP.') },
        ],
        images: [
          img('/hrct/architekturmuster/image24.png', 'Honigwabe als morphologische Merkhilfe', 'Honeycomb as a morphological mnemonic', 'لانه زنبور به‌عنوان یادآور مورفولوژیک'),
          { ...img('/hrct/architekturmuster/image25.jpeg', 'Achte auf benachbarte subpleurale Zysten und die fibrotische Architektur.', 'Look for adjacent subpleural cysts and the surrounding fibrotic architecture.', 'به کیست‌های مجاور ساب‌پلورال و معماری فیبروتیک اطراف نگاه کنید.', 35820, { source: 'Thorax.pdf', page: 22, printedPage: 21, radiopaediaId: 35820, match: 'Local CT asset visually matches the honeycombing panel on physical p.22; local asset derivation and case frame/contributor are not independently recorded.' }), alt: L('CT mit subpleuralem Honeycombing', 'CT showing subpleural honeycombing', 'CT با هانی‌کومبینگ ساب‌پلورال') },
        ],
      },
      {
        id: 'mosaik', icon: '🧩', title: L('Mosaikmuster', 'Mosaic Attenuation', 'دانسیته موزائیک'),
        lead: L('Beim Mosaikmuster muss zuerst entschieden werden, ob die hellen oder die dunklen Areale pathologisch sind.', 'In mosaic attenuation, first decide whether the brighter or darker regions are abnormal.', 'در الگوی موزائیک ابتدا مشخص کنید نواحی روشن یا تیره پاتولوژیک‌اند.'),
        cards: [
          { title: L('Interstitiell/alveolär', 'Interstitial/alveolar', 'بینابینی/آلوئولی'), text: L('Die dichteren Areale sind abnormal und entsprechen fleckigem Milchglas.', 'The denser regions are abnormal and represent patchy GGO.', 'نواحی متراکم‌تر غیرطبیعی و نشان‌دهنده شیشه‌مات لکه‌ای هستند.') },
          { title: L('Small airways', 'Small airways', 'راه‌های هوایی کوچک'), text: L('Die dunkleren Areale sind durch Air Trapping abnormal; in Exspiration bleibt ihre Dichte niedrig.', 'The darker regions are abnormal from air trapping and remain low attenuation on expiration.', 'نواحی تیره‌تر به علت Air trapping غیرطبیعی‌اند و در بازدم کم‌دانسیته باقی می‌مانند.') },
          { title: L('Vaskulär', 'Vascular', 'عروقی'), text: L('Die dunkleren Areale sind oligämisch; kleine Gefäße und Perfusionsdefekte unterstützen die Diagnose.', 'The darker regions are oligaemic; small vessels and perfusion defects support the diagnosis.', 'نواحی تیره‌تر اولیگمیک‌اند؛ عروق کوچک و نقص پرفیوژن تشخیص را حمایت می‌کنند.') },
        ],
        images: [{ ...img('/hrct/architekturmuster/image26.jpeg', 'Vergleiche die Dichte der Areale und das Kaliber der Gefäße.', 'Compare regional attenuation and vessel calibre.', 'دانسیتهٔ نواحی و قطر عروق را با هم مقایسه کنید.', 14799, { source: 'Thorax.pdf', page: 22, printedPage: 21, radiopaediaId: 14799, match: 'Local CT asset visually matches the mosaic-attenuation panel on physical p.22; local asset derivation and case frame/contributor are not independently recorded.' }), alt: L('CT mit Mosaikattenuation', 'CT showing mosaic attenuation', 'CT با الگوی موزائیک') }],
      },
      {
        id: 'crazypaving', icon: '🧱', title: L('Crazy Paving', 'Crazy Paving', 'کریزی‌پیونگ'),
        lead: L('Crazy Paving beschreibt Milchglas mit darüberliegenden interlobulären Septen und/oder intralobulären Linien. Die Linien sind nicht in jedem Fall ausschließlich glatt.', 'Crazy paving describes ground glass with superimposed interlobular septa and/or intralobular lines. The lines need not always be exclusively smooth.', 'کریزی‌پیونگ شیشه‌مات همراه سپتاهای بین‌لوبولی و/یا خطوط داخل‌لوبولی روی آن را توصیف می‌کند. خطوط در همهٔ موارد الزاماً فقط صاف نیستند.'),
        cards: [
          { title: L('Klassische Assoziation', 'Classic association', 'ارتباط کلاسیک'), text: L('Pulmonale Alveolarproteinose, häufig geografisch begrenzt. Protein-/lipidreiches Material in den Alveolen kann Milchglas und eine überlagerte lineare Zeichnung erzeugen; das CT-Muster allein sichert die Diagnose nicht.', 'Pulmonary alveolar proteinosis, often with geographic margins. Protein-/lipid-rich material within alveoli can produce ground glass with superimposed lines; the CT pattern alone does not establish the diagnosis.', 'پروتئینوز آلوئولی ریه، اغلب با حدود جغرافیایی. مادهٔ غنی از پروتئین/چربی داخل آلوئول می‌تواند شیشه‌مات و خطوط روی آن ایجاد کند؛ خود الگوی CT تشخیص را ثابت نمی‌کند.') },
          { title: L('Wichtige DD', 'Important differentials', 'افتراق‌های مهم'), text: L('Infektion einschließlich PJP/viral, Ödem, Hämorrhagie, ARDS und Adenokarzinom.', 'Infection including PJP/viral, oedema, haemorrhage, ARDS and adenocarcinoma.', 'عفونت از جمله PJP/ویروسی، ادم، خونریزی، ARDS و آدنوکارسینوم.') },
        ],
        images: [{ ...img('/hrct/architekturmuster/image27.jpeg', 'Erkenne die Kombination aus Milchglas und glatten Septen.', 'Identify the combination of ground-glass opacity and smooth septal thickening.', 'ترکیب شیشه‌مات و ضخیم‌شدگی صاف سپتا را شناسایی کنید.', 63668, { source: 'Thorax.pdf', page: 23, printedPage: 22, radiopaediaId: 63668, match: 'Local CT asset visually matches the crazy-paving panel on physical p.23; local asset derivation and case frame/contributor are not independently recorded.' }), alt: L('CT mit Crazy-Paving-Muster', 'CT showing a crazy-paving pattern', 'CT با الگوی کریزی‌پیونگ') }],
        cave: L('Crazy Paving ist ein Muster, keine Diagnose. Akuität, Klinik und Verteilung entscheiden über die Differenzialdiagnose.', 'Crazy paving is a pattern, not a diagnosis. Acuity, clinical context and distribution determine the differential.', 'کریزی‌پیونگ یک الگو است نه تشخیص؛ حادبودن، زمینه بالینی و توزیع افتراق را تعیین می‌کنند.'),
      },
    ],
    takehome: [
      L('Honeycombing: benachbarte subpleurale zystische Räume mit Architekturverlust und weiteren Fibrosezeichen; auch eine einzelne Lage kann genügen.', 'Honeycombing consists of adjacent subpleural cystic spaces with architectural loss and other signs of fibrosis; a single layer can be sufficient.', 'هانی‌کومبینگ شامل فضاهای کیستیک مجاور ساب‌پلورال همراه با تخریب معماری و سایر نشانه‌های فیبروز است؛ یک لایه نیز می‌تواند کافی باشد.'),
      L('Beim Mosaikmuster Gefäßkaliber vergleichen und Exspirations-CT nutzen.', 'In mosaic attenuation compare vessel calibre and use expiratory CT.', 'در موزائیک قطر عروق را مقایسه و از CT بازدمی استفاده کنید.'),
      L('Crazy Paving = Milchglas + Septenverdickung; die Ursache bleibt kontextabhängig.', 'Crazy paving = GGO plus septal thickening; the cause remains context-dependent.', 'کریزی‌پیونگ = شیشه‌مات + ضخیم‌شدگی سپتا؛ علت وابسته به زمینه است.'),
    ],
    selfCheck: {question:HRCT_CLINICAL_REVISIONS['hrct-architekturmuster-05'].question,options:HRCT_CLINICAL_REVISIONS['hrct-architekturmuster-05'].options,answer:HRCT_CLINICAL_REVISIONS['hrct-architekturmuster-05'].correct,explanation:HRCT_CLINICAL_REVISIONS['hrct-architekturmuster-05'].explanation,wrongFeedback:HRCT_CLINICAL_REVISIONS['hrct-architekturmuster-05'].wrong},
  },
  'hrct-dichteminderung': {
    id: 'hrct-dichteminderung', slug: 'dichteminderung',
    sourceReferences: [{ source: 'Thorax.pdf', pages: [24, 25, 26], printedPages: [23, 24, 25] }],
    title: L('HRCT: Dichteminderung', 'HRCT: Decreased Density', 'HRCT: کاهش دانسیته'),
    definition: L('Bulla, Zyste und Kaverne anhand von Wand, Umgebung und Entstehungsmechanismus unterscheiden.', 'Distinguish bulla, cyst and cavity by wall, surrounding lung and mechanism.', 'بولا، کیست و کاویتی را بر اساس دیواره، ریه اطراف و مکانیسم تفکیک کنید.'),
    heroCards: [
      { value: L('Bulla', 'Bulla', 'بولا'), label: L('Luftraumdestruktion', 'airspace destruction', 'تخریب فضای هوایی'), text: L('sehr feine Wand', 'very fine wall', 'دیوارهٔ بسیار ظریف') },
      { value: L('Zyste', 'Cyst', 'کیست'), label: L('dünne Wand', 'thin wall', 'دیواره نازک'), text: L('runde Luftstruktur', 'round air space', 'فضای هوایی گرد') },
      { value: L('Kaverne', 'Cavity', 'کاویتی'), label: L('in Läsion', 'within a lesion', 'داخل ضایعه'), text: L('Nekrose/Drainage', 'necrosis/drainage', 'نکروز/درناژ') },
    ],
    sections: [
      {
        id: 'begriffe', icon: '⭕', title: L('Bulla, Zyste, Kaverne', 'Bulla, Cyst, Cavity', 'بولا، کیست، کاویتی'),
        lead: L('Wand, Hintergrundparenchym und Bezug zu einer anderen Läsion gemeinsam beurteilen.\nNach dem Fleischner-Glossar 2024 überlappen zystische Formen; starre Wanddickengrenzen trennen sie nicht zuverlässig.', 'Assess the wall, background lung and relation to another lesion together.\nThe Fleischner 2024 glossary recognizes overlap among cystic structures; rigid wall-thickness cutoffs do not reliably separate them.', 'دیواره، پارانشیم زمینه و ارتباط با ضایعهٔ دیگر را با هم ارزیابی کنید.\nواژه‌نامهٔ فلایشنر ۲۰۲۴ هم‌پوشانی ساختارهای کیستیک را می‌پذیرد؛ آستانهٔ ثابت ضخامت دیواره آن‌ها را با اطمینان جدا نمی‌کند.'),
        cards: [
          { title: L('Bulla', 'Bulla', 'بولا'), text: L('Lufthaltiger Raum durch Erweiterung und Destruktion distaler Lufträume, meist mit sehr feiner Wand; Begleitemphysem beachten.', 'Air-containing space from enlargement and destruction of distal airspaces, usually with a very fine wall; assess associated emphysema.', 'فضای هوادار ناشی از اتساع و تخریب فضاهای هوایی دیستال، معمولاً با دیوارهٔ بسیار ظریف؛ آمفیزم همراه را بررسی کنید.') },
          { title: L('Zyste', 'Cyst', 'کیست'), text: L('Umschriebener lufthaltiger Raum mit meist dünner, regelmäßiger Wand. Morphologie und Ursache trennen; die Histologie der Wand ist im CT nicht bestimmbar.', 'A circumscribed air-containing space, usually with a thin, regular wall. Separate morphology from cause; CT cannot determine the wall histology.', 'فضای هوادار با حدود مشخص و معمولاً دیوارهٔ نازک و منظم. مورفولوژی را از علت جدا کنید؛ بافت‌شناسی دیواره در CT مشخص نمی‌شود.') },
          { title: L('Kaverne', 'Cavity', 'کاویتی'), text: L('Gasraum innerhalb einer Konsolidierung, eines Nodulus oder einer Raumforderung infolge Nekrose und Drainage.', 'Gas-filled space within consolidation, a nodule or a mass due to necrosis and drainage.', 'فضای گازی داخل کنسولیدیشن، ندول یا توده بر اثر نکروز و درناژ.') },
        ],
        images: [
          img('/hrct/dichteminderung/image28.jpeg', 'Bulla im emphysematösen Parenchym · Thorax.pdf, PDF-S. 24 (Druck-S. 23) · rID 7959', 'Bulla in emphysematous lung · Thorax.pdf, PDF p. 24 (printed p. 23) · rID 7959', 'بولا در پارانشیم آمفیزماتوز · Thorax.pdf، صفحهٔ PDF ۲۴ (صفحهٔ چاپی ۲۳) · rID 7959', 7959, { source: 'Thorax.pdf', page: 24, printedPage: 23, radiopaediaId: 7959, match: 'Visually matched to the source-page axial CT panel; local asset derivation is not recorded.' }),
          img('/hrct/dichteminderung/image29.jpeg', 'Pulmonale Zyste · Thorax.pdf, PDF-S. 24 (Druck-S. 23) · rID 10493', 'Pulmonary cyst · Thorax.pdf, PDF p. 24 (printed p. 23) · rID 10493', 'کیست ریوی · Thorax.pdf، صفحهٔ PDF ۲۴ (صفحهٔ چاپی ۲۳) · rID 10493', 10493, { source: 'Thorax.pdf', page: 24, printedPage: 23, radiopaediaId: 10493, match: 'Visually matched to the source-page axial CT panel; local asset derivation is not recorded.' }),
          img('/hrct/dichteminderung/image30.jpeg', 'Kaverne · rID 16033', 'Cavity · rID 16033', 'کاویتی · rID 16033', 16033),
        ],
      },
      {
        id: 'wand', icon: '📏', title: L('Wandanalyse & Inhalt', 'Wall Analysis & Contents', 'تحلیل دیواره و محتوا'),
        lead: L('Wanddicke ist nur ein Hinweis; Kontur, umgebende Läsion, Inhalt und klinischer Verlauf sind ebenso wichtig.', 'Wall thickness is only a clue; contour, surrounding lesion, contents and clinical course are equally important.', 'ضخامت دیواره فقط یک سرنخ است؛ کانتور، ضایعه اطراف، محتوا و سیر بالینی نیز مهم‌اند.'),
        cards: [
          {
  "title": {
    "de": "Maximale Wanddicke",
    "en": "Maximum wall thickness",
    "fa": "حداکثر ضخامت دیواره"
  },
  "text": {
    "de": "Die dickste Stelle dokumentieren. Ein dünner Wandabschnitt oder ein Mittelwert darf fokale Verdickungen nicht verdecken.",
    "en": "Document the thickest point. A thin wall segment or a mean must not obscure focal thickening.",
    "fa": "ضخیم‌ترین بخش را ثبت کنید. قسمت نازک یا میانگین نباید ضخیم‌شدگی کانونی را پنهان کند."
  }
},
          {
  "title": {
    "de": "Kontur und Begleitbefunde",
    "en": "Contour and associated findings",
    "fa": "حاشیه و یافته‌های همراه"
  },
  "text": {
    "de": "Noduläre Wandanteile, Spikulation und zentrilobuläre Satelliten mitbeurteilen. Kein Einzelmerkmal legt die Ursache sicher fest.",
    "en": "Assess mural nodules, spiculation and centrilobular satellites. No single feature reliably establishes the cause.",
    "fa": "ندول‌های دیواره، اسپیکولاسیون و ندول‌های ماهواره‌ای سنترلوبولار را بررسی کنید. هیچ ویژگی منفردی علت را با اطمینان تعیین نمی‌کند."
  }
},
          {
  "title": {
    "de": "Voraufnahmen und Klinik",
    "en": "Prior imaging and clinical context",
    "fa": "تصاویر قبلی و زمینهٔ بالینی"
  },
  "text": {
    "de": "Neu entstandene oder wachsende solide Wandanteile sind gezielt abzuklären. Die historischen Gruppen ≤4, 5–15 und >15 mm stammen aus einer Röntgenserie; sie sind keine universelle CT-Managementregel.",
    "en": "New or enlarging solid mural components require targeted evaluation. The historical ≤4, 5–15 and >15 mm groups derive from a radiographic series; they are not a universal CT management rule.",
    "fa": "بخش جامد جدید یا در حال رشد دیواره نیازمند بررسی هدفمند است. گروه‌های قدیمی ≤۴، ۵–۱۵ و >۱۵ میلی‌متر از سری رادیوگرافی آمده‌اند و قاعدهٔ همگانی مدیریت CT نیستند."
  }
},
          { title: L('Luft-Flüssigkeitsspiegel', 'Air-fluid level', 'سطح هوا-مایع'), text: L('Eine dickwandige Kaverne mit Luft-Flüssigkeitsspiegel kann zusammen mit Fieber und Leukozytose an einen Lungenabszess denken lassen; das Muster ist nicht diagnosespezifisch.', 'Fever and leukocytosis together with an air-fluid level in a thick-walled cavity may suggest a lung abscess; the pattern is not diagnostic.', 'سطح هوا-مایع در کاویتی دیواره‌ضخیم، همراه تب و لکوسیتوز، می‌تواند آبسهٔ ریه را مطرح کند؛ این الگو تشخیص‌گذار نیست.') },
        ],
        images: [img('/hrct/dichteminderung/image31.jpeg', 'Irreguläre dickwandige Kaverne', 'Irregular thick-walled cavity', 'کاویتی با دیواره ضخیم و نامنظم')],
      },
      {
        id: 'dd', icon: '🧠', title: L('Topografische Differenzialdiagnose', 'Topographic Differential Diagnosis', 'تشخیص افتراقی بر اساس توپوگرافی'),
        lead: L('Lokalisation und Begleitbefunde helfen, infektiöse, neoplastische und entzündliche Ursachen zu trennen.', 'Location and associated findings help separate infectious, neoplastic and inflammatory causes.', 'محل و یافته‌های همراه به تفکیک علل عفونی، نئوپلاستیک و التهابی کمک می‌کنند.'),
        cards: [
          { title: L('Oberlappen', 'Upper lobes', 'لوب‌های فوقانی'), text: L('Reaktivierte Tuberkulose, Plattenepithelkarzinom und bestimmte Pilzinfektionen bedenken.', 'Consider reactivation tuberculosis, squamous carcinoma and selected fungal infections.', 'سل فعال‌شده مجدد، کارسینوم سلول سنگفرشی و برخی عفونت‌های قارچی را در نظر بگیرید.') },
          { title: L('Abhängig/posterior', 'Dependent/posterior', 'وابسته/خلفی'), text: L('Aspiration und Lungenabszess sind bei passender Klinik wahrscheinlich.', 'Aspiration and lung abscess are likely in the appropriate clinical setting.', 'در زمینه بالینی مناسب آسپیراسیون و آبسه ریه محتمل‌اند.') },
          { title: L('Intrakavitäre Masse', 'Intracavitary mass', 'توده داخل کاویتی'), text: L('Luftsichel um eine mobile Masse spricht für Myzetom/Aspergillom in einer präformierten Höhle.', 'An air crescent around a mobile mass suggests a mycetoma/aspergilloma in a pre-existing cavity.', 'هلال هوا اطراف توده متحرک به نفع میستوم/آسپرژیلوم در حفره قبلی است.') },
        ],
      },
    ],
    takehome: [
      L('Bulla = Emphysemkontext; Zyste = definierte dünne Wand; Kaverne = Hohlraum in einer Läsion.', 'Bulla = emphysema context; cyst = defined thin wall; cavity = space within a lesion.', 'بولا = زمینه آمفیزم؛ کیست = دیواره نازک مشخص؛ کاویتی = حفره داخل ضایعه.'),
      L('Wanddicke nie isoliert interpretieren; Innenkontur und Umgebung mitbewerten.', 'Never interpret wall thickness alone; assess inner contour and surroundings.', 'ضخامت دیواره را هرگز به‌تنهایی تفسیر نکنید؛ کانتور داخلی و محیط را نیز بسنجید.'),
      L('Luft-Flüssigkeit und Luftsichel beschreiben Inhalt, nicht automatisch die Ätiologie.', 'Air-fluid levels and air crescents describe contents, not automatically the aetiology.', 'سطح هوا-مایع و هلال هوا محتوا را توصیف می‌کنند، نه لزوماً علت را.'),
    ],
  },
}

const Q = (id, topicId, lang, q, options, correct, explanation) => ({
  id: `${topicId}-${lang}-${id}`,
  type: 'single',
  question: q,
  options: options.map((text, index) => ({ id: String.fromCharCode(65 + index), text })),
  correct: String.fromCharCode(65 + correct),
  explanation,
  tags: [topicId],
  difficulty: 3,
})

const quizFacts = {
  'hrct-dichteanhebung': [
    [L('Welches Merkmal unterscheidet Milchglas am zuverlässigsten von Konsolidierung?', 'Which feature most reliably distinguishes GGO from consolidation?', 'کدام ویژگی شیشه‌مات را از کنسولیدیشن بهتر جدا می‌کند؟'), [L('Gefäße bleiben erkennbar.', 'Vessels remain visible.', 'عروق قابل مشاهده می‌مانند.'), L('Es besteht immer Volumenverlust.', 'Volume loss is always present.', 'همیشه کاهش حجم وجود دارد.'), L('Ein Luftbronchogramm fehlt immer.', 'An air bronchogram is always absent.', 'برونکوگرام هوایی همیشه غایب است.'), L('Die Läsion ist stets subpleural.', 'The lesion is always subpleural.', 'ضایعه همیشه ساب‌پلورال است.')], 0, L('Bei Milchglas bleibt die Kontur von Gefäßen und Bronchialwänden sichtbar; Konsolidierung verdeckt sie typischerweise.', 'GGO preserves vascular and bronchial-wall margins, whereas consolidation usually obscures them.', 'در شیشه‌مات حاشیه عروق و دیواره برونش حفظ می‌شود، در حالی که کنسولیدیشن معمولاً آن‌ها را محو می‌کند.')],
    [L('Welche Kombination stützt eine Rundatelektase am stärksten?', 'Which combination most strongly supports rounded atelectasis?', 'کدام مجموعه یافته بیش از همه از آتلکتازی گرد حمایت می‌کند؟'), [L('Pleuranahe Läsion, verdickte Pleura, lokaler Volumenverlust und zum Hilus einziehende bronchovaskuläre Strukturen', 'Pleural-based lesion, pleural thickening, local volume loss and bronchovascular structures curving toward the hilum', 'ضایعه مجاور پلور، ضخیم‌شدگی پلور، کاهش حجم موضعی و ساختارهای برونکوواسکولار خمیده به‌سوی ناف ریه'), L('Zentrale Masse mit Luftsichel', 'Central mass with an air crescent', 'توده مرکزی با هلال هوا'), L('Diffuse Milchglasnoduli', 'Diffuse ground-glass nodules', 'ندول‌های منتشر شیشه‌مات'), L('Dünnwandige Zysten apikal', 'Thin-walled apical cysts', 'کیست‌های نازک‌دیواره اپیکال')], 0, L('Die Kombination aus pleuraler Veränderung, pleuranahem Befund, Volumenverlust und einziehenden bronchovaskulären Strukturen ist charakteristisch. Kein Einzelzeichen sollte isoliert als Beweis gewertet werden.', 'The combination of pleural abnormality, a pleural-based finding, volume loss and converging bronchovascular structures is characteristic. No single sign should be treated as proof in isolation.', 'ترکیب ناهنجاری پلور، یافتهٔ مجاور پلور، کاهش حجم و ساختارهای برونکوواسکولار همگرا شاخص است. هیچ علامت منفردی را نباید به‌تنهایی اثبات تشخیص دانست.')],
    [L('Wie wird eine rundliche pulmonale Läsion von 35 mm bezeichnet?', 'How is a rounded 35 mm pulmonary lesion termed?', 'ضایعه گرد ریوی ۳۵ میلی‌متری چه نام دارد؟'), [L('Raumforderung', 'Mass', 'توده'), L('Mikronodulus', 'Micronodule', 'میکروندول'), L('Nodulus', 'Nodule', 'ندول'), L('Perifissuraler Nodulus', 'Perifissural nodule', 'ندول پری‌فیشورال')], 0, L('Eine fokale Läsion über 30 mm wird als Raumforderung bezeichnet.', 'A focal lesion larger than 30 mm is termed a mass.', 'ضایعه فوکال بزرگ‌تر از ۳۰ میلی‌متر توده نامیده می‌شود.')],
    [L('Welches Zeichen zeigt eine zentrale Milchglaszone mit ringförmiger Konsolidierung?', 'Which sign is a central GGO region surrounded by consolidation?', 'کدام علامت شامل شیشه‌مات مرکزی با حلقه کنسولیدیشن است؟'), [L('Reverse-Halo-Zeichen', 'Reverse halo sign', 'علامت هاله معکوس'), L('Halo-Zeichen', 'Halo sign', 'علامت هاله'), L('Tree-in-bud', 'Tree-in-bud', 'Tree-in-bud'), L('Luftsichelzeichen', 'Air crescent sign', 'علامت هلال هوا')], 0, L('Das Reverse-Halo- oder Atoll-Zeichen besteht aus zentralem Milchglas und einem dichteren ringförmigen Saum.', 'The reverse halo or atoll sign consists of central GGO surrounded by a denser ring.', 'علامت هاله معکوس یا آتول شامل شیشه‌مات مرکزی با حلقه متراکم‌تر است.')],
    [L('Was spricht bei einer Dichteanhebung primär für Atelektase?', 'What primarily suggests atelectasis in an opacity?', 'چه چیزی در کدورت بیشتر به نفع آتلکتازی است؟'), [L('Volumenverlust mit Fissurenverlagerung', 'Volume loss with fissural displacement', 'کاهش حجم با جابه‌جایی فیشور'), L('Unverändertes Lungenvolumen', 'Unchanged lung volume', 'حجم بدون تغییر ریه'), L('Random verteilte Noduli', 'Random nodules', 'ندول‌های تصادفی'), L('Luftsichel um eine Masse', 'Air crescent around a mass', 'هلال هوا اطراف توده')], 0, L('Atelektase ist durch Volumenverlust gekennzeichnet; Fissuren, Hilus und Mediastinum können zur kollabierten Lunge verlagert sein.', 'Atelectasis is defined by volume loss; fissures, hilum and mediastinum may shift toward the collapse.', 'آتلکتازی با کاهش حجم تعریف می‌شود و فیشورها، ناف و مدیاستن ممکن است به سمت کلاپس جابه‌جا شوند.')],
    [L('Welche Läsion ist ein typischer perifissuraler Nodulus?', 'Which lesion is a typical perifissural nodule?', 'کدام ضایعه ندول پری‌فیشورال تیپیک است؟'), [L('Glatt, linsenförmig und fissurennah', 'Smooth, lentiform and fissure-related', 'صاف، عدسی و نزدیک فیشور'), L('Spikuliert und oberlappenbetont', 'Spiculated and upper-lobe predominant', 'اسپیکوله و غالب لوب فوقانی'), L('Teilsolide mit wachsendem soliden Anteil', 'Part-solid with a growing solid component', 'نیمه‌جامد با جزء جامد رو به رشد'), L('Dickwandig mit Luft-Flüssigkeitsspiegel', 'Thick-walled with an air-fluid level', 'دیواره‌ضخیم با سطح هوا-مایع')], 0, L('Typische perifissurale Noduli sind glatte intrapulmonale Lymphknoten mit linsen- oder dreieckiger Form.', 'Typical perifissural nodules are smooth intrapulmonary lymph nodes with lentiform or triangular shape.', 'ندول پری‌فیشورال تیپیک گره لنفاوی داخل‌ریوی صاف با شکل عدسی یا مثلثی است.')],
    [L('Welche Komponente ist bei einem teilsoliden Nodulus besonders prognostisch relevant?', 'Which component is particularly prognostically relevant in a part-solid nodule?', 'کدام جزء در ندول نیمه‌جامد از نظر پیش‌آگهی مهم‌تر است؟'), [L('Größe der soliden Komponente', 'Size of the solid component', 'اندازه جزء جامد'), L('Anzahl sichtbarer Gefäße', 'Number of visible vessels', 'تعداد عروق قابل مشاهده'), L('Pleuraabstand allein', 'Pleural distance alone', 'فاصله از پلور به‌تنهایی'), L('Vorhandensein eines Bronchus', 'Presence of a bronchus', 'وجود برونش')], 0, L('Bei subsoliden Noduli korreliert insbesondere die Größe und Entwicklung der soliden Komponente mit invasivem Wachstum.', 'In subsolid nodules, the size and evolution of the solid component correlate especially with invasive growth.', 'در ندول‌های ساب‌سالید اندازه و تغییر جزء جامد با رشد تهاجمی ارتباط ویژه دارد.')],
    [L('Welche Beschreibung ist gegenüber „Infiltrat“ vorzuziehen?', 'Which description is preferable to “infiltrate”?', 'کدام توصیف به‌جای «اینفیلتراسیون» بهتر است؟'), [L('Milchglas, Konsolidierung, Verteilung und Begleitzeichen', 'GGO, consolidation, distribution and associated signs', 'شیشه‌مات، کنسولیدیشن، توزیع و علائم همراه'), L('Nur „entzündlich“', 'Only “inflammatory”', 'فقط «التهابی»'), L('Nur „Verschattung“ ohne Lage', 'Only “opacity” without location', 'فقط «کدورت» بدون محل'), L('Ausschließlich Größenangabe', 'Size alone', 'فقط اندازه')], 0, L('Eine morphologische Beschreibung ist präziser und vermeidet eine nicht belegte ätiologische Festlegung.', 'Morphological description is more precise and avoids an unsupported aetiological assumption.', 'توصیف مورفولوژیک دقیق‌تر است و از فرض علت‌شناختی بدون مدرک جلوگیری می‌کند.')],
    [L('Was definiert eine Konsolidierung?', 'What defines consolidation?', 'کنسولیدیشن چگونه تعریف می‌شود؟'), [L('Alveoläre Füllung mit Verdeckung der Gefäßränder', 'Alveolar filling that obscures vascular margins', 'پرشدگی آلوئولی با محوشدن حاشیه عروق'), L('Dünnwandige luftgefüllte Räume', 'Thin-walled air-filled spaces', 'فضاهای هوادار نازک‌دیواره'), L('Nur interlobuläre Septenverdickung', 'Interlobular septal thickening only', 'فقط ضخیم‌شدگی سپتای بین‌لوبولی'), L('Isolierte Bronchusdilatation', 'Isolated bronchial dilatation', 'اتساع منفرد برونش')], 0, L('Konsolidierung entsteht durch vollständige Verdrängung der alveolären Luft durch Flüssigkeit, Zellen oder Material.', 'Consolidation results from replacement of alveolar air by fluid, cells or other material.', 'کنسولیدیشن از جایگزینی هوای آلوئولی با مایع، سلول یا مواد دیگر ایجاد می‌شود.')],
    [L('Welche Form ist für einen peripheren Lungeninfarkt typisch?', 'Which shape is typical of a peripheral pulmonary infarct?', 'کدام شکل برای انفارکت محیطی ریه تیپیک است؟'), [L('Pleuralbasierte keilförmige Verdichtung', 'Pleural-based wedge-shaped opacity', 'کدورت گوه‌ای با قاعده پلورال'), L('Runde Zyste mit dünner Wand', 'Round thin-walled cyst', 'کیست گرد نازک‌دیواره'), L('Perilymphatische Mikronoduli', 'Perilymphatic micronodules', 'میکروندول‌های پری‌لنفاتیک'), L('Diffuses Honeycombing', 'Diffuse honeycombing', 'هانی‌کومبینگ منتشر')], 0, L('Ein hämorrhagischer Infarkt erscheint häufig keilförmig und pleuralbasiert.', 'A haemorrhagic infarct commonly appears wedge-shaped and pleural-based.', 'انفارکت هموراژیک اغلب گوه‌ای و با قاعده پلورال دیده می‌شود.')],
    [L('Welche Aussage zu einem Luftbronchogramm ist korrekt?', 'Which statement about an air bronchogram is correct?', 'کدام عبارت درباره برونکوگرام هوایی درست است؟'), [L('Es kann innerhalb einer Konsolidierung sichtbar sein.', 'It may be visible within consolidation.', 'ممکن است داخل کنسولیدیشن دیده شود.'), L('Es beweist eine bakterielle Pneumonie.', 'It proves bacterial pneumonia.', 'پنومونی باکتریایی را ثابت می‌کند.'), L('Es schließt Atelektase aus.', 'It excludes atelectasis.', 'آتلکتازی را رد می‌کند.'), L('Es kommt nur bei Tumoren vor.', 'It occurs only in tumours.', 'فقط در تومورها دیده می‌شود.')], 0, L('Lufthaltige Bronchien können in verdichteten Alveolen sichtbar bleiben; das Zeichen ist nicht ätiologiespezifisch.', 'Air-filled bronchi may remain visible in opacified alveoli; the sign is not aetiology-specific.', 'برونش‌های هوادار ممکن است در آلوئول‌های متراکم دیده شوند؛ این علامت علت‌اختصاصی نیست.')],
    [L('Welcher Parameter gehört zwingend zur Verlaufskontrolle eines Nodulus?', 'Which parameter is essential in nodule follow-up?', 'کدام پارامتر در پیگیری ندول ضروری است؟'), [L('Wachstum im Vergleich zu Voraufnahmen', 'Growth compared with prior imaging', 'رشد نسبت به تصاویر قبلی'), L('Herzgröße', 'Heart size', 'اندازه قلب'), L('Tracheadurchmesser', 'Tracheal diameter', 'قطر تراشه'), L('Zwerchfellstand allein', 'Diaphragm level alone', 'سطح دیافراگم به‌تنهایی')], 0, L('Vergleich mit Voraufnahmen zeigt Stabilität oder Wachstum und ist ein zentraler Bestandteil der Risikoeinschätzung.', 'Comparison with prior imaging establishes stability or growth and is central to risk assessment.', 'مقایسه با تصاویر قبلی ثبات یا رشد را نشان می‌دهد و بخش مرکزی ارزیابی خطر است.')],
  ],
}

const compactFactSets = {
  'hrct-retikulaer-nodulaer': [
    ['Perilymphatisch', 'Pleura, Fissuren, Septen und bronchovaskuläre Bündel', 'Sarkoidose'],
    ['Zentrilobulär', '5–10 mm Abstand zu Pleura und Fissuren', 'Bronchiolitis/HP'],
    ['Random', 'gleichmäßig bis an die Pleura', 'hämatogene Metastasen oder Miliartuberkulose'],
    ['Tree-in-bud', 'verzweigte zentrilobuläre Verdichtungen', 'gefüllte/dilatierte Bronchiolen'],
    ['Glatt verdickte Septen', 'symmetrisch mit Ergüssen und Kardiomegalie', 'kardiogenes Ödem'],
    ['Nodulär verdickte Septen', 'oft fokal oder asymmetrisch', 'Lymphangiosis carcinomatosa'],
    ['Irreguläre Septen', 'mit Traktionsbronchiektasen', 'Fibrose'],
    ['Lymphangiosis carcinomatosa', 'lymphatische Verteilung; Lymphadenopathie kann begleiten, ist aber nicht spezifisch', 'Tumorausbreitung'],
    ['LCH früh', 'oberlappenbetonte Noduli beim Raucher', 'spätere Zystenentwicklung'],
    ['LCH spät', 'bizarre Zysten mit Aussparung der kostophrenischen Winkel', 'fortgeschrittene LCH'],
    ['HP', 'unscharfe zentrilobuläre Milchglasnoduli', 'inhalatives Antigen'],
    ['Miliarmuster', 'zahllose random Mikronoduli', 'hämatogene Streuung'],
  ],
  'hrct-architekturmuster': [
    ['Honeycombing', 'gut abgrenzbare subpleurale Zysten, meist 3–10 mm, gelegentlich bis 25 mm', 'mit Fibrose und Architekturverlust'],
    ['UIP-Verteilung', 'basal und subpleural betont', 'Honeycombing/Traktionsbronchiektasen'],
    ['Mosaik interstitiell', 'dichtere Areale sind krank', 'fleckiges Milchglas'],
    ['Mosaik small airways', 'dunklere Areale sind krank', 'Air Trapping'],
    ['Mosaik vaskulär', 'dunklere Areale mit kleinen Gefäßen', 'Oligämie'],
    ['Exspirations-CT', 'fehlender normaler Dichteanstieg und verminderte Volumenabnahme', 'Air Trapping'],
    ['Gefäßkaliber', 'kleiner in den dunklen Arealen', 'vaskulär oder hypoventiliert'],
    ['Crazy Paving', 'Milchglas plus glatte Septenverdickung', 'Muster, keine Diagnose'],
    ['Alveolarproteinose', 'geografisches Crazy Paving', 'klassische Assoziation'],
    ['Crazy-Paving-DD', 'Infektion, Ödem, Blutung, ARDS, Tumor', 'klinischer Kontext'],
    ['Traktionsbronchiektase', 'Bronchusdilatation durch Zug', 'Fibrose'],
    ['Honeycombing vs Zysten', 'subpleurale Zysten plus Fibrosezeichen und Architekturverlust', 'Honeycombing'],
  ],
  'hrct-dichteminderung': [
    ['Bulla', 'Luftraumdestruktion mit sehr feiner Wand', 'Emphysem'],
    ['Zyste', 'umschriebener Luftraum mit meist dünner regelmäßiger Wand', 'definierte Wand'],
    ['Kaverne', 'Gasraum innerhalb Nodulus, Masse oder Konsolidierung', 'Nekrose/Drainage'],
    ['Dünne Kaverne', '<4 mm Wand', 'eher benigne, nicht beweisend'],
    ['Indeterminierte Wand', '4–15 mm', 'Morphologie und Verlauf entscheiden'],
    ['Dicke Kaverne', '>15 mm', 'höherer Malignitätsverdacht'],
    ['Irreguläre Innenkontur', 'noduläre Wandanteile', 'suspekt'],
    ['Luft-Flüssigkeitsspiegel', 'Gas und Flüssigkeit in einer Höhle', 'Abszess oder Superinfektion'],
    ['Aspergillom', 'mobile intrakavitäre Masse mit Luftsichel', 'Myzetom'],
    ['Oberlappenkaverne', 'TB oder Plattenepithelkarzinom bedenken', 'Topografie'],
    ['Abhängige Kaverne', 'Aspiration/Abszess bedenken', 'Topografie'],
    ['Kaverne vs Zyste', 'umgebende Läsion und dickere irreguläre Wand', 'Kaverne'],
  ],
}

const factTranslations = {
  'hrct-retikulaer-nodulaer': {
    en: [
      ['Perilymphatic', 'pleura, fissures, septa and bronchovascular bundles', 'sarcoidosis'], ['Centrilobular', '5–10 mm gap from pleura and fissures', 'bronchiolitis/HP'], ['Random', 'uniformly extends to the pleura', 'haematogenous metastases or miliary TB'], ['Tree-in-bud', 'branching centrilobular opacities', 'impacted/dilated bronchioles'], ['Smooth septal thickening', 'symmetric with effusions and cardiomegaly', 'cardiogenic oedema'], ['Nodular septal thickening', 'often focal or asymmetric', 'lymphangitic carcinomatosis'], ['Irregular septa', 'with traction bronchiectasis', 'fibrosis'], ['Lymphangitic carcinomatosis', 'lymphatic distribution; adenopathy may accompany but is nonspecific', 'tumour spread'], ['Early LCH', 'upper-lobe nodules in a smoker', 'later cyst evolution'], ['Late LCH', 'bizarre cysts sparing costophrenic angles', 'advanced LCH'], ['HP', 'ill-defined centrilobular ground-glass nodules', 'inhaled antigen'], ['Miliary pattern', 'innumerable random micronodules', 'haematogenous spread'],
    ],
    fa: [
      ['پری‌لنفاتیک', 'پلور، فیشورها، سپتا و باندل‌های برونکوواسکولار', 'سارکوئیدوز'], ['سنترلوبولار', 'فاصله ۵–۱۰ میلی‌متری از پلور و فیشورها', 'برونشیولیت/HP'], ['تصادفی', 'توزیع یکنواخت تا پلور', 'متاستاز هماتوژن یا سل میلیاری'], ['Tree-in-bud', 'کدورت‌های شاخه‌دار سنترلوبولار', 'برونشیول‌های پر/گشاد'], ['ضخیم‌شدگی صاف سپتا', 'متقارن با افیوژن و کاردیومگالی', 'ادم کاردیوژنیک'], ['ضخیم‌شدگی ندولار سپتا', 'اغلب فوکال یا نامتقارن', 'لنفانژیت کارسینوماتوزا'], ['سپتای نامنظم', 'همراه برونشکتازی کششی', 'فیبروز'], ['لنفانژیت کارسینوماتوزا', 'توزیع لنفاتیک؛ آدنوپاتی ممکن است همراه باشد اما اختصاصی نیست', 'انتشار تومور'], ['LCH اولیه', 'ندول‌های لوب فوقانی در فرد سیگاری', 'تبدیل بعدی به کیست'], ['LCH دیررس', 'کیست‌های عجیب با حفظ زوایای کوستوفرنیک', 'LCH پیشرفته'], ['HP', 'ندول‌های شیشه‌مات سنترلوبولار نامشخص', 'آنتی‌ژن استنشاقی'], ['الگوی میلیاری', 'میکروندول‌های تصادفی بی‌شمار', 'انتشار هماتوژن'],
    ],
  },
  'hrct-architekturmuster': {
    en: [
      ['Honeycombing', 'well-defined subpleural cystic spaces, usually 3–10 mm and occasionally up to 25 mm', 'fibrosis and architectural distortion'], ['UIP distribution', 'basal and subpleural predominance', 'honeycombing/traction bronchiectasis'], ['Interstitial mosaic', 'denser regions are abnormal', 'patchy GGO'], ['Small-airway mosaic', 'darker regions are abnormal', 'air trapping'], ['Vascular mosaic', 'darker regions with small vessels', 'oligaemia'], ['Expiratory CT', 'less-than-normal attenuation increase and volume decrease on expiration', 'air trapping'], ['Vessel calibre', 'smaller in darker regions', 'vascular or hypoventilated lung'], ['Crazy paving', 'GGO plus smooth septal thickening', 'pattern, not a diagnosis'], ['Alveolar proteinosis', 'geographic crazy paving', 'classic association'], ['Crazy-paving differential', 'infection, oedema, haemorrhage, ARDS, tumour', 'clinical context'], ['Traction bronchiectasis', 'bronchial dilatation caused by traction', 'fibrosis'], ['Honeycombing vs cysts', 'subpleural cysts plus fibrosis and architectural distortion', 'honeycombing'],
    ],
    fa: [
      ['هانی‌کومبینگ', 'فضاهای کیستیک مشخص ساب‌پلورال، معمولاً ۳–۱۰ و گاهی تا ۲۵ میلی‌متر', 'فیبروز و تخریب معماری'], ['توزیع UIP', 'غلبه بازال و ساب‌پلورال', 'هانی‌کومبینگ/برونشکتازی کششی'], ['موزائیک بینابینی', 'نواحی متراکم‌تر بیمارند', 'شیشه‌مات لکه‌ای'], ['موزائیک راه هوایی کوچک', 'نواحی تیره‌تر بیمارند', 'به‌دام‌افتادگی هوا'], ['موزائیک عروقی', 'نواحی تیره‌تر با عروق کوچک', 'اولیگمی'], ['CT بازدمی', 'باقی‌ماندن دانسیته پایین', 'به‌دام‌افتادگی هوا'], ['قطر عروق', 'کوچک‌تر در نواحی تیره', 'ریه عروقی یا کم‌تهویه'], ['کریزی‌پیونگ', 'شیشه‌مات همراه ضخیم‌شدگی صاف سپتا', 'الگو نه تشخیص'], ['پروتئینوز آلوئولی', 'کریزی‌پیونگ جغرافیایی', 'ارتباط کلاسیک'], ['افتراق کریزی‌پیونگ', 'عفونت، ادم، خونریزی، ARDS، تومور', 'زمینه بالینی'], ['برونشکتازی کششی', 'اتساع برونش بر اثر کشش', 'فیبروز'], ['هانی‌کومبینگ در برابر کیست', 'کیست‌های ساب‌پلورال همراه فیبروز و تخریب معماری', 'هانی‌کومبینگ'],
    ],
  },
  'hrct-dichteminderung': {
    en: [
      ['Bulla', 'airspace destruction with a very fine wall', 'emphysema'], ['Cyst', 'circumscribed airspace with a usually thin regular wall', 'defined wall'], ['Cavity', 'gas space within a nodule, mass or consolidation', 'necrosis/drainage'], ['Thin cavity', 'wall <4 mm', 'more often benign, not definitive'], ['Indeterminate wall', '4–15 mm', 'morphology and follow-up decide'], ['Thick cavity', '>15 mm', 'higher malignancy suspicion'], ['Irregular inner contour', 'nodular wall components', 'suspicious'], ['Air-fluid level', 'gas and liquid within a space', 'abscess or superinfection'], ['Aspergilloma', 'mobile intracavitary mass with air crescent', 'mycetoma'], ['Upper-lobe cavity', 'consider TB or squamous carcinoma', 'topography'], ['Dependent cavity', 'consider aspiration/abscess', 'topography'], ['Cavity vs cyst', 'surrounding lesion and thicker irregular wall', 'cavity'],
    ],
    fa: [
      ['بولا', 'تخریب فضای هوایی با دیوارهٔ بسیار ظریف', 'آمفیزم'], ['کیست', 'فضای هوایی با حدود مشخص و معمولاً دیوارهٔ نازک منظم', 'دیواره مشخص'], ['کاویتی', 'فضای گازی داخل ندول، توده یا کنسولیدیشن', 'نکروز/درناژ'], ['کاویتی نازک', 'دیواره <۴ میلی‌متر', 'اغلب خوش‌خیم‌تر، نه قطعی'], ['دیواره نامعین', '۴–۱۵ میلی‌متر', 'مورفولوژی و پیگیری تعیین‌کننده'], ['کاویتی ضخیم', '>۱۵ میلی‌متر', 'شک بیشتر به بدخیمی'], ['کانتور داخلی نامنظم', 'اجزای ندولار دیواره', 'مشکوک'], ['سطح هوا-مایع', 'گاز و مایع داخل حفره', 'آبسه یا عفونت ثانویه'], ['آسپرژیلوم', 'توده متحرک داخل کاویتی با هلال هوا', 'میستوم'], ['کاویتی لوب فوقانی', 'سل یا کارسینوم سنگفرشی را در نظر بگیرید', 'توپوگرافی'], ['کاویتی وابسته', 'آسپیراسیون/آبسه را در نظر بگیرید', 'توپوگرافی'], ['کاویتی در برابر کیست', 'ضایعه اطراف و دیواره ضخیم‌تر نامنظم', 'کاویتی'],
    ],
  },
}

for (const [topicId, facts] of Object.entries(compactFactSets)) {
  quizFacts[topicId] = facts.map((fact, index) => {
    const en = factTranslations[topicId].en[index]
    const fa = factTranslations[topicId].fa[index]
    const question = L(`Welche Kombination beschreibt „${fact[0]}“ korrekt?`, `Which combination correctly describes “${en[0]}”?`, `کدام ترکیب «${fa[0]}» را درست توصیف می‌کند؟`)
    const correct = L(`${fact[1]} — ${fact[2]}`, `${en[1]} — ${en[2]}`, `${fa[1]} — ${fa[2]}`)
    const distractors = [facts[(index + 3) % facts.length], facts[(index + 6) % facts.length], facts[(index + 9) % facts.length]]
    const options = [correct, ...distractors.map((item, offset) => {
      const translated = factTranslations[topicId]
      const itemIndex = (index + [3, 6, 9][offset]) % facts.length
      return L(`${item[1]} — ${item[2]}`, `${translated.en[itemIndex][1]} — ${translated.en[itemIndex][2]}`, `${translated.fa[itemIndex][1]} — ${translated.fa[itemIndex][2]}`)
    })]
    return [question, options, 0, L(`„${fact[0]}“ wird durch ${fact[1]} charakterisiert und passt typischerweise zu ${fact[2]}.`, `“${en[0]}” is characterised by ${en[1]} and typically points to ${en[2]}.`, `«${fa[0]}» با ${fa[1]} مشخص می‌شود و معمولاً به ${fa[2]} اشاره دارد.`)]
  })
}

// Explicit alternatives prevent two true associations from the same pattern
// being presented as competing answers by the fact-set rotation.
const QUESTION_ALTERNATIVES = {
  'hrct-retikulaer-nodulaer-02': { index: 3, text: L('Noduli entlang von Pleura, Fissuren und Septen — perilymphatisches Muster', 'Nodules along pleura, fissures and septa — perilymphatic pattern', 'ندول‌ها در امتداد پلور، فیشورها و سپتا — الگوی پری‌لنفاتیک') },
  'hrct-retikulaer-nodulaer-03': { index: 3, text: L('Noduli nur entlang von Septen und Fissuren — lymphatische Verteilung', 'Nodules confined to septa and fissures — lymphatic distribution', 'ندول‌ها فقط در امتداد سپتا و فیشورها — توزیع لنفاتیک') },
  'hrct-retikulaer-nodulaer-11': { index: 1, text: L('Noduli entlang der Fissuren mit symmetrischer hilärer Lymphadenopathie — Sarkoidose', 'Fissural nodules with symmetric hilar lymphadenopathy — sarcoidosis', 'ندول‌های امتداد فیشور همراه با لنفادنوپاتی متقارن ناف ریه — سارکوئیدوز') },
  'hrct-retikulaer-nodulaer-12': { index: 1, text: L('Verzweigte zentrilobuläre Verdichtungen mit Pleuraaussparung — endobronchiale Ausbreitung', 'Branching centrilobular opacities sparing the pleura — endobronchial spread', 'کدورت‌های منشعب مرکز لوبولی با حفظ حاشیه پلور — انتشار اندوبرونکیال') },
  'hrct-dichteminderung-03': { question: L("Welche Definition beschreibt eine klassische Kavitation innerhalb einer pulmonalen Läsion?", "Which definition describes classic cavitation within a pulmonary lesion?", "کدام تعریف، ایجاد کاویتی کلاسیک درون یک ضایعهٔ ریوی را توصیف می‌کند؟"), index: 3, text: L('Isolierter umschriebener Luftraum mit dünner regelmäßiger Wand ohne umgebende Mass oder Konsolidierung — Zyste', 'An isolated circumscribed airspace with a thin regular wall and no surrounding mass or consolidation — cyst', 'فضای هوایی منفرد و مشخص با دیوارهٔ نازک منظم بدون توده یا کنسولیدیشن اطراف — کیست') },
  'hrct-dichteminderung-12': { question: L('Innerhalb einer pulmonalen Konsolidierung entsteht im Verlauf ein gasgefüllter Defekt. Welche Beschreibung trifft zu?', 'A gas-filled defect develops within a pulmonary consolidation on follow-up. Which description applies?', 'در پیگیری، داخل یک کنسولیدیشن ریوی نقص پر از گاز ایجاد شده است. کدام توصیف درست است؟'), index: 1, text: L('Isolierter umschriebener Luftraum mit dünner regelmäßiger Wand ohne umgebende Mass oder Konsolidierung — Zyste', 'An isolated circumscribed airspace with a thin regular wall and no surrounding mass or consolidation — cyst', 'فضای هوایی منفرد و مشخص با دیوارهٔ نازک منظم بدون توده یا کنسولیدیشن اطراف — کیست') },
}


const CAVITY_DEFINITIONS = [
 L("Gasgefüllter Defekt innerhalb eines Nodulus, einer Mass oder Konsolidierung, typischerweise durch Nekrose und Drainage", "A gas-filled defect within a nodule, mass or consolidation, typically produced by necrosis and drainage", "نقص پر از گاز داخل ندول، توده یا کنسولیدیشن که معمولاً بر اثر نکروز و تخلیه ایجاد می‌شود"),
 L("Umschriebener isolierter Luftraum mit dünner regelmäßiger Wand — einfache Zyste", "A circumscribed isolated airspace with a thin regular wall — simple cyst", "فضای هوایی منفرد و مشخص با دیوارهٔ نازک منظم — کیست ساده"),
 L("Emphysematischer Luftraum mit sehr feiner Wand und umgebender Parenchymdestruktion — Bulla", "An emphysematous airspace with a very fine wall and surrounding parenchymal destruction — bulla", "فضای هوایی آمفیزماتیک با دیوارهٔ بسیار ظریف و تخریب پارانشیم اطراف — بولا"),
 L("Erweiterter tubulärer Atemweg ohne normale Verjüngung — Bronchiektase", "A dilated tubular airway lacking normal tapering — bronchiectasis", "راه هوایی لوله‌ای گشادشده بدون باریک‌شدن طبیعی — برونشکتازی"),
]

export const HRCT_QUESTIONS = Object.fromEntries(['de', 'en', 'fa'].map(lang => [
  lang,
  Object.entries(quizFacts).flatMap(([topicId, facts]) => facts.map((fact, index) => {
    const number = String(index + 1).padStart(2, '0')
    const revision = HRCT_CLINICAL_REVISIONS[`${topicId}-${number}`]
    if (revision) return {
      ...Q(number, topicId, lang, revision.question[lang], revision.options.map(option => option[lang]), revision.correct, revision.explanation[lang]),
      source: revision.source,
      difficulty: revision.difficulty,
      wrongExplanations: Object.fromEntries(revision.wrong.flatMap((text, i) => i === revision.correct ? [] : [[String.fromCharCode(65 + i), text[lang]]])),
    }
    const alternative = QUESTION_ALTERNATIVES[`${topicId}-${number}`]
    return Q(number, topicId, lang, (alternative?.question || fact[0])[lang], fact[1].map((option, optionIndex) => {
      if (topicId === 'hrct-dichteminderung' && [2, 11].includes(index)) return CAVITY_DEFINITIONS[optionIndex][lang]
      return alternative?.index === optionIndex ? alternative.text[lang] : option[lang]
    }), fact[2], fact[3][lang])
  })),
]))

const flashExtra = {
  'hrct-dichteanhebung': [
    [
      L('Milchglas', 'Ground-glass opacity', 'شیشه‌مات'),
      L('Welche Gefäßdarstellung definiert eine Milchglasverdichtung?', 'What vascular visibility defines ground-glass opacity?', 'چه وضعیت مشاهده عروق، کدورت شیشه‌مات را تعریف می‌کند؟'),
      L('Gefäße bleiben sichtbar.', 'Vessels remain visible.', 'عروق قابل مشاهده می‌مانند.'),
      L('Die Dichte ist erhöht, aber nicht so stark, dass Gefäß- und Bronchialwandkonturen vollständig verschwinden.', 'Attenuation is increased, but not enough to completely obscure vascular and bronchial-wall margins.', 'دانسیته افزایش یافته، اما نه به اندازه‌ای که حاشیه عروق و دیواره برونش کاملاً محو شود.'),
    ],
    [
      L('Konsolidierung', 'Consolidation', 'کنسولیدیشن'),
      L('Welche Gefäßdarstellung definiert eine pulmonale Konsolidierung?', 'What vascular visibility defines pulmonary consolidation?', 'چه وضعیت مشاهده عروق، کنسولیدیشن ریه را تعریف می‌کند؟'),
      L('Gefäßränder werden verdeckt.', 'Vascular margins are obscured.', 'حاشیه عروق محو می‌شود.'),
      L('Die alveoläre Luft ist weitgehend durch Flüssigkeit, Zellen oder anderes Material ersetzt; Luftbronchogramme können bestehen bleiben.', 'Alveolar air is largely replaced by fluid, cells or other material; air bronchograms may remain visible.', 'هوای آلوئولی عمدتاً با مایع، سلول یا مواد دیگر جایگزین شده و ممکن است برونکوگرام هوایی باقی بماند.'),
    ],
    [
      L('Atelektase', 'Atelectasis', 'آتلکتازی'),
      L('Welches Zusatzzeichen macht eine Verdichtung zur Atelektase?', 'Which additional sign makes an opacity atelectatic?', 'کدام علامت اضافی یک کدورت را آتلکتاتیک می‌کند؟'),
      L('Volumenverlust.', 'Volume loss.', 'کاهش حجم.'),
      L('Fissurenverlagerung, Gefäßcrowding und Verlagerung von Hilus oder Mediastinum zur betroffenen Seite stützen die Diagnose.', 'Fissural displacement, vascular crowding and shift of the hilum or mediastinum toward the affected side support the diagnosis.', 'جابه‌جایی فیشور، تجمع عروق و حرکت ناف یا مدیاستن به سمت درگیر، تشخیص را حمایت می‌کند.'),
    ],
  ],
}

const genericCardTranslations = {
  en: {
    q: (name) => `What is the key HRCT association of ${name}?`,
    a: (feature) => feature,
    e: (name, feature, association) => `${name} is recognised by ${feature}. In the appropriate distribution and clinical setting, this most strongly suggests ${association}.`,
  },
  fa: {
    q: (name) => `ارتباط کلیدی HRCT در ${name} چیست؟`,
    a: (feature) => feature,
    e: (name, feature, association) => `${name} با ${feature} شناخته می‌شود و در توزیع و زمینه بالینی مناسب بیشتر به نفع ${association} است.`,
  },
}

export const HRCT_FLASHCARD_TOPICS = Object.values(HRCT_LESSONS).map(lesson => ({
  id: lesson.id,
  title: lesson.title,
  subtitle: lesson.definition,
  area: 'Thorax',
  chapter: L('HRCT-Muster', 'HRCT Patterns', 'الگوهای HRCT'),
  icon: '🫁',
  iconImage: '/fach/thorax.png',
  color: '#0284c7',
  href: `/flashcards/${lesson.id}`,
}))

export const HRCT_FLASHCARDS = []
for (const [topicId, facts] of Object.entries(quizFacts)) {
  const sourceFacts = compactFactSets[topicId]
  if (sourceFacts) {
    sourceFacts.forEach((fact, index) => {
      const en = factTranslations[topicId].en[index]
      const fa = factTranslations[topicId].fa[index]
      const architectureCard = topicId === 'hrct-architekturmuster'
      HRCT_FLASHCARDS.push({
        id: `${topicId}-fc-${String(index + 1).padStart(2, '0')}`, topicId,
        category: L('Mustererkennung', 'Pattern recognition', 'تشخیص الگو'),
        front: architectureCard
          ? L(`Welches Merkmal beschreibt ${fact[0]}?`, `Which feature describes ${en[0]}?`, `کدام ویژگی ${fa[0]} را توصیف می‌کند؟`)
          : L(`Welche zentrale HRCT-Assoziation gehört zu ${fact[0]}?`, genericCardTranslations.en.q(en[0]), genericCardTranslations.fa.q(fa[0])),
        answer: L(fact[1], genericCardTranslations.en.a(en[1]), genericCardTranslations.fa.a(fa[1])),
        explanation: architectureCard
          ? L(`${fact[0]} wird durch ${fact[1]} beschrieben; die Ursache ist anhand von Verteilung und klinischem Kontext einzuordnen.`, `${en[0]} is described by ${en[1]}; interpret the cause in the context of distribution and clinical findings.`, `${fa[0]} با ${fa[1]} توصیف می‌شود؛ علت را با توجه به توزیع و زمینه بالینی تفسیر کنید.`)
          : L(`${fact[0]} erkennt man an ${fact[1]}. In passender Verteilung und Klinik weist dies besonders auf ${fact[2]} hin.`, genericCardTranslations.en.e(en[0], en[1], en[2]), genericCardTranslations.fa.e(fa[0], fa[1], fa[2])),
      })
    })
  } else {
    facts.forEach((fact, index) => {
      HRCT_FLASHCARDS.push({
        id: `${topicId}-fc-${String(index + 1).padStart(2, '0')}`, topicId,
        category: L('Mustererkennung', 'Pattern recognition', 'تشخیص الگو'),
        front: fact[0], answer: fact[1][fact[2]], explanation: fact[3],
      })
    })
  }
}

for (const [topicId, extras] of Object.entries(flashExtra)) {
  extras.forEach((item, index) => {
    HRCT_FLASHCARDS.push({
      id: `${topicId}-fc-${String(13 + index).padStart(2, '0')}`, topicId,
      category: item[0],
      front: item[1],
      answer: item[2],
      explanation: item[3],
    })
  })
}

const TAKEHOME_CARD_PROMPTS = {
  'hrct-retikulaer-nodulaer': [
    L('Welche Ursachen legen glatte, noduläre beziehungsweise irreguläre Septenverdickungen nahe?', 'Which causes do smooth, nodular and irregular septal thickening suggest?', 'ضخیم‌شدگی صاف، ندولار و نامنظم سپتا به‌ترتیب چه علت‌هایی را مطرح می‌کنند؟'),
    L('Wie hilft die Pleura- und Fissurenbeteiligung, perilymphatische von zentrilobulären Noduli zu unterscheiden?', 'How does pleural and fissural involvement distinguish perilymphatic from centrilobular nodules?', 'درگیری پلور و فیشور چگونه ندول‌های پری‌لنفاتیک را از مرکز لوبولی جدا می‌کند؟'),
    L('Welcher anatomische Kompartimentbezug steckt hinter Tree-in-bud?', 'Which anatomical compartment does tree-in-bud point to?', 'علامت Tree-in-bud به درگیری کدام بخش آناتومیک اشاره دارد؟'),
  ],
  'hrct-architekturmuster': [
    L('Welche Begleitzeichen sind für Honeycombing erforderlich, und müssen Zysten mehrlagig sein?', 'Which associated signs are required for honeycombing, and must cysts be multilayered?', 'برای هانی‌کومبینگ چه نشانه‌های همراهی لازم است و آیا کیست‌ها باید چندلایه باشند؟'),
    L('Welche zwei bildgebenden Prüfungen helfen bei der Einordnung einer Mosaikattenuation?', 'Which two imaging checks help classify mosaic attenuation?', 'کدام دو بررسی تصویری به طبقه‌بندی دانسیتهٔ موزائیکی کمک می‌کنند؟'),
    L('Aus welchen Komponenten besteht Crazy Paving, und legt es allein die Ursache fest?', 'Which components form crazy paving, and does it establish the cause by itself?', 'کریزی‌پیونگ از چه اجزایی تشکیل می‌شود و آیا به‌تنهایی علت را تعیین می‌کند؟'),
  ],
  'hrct-dichteminderung': [
    L('Wie unterscheiden sich Bulla, Zyste und Kaverne morphologisch und im Kontext?', 'How do a bulla, cyst and cavity differ in morphology and context?', 'بولا، کیست و کاویتی از نظر مورفولوژی و زمینه چه تفاوتی دارند؟'),
    L('Welche Merkmale müssen neben der Wanddicke einer Kaverne bewertet werden?', 'Which features must be assessed alongside cavity wall thickness?', 'علاوه بر ضخامت دیوارهٔ کاویتی چه ویژگی‌هایی باید ارزیابی شوند؟'),
    L('Beweisen Luft-Flüssigkeitsspiegel oder Luftsichel bereits eine bestimmte Ursache?', 'Do an air-fluid level or air crescent prove a specific cause?', 'آیا سطح هوا-مایع یا هلال هوا علت مشخصی را اثبات می‌کنند؟'),
  ],
}

// Add three named retrieval tasks, each tied to a specific teaching rule.
for (const lesson of Object.values(HRCT_LESSONS)) {
  const cards = HRCT_FLASHCARDS.filter(card => card.topicId === lesson.id)
  while (cards.length < 15) {
    const takehome = lesson.takehome[cards.length % lesson.takehome.length]
    const number = cards.length + 1
    const card = {
      id: `${lesson.id}-fc-${String(number).padStart(2, '0')}`,
      topicId: lesson.id,
      category: L('Prüfungsmerke', 'Exam pearl', 'نکته آزمونی'),
      front: TAKEHOME_CARD_PROMPTS[lesson.id][cards.length - 12],
      answer: takehome,
      explanation: L('Morphologie und Verteilung im klinischen Kontext bewerten; ein einzelnes Zeichen beweist die Ursache nicht.', 'Interpret morphology and distribution in clinical context; a single sign does not prove the cause.', 'مورفولوژی و توزیع را در زمینهٔ بالینی ارزیابی کنید؛ یک نشانه به‌تنهایی علت را اثبات نمی‌کند.'),
    }
    HRCT_FLASHCARDS.push(card)
    cards.push(card)
  }
}

for (const replacement of HRCT_INCREASED_DENSITY_EXTRA_CARDS) {
  const card = HRCT_FLASHCARDS.find(item => item.id === replacement.id)
  if (!card) throw new Error('Missing HRCT density retrieval card: ' + replacement.id)
  Object.assign(card, replacement)
}

// Replace the corresponding saved retrieval cards; never leave a conflicting older card active.
for (const [key, revision] of Object.entries(HRCT_CLINICAL_REVISIONS)) {
  const split = key.lastIndexOf('-')
  const id = key.slice(0, split) + '-fc-' + key.slice(split + 1)
  const card = HRCT_FLASHCARDS.find(item => item.id === id)
  if (!card) throw new Error('Missing HRCT revision card: ' + id)
  Object.assign(card, { front: revision.front, answer: revision.answer, explanation: revision.explanation, source: revision.source })
}

HRCT_LESSONS['hrct-dichteminderung'].clinicalReferences = [
  {
    "title": {
      "de": "Fleischner Society: Thorax-Begriffe (2024)",
      "en": "Fleischner Society: thoracic terminology (2024)",
      "fa": "انجمن فلایشنر: اصطلاحات قفسهٔ سینه (۲۰۲۴)"
    },
    "url": "https://doi.org/10.1148/radiol.232558"
  },
  {
    "title": {
      "de": "Woodring: historische Röntgenserie, 65 Kavitäten (1980)",
      "en": "Woodring: historical radiographic series, 65 cavities (1980)",
      "fa": "وودرینگ: سری قدیمی رادیوگرافی، ۶۵ کاویتی (۱۹۸۰)"
    },
    "url": "https://pubmed.ncbi.nlm.nih.gov/6779538/"
  },
  {
    "title": {
      "de": "Nin: CT-Begleitbefunde bei solitären Kavitäten (2016)",
      "en": "Nin: associated CT findings in solitary cavities (2016)",
      "fa": "نین: یافته‌های همراه CT در کاویتی منفرد (۲۰۱۶)"
    },
    "url": "https://pubmed.ncbi.nlm.nih.gov/27170221/"
  },
  {
    "title": {
      "de": "Mascalchi: Verlauf von Tumoren an zystischen Lufträumen (2015)",
      "en": "Mascalchi: evolution of cancers associated with cystic airspaces (2015)",
      "fa": "ماسکالکی: سیر تومورهای همراه فضای هوایی کیستیک (۲۰۱۵)"
    },
    "url": "https://pubmed.ncbi.nlm.nih.gov/25279848/"
  },
  {
    "title": {
      "de": "Roberts: CT-Muster des Aspergilloms (1987)",
      "en": "Roberts: CT appearances of aspergilloma (1987)",
      "fa": "رابرتس: الگوهای CT آسپرژیلوم (۱۹۸۷)"
    },
    "url": "https://pubmed.ncbi.nlm.nih.gov/3628758/"
  },
  {
    "title": {
      "de": "Woodring: radiografische TB-Muster (1986)",
      "en": "Woodring: radiographic TB patterns (1986)",
      "fa": "وودرینگ: الگوهای رادیوگرافیک سل (۱۹۸۶)"
    },
    "url": "https://pubmed.ncbi.nlm.nih.gov/3484866/"
  },
  {
    "title": {
      "de": "Moreira: 252 Aspirationsabszesse (2006)",
      "en": "Moreira: 252 aspiration lung abscesses (2006)",
      "fa": "موریرا: ۲۵۲ آبسهٔ ریوی آسپیراسیون (۲۰۰۶)"
    },
    "url": "https://pubmed.ncbi.nlm.nih.gov/17273583/"
  }
]

HRCT_LESSONS['hrct-architekturmuster'].clinicalReferences = [{title:L('Fleischner Society: Thorax-Begriffe (2024)','Fleischner Society: thoracic terminology (2024)','انجمن فلایشنر: اصطلاحات قفسهٔ سینه (۲۰۲۴)'),url:'https://doi.org/10.1148/radiol.232558'},{title:L('De Wever: Crazy Paving und radiologisch-pathologische Korrelation (2011)','De Wever: crazy paving and radiological-pathological correlation (2011)','دو وِوِر: کریزی‌پیونگ و تطبیق رادیولوژی-آسیب‌شناسی (۲۰۱۱)'),url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3259383/'}]
HRCT_LESSONS['hrct-architekturmuster'].clinicalReferences.push({title:L('ATS/ERS/JRS/ALAT: UIP-Muster (2022)','ATS/ERS/JRS/ALAT: UIP pattern (2022)','ATS/ERS/JRS/ALAT: الگوی UIP (۲۰۲۲)'),url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9851481/'})

HRCT_LESSONS['hrct-dichteanhebung'].clinicalReferences = [
  {title:L('Fleischner Society: Thorax-Begriffe (2024)','Fleischner Society: thoracic terminology (2024)','انجمن فلایشنر: اصطلاحات قفسهٔ سینه (۲۰۲۴)'),url:'https://doi.org/10.1148/radiol.232558'},
  {title:L('Fleischner Society: inzidentelle Lungenrundherde (2017)','Fleischner Society: incidental pulmonary nodules (2017)','انجمن فلایشنر: ندول‌های ریوی اتفاقی (۲۰۱۷)'),url:'https://doi.org/10.1148/radiol.2017161659'},
  {title:L('Lynch: Rundatelektase bei Asbestexposition, Originalkohorte (1988)','Lynch: rounded atelectasis in asbestos exposure, original cohort (1988)','لینچ: آتلکتازی گرد در مواجهه با آزبست، کوهورت اصلی (۱۹۸۸)'),url:'https://pubmed.ncbi.nlm.nih.gov/3186982/'},
  {title:L('De Wever: Crazy Paving und radiologisch-pathologische Korrelation (2011)','De Wever: crazy paving and radiological-pathological correlation (2011)','دو وِوِر: کریزی‌پیونگ و تطبیق رادیولوژی-آسیب‌شناسی (۲۰۱۱)'),url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3259383/'}
]
