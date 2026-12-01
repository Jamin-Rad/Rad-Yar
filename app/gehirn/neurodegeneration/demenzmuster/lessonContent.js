export const L = (de, en, fa) => ({ de, en, fa })

export const copy = {
  intro: L(
    'Bestimme im Demenz-MRT zuerst, wo der Volumenverlust am stärksten ist. Beurteile seine Verteilung und Symmetrie, danach den Schweregrad und die Begleitbefunde. Das Muster gewinnt an Aussagekraft, wenn es zur zeitlichen Entwicklung und zum führenden kognitiven Symptom passt.',
    'The central question on dementia MRI is where volume loss is greatest. Read distribution and symmetry first, then grade severity and review associated findings. The pattern becomes more informative when it aligns with the time course and the leading cognitive symptom.',
    'پرسش اصلی در MRI دمانس این است که کاهش حجم در کدام ناحیه غالب است. ابتدا توزیع و تقارن، سپس شدت و یافته‌های همراه را ارزیابی کنید. ارزش تشخیصی الگو وقتی بیشتر است که با سیر زمانی و علامت شناختی غالب همخوان باشد.'
  ),
  atlas: L('MRT-Fallatlas', 'MRI case atlas', 'اطلس کیس‌های MRI'),
  atlasIntro: L('Lies zuerst die Anamnese. Wechsle dann zwischen den ausgewählten Originalaufnahmen, prüfe die Befunde und öffne zuletzt die Einordnung. Die vollständigen Serien sind pro Fall verlinkt.', 'Read the history first. Switch between the selected original images, review the findings, then reveal the interpretation. Each case links to its full study.', 'ابتدا شرح حال را بخوانید، سپس نماهای اصلی منتخب را عوض کنید و یافته‌ها را بررسی کنید. در پایان تفسیر را باز کنید. پیوند سری کامل برای هر کیس در دسترس است.'),
  protocol: L('Lesereihenfolge und MRT-Sequenzen', 'Reading order and MRI sequences', 'ترتیب خواندن و توالی‌های MRI'),
  scales: L('Visuelle Skalen und Messungen', 'Visual scales and measurements', 'مقیاس‌های بصری و اندازه‌گیری‌ها'),
  vascular: L('Gefäßlast und Ventrikelweite', 'Vascular burden and ventricular size', 'بار عروقی و اندازهٔ بطن‌ها'),
  report: L('Strukturierter Befund', 'Structured reporting', 'گزارش ساختاریافته'),
  look: L('Wo hinschauen?', 'Where to look', 'کجا نگاه کنیم؟'),
  finding: L('Was verändert sich?', 'What changes?', 'چه تغییری دیده می‌شود؟'),
  meaning: L('Was bedeutet es?', 'What does it mean?', 'معنای تشخیصی چیست؟'),
  scheme: L('Lehrschema · Lage der typischen Schwerpunkte', 'Teaching diagram · typical regional predominance', 'شماتیک آموزشی · محل درگیری غالب'),
  front: L('Frontal', 'Anterior', 'قدام'),
  back: L('Okzipital', 'Posterior', 'خلف'),
  lateral: L('Seitenansicht', 'Lateral view', 'نمای جانبی'),
  medial: L('Medialansicht', 'Medial view', 'نمای داخلی'),
}

export const reading = [
  [L('1 · T1 in drei Ebenen', '1 · T1 in three planes', '۱ · T1 در سه صفحه'),
    L('Beginne mit einer hochauflösenden isotropen 3D-T1-Serie. Prüfe axial die globale Verteilung und die Symmetrie, koronar Hippokampi und Temporalpole und parasagittal Precuneus, hinteres Cingulum und Sulcus parietooccipitalis. Achte auf breitere Sulci und schmalere Gyri. Vergleiche beide Seiten auf derselben Schnittebene.', 'Start with high-resolution isotropic 3D T1. Use axial images for global distribution and symmetry, coronal views for hippocampi and temporal poles, and parasagittal views for the precuneus, posterior cingulate and parieto-occipital sulcus. Look for widened sulci and narrowed gyri. Compare homologous levels.', 'با T1 سه‌بعدی ایزوتروپیک و وضوح بالا شروع کنید. توزیع کلی و تقارن را در اکسیال، هیپوکامپ‌ها و قطب‌های تمپورال را در کرونال، و پره‌کونئوس، سینگولیت خلفی و شیار پاریتو–اکسیپیتال را در پاراساژیتال بررسی کنید. به شیارهای بازتر و شکنج‌های باریک‌تر توجه کنید و دو طرف را در سطح یکسان بسنجید.')],
  [L('2 · FLAIR und T2', '2 · FLAIR and T2', '۲ · FLAIR و T2'),
    L('Erfasse periventrikuläre und tiefe Marklagerhyperintensitäten, Lakunen und alte Infarkte. Eine Lakune hat einen liquorähnlichen Kern und oft einen FLAIR-hyperintensen Saum. Größe, Lage und Muster helfen bei der Abgrenzung von erweiterten perivaskulären Räumen. Prüfe zugleich Ventrikel und äußere Liquorräume.', 'Assess periventricular and deep white matter hyperintensities, lacunes and chronic infarcts. A lacune has a CSF-like centre and often a FLAIR-hyperintense rim. Size, location and pattern help distinguish it from enlarged perivascular spaces. Review both ventricles and subarachnoid spaces.', 'هایپراینتنسیتی‌های پری‌ونتریکولار و عمقی مادهٔ سفید، لاکون‌ها و انفارکت‌های قدیمی را ارزیابی کنید. لاکون مرکزی با سیگنال مشابه CSF و اغلب حاشیه‌ای پرسیگنال در FLAIR دارد. اندازه، محل و توزیع در افتراق از فضاهای پری‌واسکولار گشاد کمک می‌کنند. بطن‌ها و فضاهای ساب‌آراکنوئید را هم بررسی کنید.')],
  [L('3 · DWI/ADC und SWI/T2*', '3 · DWI/ADC and SWI/T2*', '۳ · DWI/ADC و SWI/T2*'),
    L('Prüfe DWI zusammen mit ADC auf frische Ischämie. Bei rasch progredientem Verlauf verlangt eine kortikale oder striatale Diffusionsrestriktion eine gezielte Abklärung, unter anderem auf Prionerkrankung. Dokumentiere in SWI/T2* Mikroblutungen nach Verteilung sowie kortikale superfizielle Siderose. Das hilft bei der Einordnung einer möglichen Amyloidangiopathie oder tiefen Mikroangiopathie.', 'Read DWI with ADC for recent ischaemia. With rapid progression, cortical or striatal restriction warrants targeted work-up including for prion disease. On SWI/T2*, record the distribution of microbleeds and any cortical superficial siderosis to help interpret possible amyloid angiopathy or deep small-vessel disease.', 'DWI و ADC را برای ایسکمی اخیر با هم بخوانید. در سیر سریع، محدودیت انتشار قشری یا استریاتال بررسی هدفمند از جمله برای بیماری پریونی می‌خواهد. در SWI/T2* توزیع میکروخونریزی‌ها و سیدروز سطحی قشری را ثبت کنید تا ارزیابی آنژیوپاتی آمیلوئید یا بیماری عروق کوچک عمقی دقیق‌تر شود.')],
  [L('4 · Klinik und Voraufnahmen', '4 · Clinical context and prior MRI', '۴ · زمینهٔ بالینی و MRI قبلی'),
    L('Ordne die regionale Betonung nach Alter, führendem Symptom und Verlauf ein. Vergleiche Voraufnahmen bei möglichst gleicher Ebene und Technik. Erhebe Raumforderung, Subduralhämatom oder Hydrozephalus als eigenständige Befunde. Kontrastmittel richtet sich nach der klinischen Frage, etwa bei Verdacht auf entzündliche, infektiöse oder neoplastische Ursachen.', 'Interpret regional predominance in light of age, leading symptom and trajectory. Compare prior MRI at similar planes and technique when possible. Report a mass, subdural haematoma or hydrocephalus in its own right. Contrast is guided by the clinical question, for example suspected inflammatory, infectious or neoplastic disease.', 'غلبهٔ ناحیه‌ای را با سن، علامت غالب و سیر بیماری تطبیق دهید. در حد امکان MRI قبلی را در برش‌ها و تکنیک مشابه مقایسه کنید. توده، هماتوم ساب‌دورال یا هیدروسفالی را جداگانه گزارش کنید. تزریق کنتراست تابع سؤال بالینی است، مانند شک به علت التهابی، عفونی یا نئوپلاستیک.')],
]

export const patterns = [
  {
    id: 'alzheimer', title: L('Amnestisches Muster', 'Amnestic pattern', 'الگوی فراموشی'),
    rows: [
      [copy.look, L('Koronare T1 auf Höhe der Hippokampuskörper, schräg senkrecht zur Hippokampuslängsachse. Vergleiche Höhe der Hippokampi, Fissura choroidea und Temporalhörner auf beiden Seiten.', 'Use oblique coronal T1 perpendicular to the hippocampal long axis at the hippocampal bodies. Compare hippocampal height, choroidal fissures and temporal horns on both sides.', 'T1 کرونال مایل را عمود بر محور طولی هیپوکامپ در سطح تنه تنظیم کنید. ارتفاع هیپوکامپ، فیشور کوروئید و شاخ تمپورال را دوطرفه مقایسه کنید.')],
      [copy.finding, L('Mesial-temporaler Volumenverlust betont Hippokampus und entorhinalen Kortex. Mit zunehmender Atrophie werden die angrenzenden Liquorräume größer. Dokumentiere einen Seitenunterschied und eine mögliche parietale Mitbeteiligung.', 'Medial temporal loss involves the hippocampus and entorhinal cortex. Adjacent CSF spaces enlarge as atrophy increases. Report any asymmetry and coexisting parietal involvement.', 'کاهش حجم تمپورال داخلی هیپوکامپ و قشر انتورینال را درگیر می‌کند. با افزایش آتروفی، فضاهای مجاور CSF بزرگ‌تر می‌شوند. عدم تقارن یا درگیری همزمان پاریتال را ثبت کنید.')],
      [copy.meaning, L('Bei progredienter Störung des episodischen Neugedächtnisses stützt das Muster einen Alzheimer-Phänotyp. Mesial-temporale Atrophie findet sich auch bei LATE, Hippokampussklerose und Mischpathologien. Ein niedriger MTA-Score kann bei posterioren oder frühen Alzheimer-Phänotypen vorkommen.', 'With progressive impairment of new episodic memory, this pattern supports an Alzheimer phenotype. Medial temporal atrophy also occurs in LATE, hippocampal sclerosis and mixed pathology. A low MTA score can occur in posterior or early Alzheimer phenotypes.', 'در اختلال پیش‌روندهٔ ثبت خاطرات رویدادی تازه، این الگو از فنوتیپ آلزایمر حمایت می‌کند. آتروفی تمپورال داخلی در LATE، اسکلروز هیپوکامپ و پاتولوژی‌های مختلط هم دیده می‌شود. در فنوتیپ خلفی یا مراحل اولیهٔ آلزایمر، MTA می‌تواند پایین باشد.')],
    ],
  },
  {
    id: 'posterior', title: L('Posteriores Muster · PCA', 'Posterior pattern · PCA', 'الگوی خلفی · PCA'),
    rows: [
      [copy.look, L('Parasagittal Precuneus, posterioren Sulcus cinguli und Sulcus parietooccipitalis aufsuchen. Axial und koronar obere Parietalläppchen, parieto-okzipitalen Kortex und Seitenunterschiede bestätigen.', 'Find the precuneus, posterior cingulate sulcus and parieto-occipital sulcus on parasagittal images. Confirm the superior parietal lobules, parieto-occipital cortex and asymmetry on axial and coronal views.', 'در پاراساژیتال پره‌کونئوس، بخش خلفی شیار سینگولیت و شیار پاریتو–اکسیپیتال را پیدا کنید. لوبول‌های پاریتال فوقانی، قشر پاریتو–اکسیپیتال و عدم تقارن را در اکسیال و کرونال تأیید کنید.')],
      [copy.finding, L('Breite posteriore Sulci und schmale parietale Gyri bei relativ besser erhaltenen mesialen Temporallappen. Das Muster kann asymmetrisch oder okzipito-temporal betont sein.', 'Posterior sulci widen and parietal gyri narrow, with relative medial temporal preservation. The pattern may be asymmetric or have an occipitotemporal emphasis.', 'شیارهای خلفی باز و شکنج‌های پاریتال باریک‌اند و تمپورال داخلی نسبتاً حفظ شده است. الگو می‌تواند نامتقارن یا با غلبهٔ اکسیپیتوتمپورال باشد.')],
      [copy.meaning, L('Bei frühen visuell-räumlichen oder visuoperzeptiven Störungen stützt die Verteilung ein PCA-Syndrom, etwa bei Problemen mit Lesen, Ankleiden oder visuell geführtem Greifen. Alzheimer-Pathologie ist häufig. Die zugrunde liegende Erkrankung wird über Klinik und geeignete Biomarker eingeordnet.', 'With early visuospatial or visuoperceptual impairment, such as difficulty reading, dressing or reaching under visual guidance, this distribution supports PCA syndrome. Alzheimer pathology is common. Clinical assessment and appropriate biomarkers inform the underlying aetiology.', 'با اختلال زودرس دیداری–فضایی یا ادراک دیداری، مانند مشکل در خواندن، لباس پوشیدن یا گرفتن اشیا با هدایت بینایی، این توزیع از سندرم PCA حمایت می‌کند. پاتولوژی آلزایمر شایع است. علت زمینه‌ای با یافته‌های بالینی و زیست‌نشانگرهای مناسب تعیین می‌شود.')],
    ],
  },
  {
    id: 'ftd', title: L('Frontales Muster · bvFTD', 'Frontal pattern · bvFTD', 'الگوی فرونتال · bvFTD'),
    rows: [
      [copy.look, L('Vergleiche Orbitofrontalkortex, anteriore Insula, vorderes Cingulum und anteriore Temporallappen mit der hinteren Hemisphäre. Prüfe links und rechts getrennt.', 'Compare orbitofrontal cortex, anterior insula, anterior cingulate and anterior temporal lobes with the posterior hemisphere. Assess both sides separately.', 'قشر اوربیتوفرونتال، اینسولای قدامی، سینگولیت قدامی و تمپورال قدامی را با بخش خلفی نیمکره مقایسه کنید. راست و چپ را جداگانه بررسی کنید.')],
      [copy.finding, L('Die Atrophie ist frontal und/oder anterior temporal betont. Ausgeprägter Volumenverlust kann die Gyri sehr schmal erscheinen lassen und die Vorderhörner ex vacuo erweitern. Die Asymmetrie variiert.', 'Atrophy is predominantly frontal and/or anterior temporal. Marked loss can produce very thin gyri and ex vacuo enlargement of the frontal horns. Asymmetry varies.', 'آتروفی عمدتاً فرونتال و/یا تمپورال قدامی است. کاهش حجم شدید می‌تواند شکنج‌ها را بسیار باریک کند و شاخ‌های فرونتال را به‌صورت اکس‌واکو گشاد کند. میزان عدم تقارن متغیر است.')],
      [copy.meaning, L('Frühe Enthemmung, Apathie, Empathieverlust oder stereotype Verhaltensweisen machen bvFTD plausibler. Das Bild trägt zur klinischen Einordnung bei. Bei ungewöhnlichem Verlauf auch frontal betonten Alzheimer, vaskuläre oder psychiatrische Differenzialdiagnosen erwägen.', 'Early disinhibition, apathy, loss of empathy or stereotyped behaviour increases suspicion of bvFTD. MRI supports the clinical assessment. An atypical course also warrants consideration of frontal-predominant Alzheimer disease and vascular or psychiatric alternatives.', 'مهارگسیختگی، آپاتی، کاهش همدلی یا رفتار کلیشه‌ای زودرس احتمال bvFTD را بیشتر می‌کند. MRI به تفسیر بالینی کمک می‌کند. در سیر نامعمول آلزایمر با غلبهٔ فرونتال و علل عروقی یا روان‌پزشکی را نیز در نظر بگیرید.')],
    ],
  },
  {
    id: 'semantic', title: L('Anterior temporal · svPPA', 'Anterior temporal · svPPA', 'تمپورال قدامی · svPPA'),
    rows: [
      [copy.look, L('Prüfe die Temporalpole, den vorderen Gyrus fusiformis und die Amygdala in koronaren und axialen Rekonstruktionen. Verfolge die Veränderung von anterior nach posterior.', 'Inspect the temporal poles, anterior fusiform gyri and amygdalae on coronal and axial reformats. Follow the gradient from anterior to posterior.', 'قطب‌های تمپورال، بخش قدامی شکنج فوزیفورم و آمیگدالا را در بازسازی‌های کرونال و اکسیال بررسی کنید. شیب درگیری را از قدام به خلف دنبال کنید.')],
      [copy.finding, L('Ausgeprägter, oft linksbetonter Volumenverlust am Temporalpol. Der anteriore temporale Neokortex kann stärker betroffen sein als der Hippokampuskörper. Ein deutlich rechtsbetontes Muster kann andere semantische oder sozial-emotionale Symptome zeigen.', 'Marked anterior temporal pole loss is often left-predominant. The anterior temporal neocortex may be more affected than the hippocampal body. A strongly right-predominant pattern can have different semantic or social-emotional features.', 'کاهش حجم واضح قطب تمپورال اغلب چپ‌غالب است. نئوکورتکس تمپورال قدامی می‌تواند بیش از تنهٔ هیپوکامپ درگیر باشد. در غلبهٔ واضح راست، تظاهرات معنایی یا اجتماعی–هیجانی ممکن است متفاوت باشد.')],
      [copy.meaning, L('Der fortschreitende Verlust von Wortbedeutungen plus Benennstörung spricht für svPPA. Bei nichtflüssig-agrammatischer PPA ist eher der linke posteriore frontoinsuläre Kortex betroffen. Bei logopenischer PPA eher die linke temporoparietale Übergangsregion, häufig bei Alzheimer-Pathologie.', 'Progressive loss of word meaning with impaired naming points to svPPA. Nonfluent/agrammatic PPA more often affects the left posterior frontoinsular cortex. Logopenic PPA more often affects the left temporoparietal junction and frequently reflects Alzheimer pathology.', 'از دست رفتن پیش‌روندهٔ معنی واژه‌ها همراه با اختلال نامیدن به نفع svPPA است. نوع ناروان/آگراماتیسم بیشتر قشر فرونتواینسولار خلفی چپ را درگیر می‌کند. در نوع لوگوپنیک، اتصال تمپوروپاریتال چپ بیشتر گرفتار می‌شود و پاتولوژی آلزایمر شایع است.')],
    ],
  },
  {
    id: 'lewy', title: L('Lewy-Körper-Demenz · DLB', 'Dementia with Lewy bodies · DLB', 'دمانس با اجسام لویی · DLB'),
    rows: [
      [copy.look, L('Prüfe Hippokampi und mesiale Temporallappen sowie eine mögliche vaskuläre oder Alzheimer-typische Begleitpathologie. Ein diskretes MRT ist bei DLB möglich.', 'Assess the hippocampi and medial temporal lobes together with possible vascular or Alzheimer-type copathology. Structural MRI can show little atrophy in DLB.', 'هیپوکامپ و تمپورال داخلی را همراه با احتمال پاتولوژی عروقی یا آلزایمر بررسی کنید. MRI ساختاری در DLB ممکن است آتروفی کمی نشان دهد.')],
      [copy.finding, L('Eine relative Erhaltung der mesialen Temporallappen gegenüber dem typischen amnestischen Alzheimer-Muster ist ein unterstützendes Merkmal. Eine insuläre Beteiligung kann vorkommen, ist aber für die Routine-MRT kein verlässliches Erkennungszeichen.', 'Relative medial temporal preservation compared with typical amnestic Alzheimer disease is supportive. Insular involvement can occur, but is an unreliable signature on routine MRI.', 'حفظ نسبی تمپورال داخلی در مقایسه با آلزایمر فراموشی‌محور یک یافتهٔ حمایتی است. درگیری اینسولا ممکن است رخ دهد، اما نشانهٔ تشخیصی قابل اتکا در MRI معمول نیست.')],
      [copy.meaning, L('Diagnostisch tragen vor allem fluktuierende Kognition, wiederkehrende ausgestaltete visuelle Halluzinationen, REM-Schlaf-Verhaltensstörung und spontaner Parkinsonismus. Bei dieser Konstellation leitet die Klinik die Auswahl weiterer Biomarker, etwa der Dopamintransporter-Bildgebung.', 'Fluctuating cognition, recurrent well-formed visual hallucinations, REM sleep behaviour disorder and spontaneous parkinsonism carry the main diagnostic weight. These features guide further biomarker assessment, for example dopamine transporter imaging.', 'نوسان شناخت، توهم‌های دیداری شکل‌گرفته و تکرارشونده، اختلال رفتار خواب REM و پارکینسونیسم خودبه‌خودی وزن تشخیصی اصلی را دارند. این علائم انتخاب زیست‌نشانگرهای تکمیلی مانند تصویربرداری ناقل دوپامین را هدایت می‌کنند.')],
    ],
  },
]

export const alternatives = [
  [L('Vaskulärer Beitrag', 'Vascular contribution', 'سهم عروقی'),
    L('Beschreibe FLAIR-Marklagerlast, Lakunen, kortikale oder strategisch gelegene Infarkte und Blutungsmarker getrennt. Beurteile auch die Lokalisation. Ein Infarkt im Thalamus oder im Gyrus angularis kann zu einem relevanten Defizit beitragen. Tiefe Mikroblutungen passen eher zu tiefer perforatorischer Arteriopathie, streng lobäre Mikroblutungen oder kortikale superfizielle Siderose können auf eine zerebrale Amyloidangiopathie hinweisen. Die klinische Relevanz hängt von Läsionslast, Zeitbezug und Symptomen ab. Ein neurodegeneratives Muster kann gleichzeitig vorliegen.',
      'Report FLAIR white matter burden, lacunes, cortical or strategic infarcts and haemorrhagic markers separately. Location matters: an infarct in the thalamus or angular gyrus can contribute to significant impairment. Deep microbleeds favour deep perforator arteriopathy, whereas strictly lobar microbleeds or cortical superficial siderosis can suggest cerebral amyloid angiopathy. Clinical relevance depends on lesion burden, timing and symptoms. A neurodegenerative pattern can coexist.',
      'بار ضایعات FLAIR، لاکون‌ها، انفارکت‌های قشری یا راهبردی و نشانگرهای خونریزی را جداگانه گزارش کنید. محل اهمیت دارد: انفارکت تالاموس یا شکنج زاویه‌ای می‌تواند سهم قابل توجهی در نقص شناختی داشته باشد. میکروخونریزی‌های عمقی بیشتر به نفع آرتریوپاتی شاخه‌های سوراخ‌کننده و میکروخونریزی‌های صرفاً لوبار یا سیدروز سطحی قشری مطرح‌کنندهٔ آنژیوپاتی آمیلوئید هستند. ارتباط بالینی به بار ضایعه، زمان و علائم وابسته است. الگوی نورودژنراتیو هم می‌تواند همزمان وجود داشته باشد.')],
  [L('iNPH und Erweiterung ex vacuo', 'iNPH and ex vacuo enlargement', 'iNPH و اتساع اکس‌واکو'),
    L('Beim DESH-Muster fallen erweiterte Seitenventrikel und Sylvische Fissuren bei engen Sulci hochkonvex und medial auf. Prüfe den Balkenwinkel auf einer koronaren Ebene senkrecht zur AC–PC-Linie auf Höhe der hinteren Kommissur. Bei Volumenverlust ex vacuo sind die Sulci im betroffenen Gebiet typischerweise ebenfalls erweitert. Gangstörung, kognitive Verlangsamung und Harndrang oder Inkontinenz erhöhen den klinischen Verdacht auf iNPH. Bei fehlendem DESH bleibt iNPH möglich.',
      'DESH combines enlarged lateral ventricles and Sylvian fissures with tight high-convexity and medial sulci. Assess the callosal angle on a coronal plane perpendicular to the AC–PC line at the posterior commissure. With ex vacuo enlargement, sulci in the regions of tissue loss are typically widened as well. Gait impairment, cognitive slowing and urgency or incontinence raise clinical suspicion for iNPH. iNPH remains possible without DESH.',
      'در الگوی DESH بطن‌های جانبی و شیارهای سیلوین گشاد و شیارهای تحدب فوقانی و مدیال تنگ‌اند. زاویهٔ کالوزال را در صفحهٔ کرونال عمود بر خط AC–PC و در سطح کمیسور خلفی ارزیابی کنید. در اتساع اکس‌واکو، شیارهای ناحیهٔ کاهش حجم معمولاً همزمان گشادند. اختلال راه‌رفتن، کندی شناختی و فوریت یا بی‌اختیاری ادرار شک بالینی به iNPH را بیشتر می‌کنند. در نبود DESH، iNPH همچنان ممکن است.')],
]

export const scales = [
  {
    id: 'mta', title: 'MTA · Scheltens', range: '0–4',
    method: L('Bewerte rechts und links auf vergleichbaren koronaren T1-Schichten. Die drei Landmarken sind Fissura choroidea, Temporalhorn und Hippokampushöhe. Alter, Seitendifferenz und klinischen Kontext in die Interpretation aufnehmen. Referenzgrenzen hängen unter anderem von Alter, Population und der Auswertung pro Seite gegenüber dem Mittelwert ab.', 'Score both sides on comparable coronal T1 images. Read the choroidal fissure, temporal horn and hippocampal height. Interpret with age, asymmetry and clinical context. Reference thresholds depend on age, population and whether each side or the mean is used.', 'هر طرف را در برش‌های قابل مقایسهٔ کرونال T1 نمره دهید. سه شاخص عبارت‌اند از فیشور کوروئید، شاخ تمپورال و ارتفاع هیپوکامپ. سن، عدم تقارن و زمینهٔ بالینی را لحاظ کنید. حدود مرجع به سن، جمعیت و روش نمره‌دهی هر سمت یا میانگین وابسته‌اند.'),
    grades: [
      L('Unauffällige Morphologie', 'Normal morphology', 'شکل طبیعی'),
      L('Fissura choroidea erweitert', 'Choroidal fissure widens', 'گشادی فیشور کوروئید'),
      L('Zusätzlich leicht erweitertes Temporalhorn und leichter Höhenverlust', 'Mild temporal horn enlargement and slight height loss are apparent', 'گشادی خفیف شاخ تمپورال و کاهش خفیف ارتفاع'),
      L('Deutlicher Höhenverlust mit weiter vergrößerten Liquorräumen', 'Clear height loss with further CSF-space enlargement', 'کاهش واضح ارتفاع با گشادی بیشتر فضاهای CSF'),
      L('Schwerer Volumenverlust mit stark erweiterten Liquorräumen', 'Severe volume loss with markedly enlarged CSF spaces', 'کاهش حجم شدید و گشادی واضح فضاهای CSF'),
    ],
  },
  {
    id: 'koedam', title: 'PA · Koedam', range: '0–3',
    method: L('Beurteile die hintere Atrophie in axialer, koronarer und sagittaler Ebene. Werte Precuneus, posterioren Sulcus cinguli, Sulcus parietooccipitalis und parietale Konvexität gemeinsam. Halte auch bei einem Summeneindruck fest, wenn eine Seite überwiegt.', 'Grade posterior atrophy in axial, coronal and sagittal planes. Review the precuneus, posterior cingulate sulcus, parieto-occipital sulcus and parietal convexity together. Record any side predominance alongside the overall grade.', 'آتروفی خلفی را در صفحات اکسیال، کرونال و ساژیتال درجه‌بندی کنید. پره‌کونئوس، بخش خلفی شیار سینگولیت، شیار پاریتو–اکسیپیتال و تحدب پاریتال را با هم بسنجید. در کنار درجهٔ کلی، غلبهٔ یک سمت را هم بنویسید.'),
    grades: [
      L('Keine erkennbare posteriore Atrophie', 'No visible posterior atrophy', 'آتروفی خلفی قابل مشاهده نیست'),
      L('Leichte Sulcuserweiterung und geringe Volumenminderung', 'Mild sulcal widening and volume loss', 'گشادی خفیف شیار و کاهش حجم کم'),
      L('Mäßige Erweiterung und klarer parietaler Volumenverlust', 'Moderate widening and clear parietal loss', 'گشادی متوسط و کاهش حجم واضح پاریتال'),
      L('Ausgeprägte Sulcuserweiterung mit stark ausgedünnten Gyri', 'Marked sulcal widening with very thin gyri', 'گشادی شدید شیار و باریک شدن شدید شکنج‌ها'),
    ],
  },
  {
    id: 'fazekas', title: 'Fazekas · WMH', range: '0–3',
    method: L('Der Fazekas-Grad beschreibt FLAIR-Marklagerhyperintensitäten. Die Originalskala unterscheidet tiefes und periventrikuläres Marklager. Unten steht jeweils zuerst die tiefe und danach die periventrikuläre Kategorie. Lakunen, Infarkte und Mikroblutungen separat angeben.', 'Fazekas describes FLAIR white matter hyperintensities. The original scale distinguishes deep and periventricular white matter. Each row gives the deep category first, then the periventricular category. List lacunes, infarcts and microbleeds separately.', 'فازکاس هایپراینتنسیتی‌های مادهٔ سفید در FLAIR را توصیف می‌کند. مقیاس اصلی نواحی عمقی و پری‌ونتریکولار را جدا می‌کند. در هر ردیف ابتدا نوع عمقی، سپس نوع پری‌ونتریکولار آمده است. لاکون، انفارکت و میکروخونریزی جداگانه گزارش می‌شوند.'),
    grades: [
      L('Keine Hyperintensitäten in beiden Kompartimenten', 'No hyperintensities in either compartment', 'بدون هایپراینتنسیتی در هر دو ناحیه'),
      L('Punktförmige Herde · Kappen oder dünner periventrikulärer Saum', 'Punctate foci · caps or thin periventricular lining', 'کانون‌های نقطه‌ای · کلاهک یا حاشیهٔ باریک پری‌ونتریکولار'),
      L('Beginnende Konfluenz · glatter periventrikulärer Halo', 'Beginning confluence · smooth periventricular halo', 'شروع به‌هم‌پیوستگی · هالهٔ صاف پری‌ونتریکولار'),
      L('Große konfluierende Areale · irreguläre periventrikuläre Ausdehnung ins tiefe Marklager', 'Large confluent areas · irregular periventricular extension into deep white matter', 'نواحی بزرگ به‌هم‌پیوسته · گسترش نامنظم پری‌ونتریکولار به مادهٔ سفید عمقی'),
    ],
  },
  {
    id: 'gca', title: 'GCA · Pasquier', range: '0–3',
    method: L('Die GCA-Skala fasst die kortikale Atrophie zusammen. Ein globaler Grad sollte durch die regionale Betonung und Symmetrie ergänzt werden. Beurteile die Weite der Sulci und die Dicke der Gyri im Alterskontext.', 'GCA summarises cortical atrophy. Supplement a global grade with regional predominance and symmetry. Interpret sulcal width and gyral thickness in the context of age.', 'GCA آتروفی قشری را خلاصه می‌کند. درجهٔ کلی را با الگوی غالب ناحیه‌ای و تقارن تکمیل کنید. عرض شیارها و ضخامت شکنج‌ها را در زمینهٔ سن تفسیر کنید.'),
    grades: [
      L('Keine kortikale Atrophie', 'No cortical atrophy', 'بدون آتروفی قشری'),
      L('Leichte Öffnung der Sulci', 'Mild opening of sulci', 'بازشدگی خفیف شیارها'),
      L('Deutliche Sulcuserweiterung und Volumenverlust der Gyri', 'Clear sulcal widening and reduced gyral volume', 'گشادی واضح شیارها و کاهش حجم شکنج‌ها'),
      L('Schwere Atrophie mit sehr schmalen Gyri', 'Severe atrophy with very thin gyri', 'آتروفی شدید با شکنج‌های بسیار باریک'),
    ],
  },
]

export const ventricleMeasurements = [
  [L('Evans-Index', 'Evans index', 'شاخص ایوانز'),
    L('Maximale Breite der Vorderhörner geteilt durch den maximalen inneren Schädeldurchmesser auf derselben axialen Schicht. Ein Wert um 0,30 oder höher markiert eine Ventrikulomegalie und muss mit Sulcusverteilung und Klinik abgeglichen werden.', 'Divide the maximal frontal horn width by the maximal inner skull diameter on the same axial slice. A value around 0.30 or higher marks ventriculomegaly. Interpret it with the sulcal pattern and clinical findings.', 'بیشترین عرض شاخ‌های فرونتال را بر بیشترین قطر داخلی جمجمه در همان برش اکسیال تقسیم کنید. حدود ۰٫۳۰ یا بیشتر نشان‌دهندهٔ بزرگی بطن‌هاست و باید با توزیع شیارها و بالین تطبیق داده شود.')],
  [L('Balkenwinkel', 'Callosal angle', 'زاویهٔ کالوزال'),
    L('Miss den Winkel zwischen den medialen Wänden der Seitenventrikel in der definierten koronaren Ebene. Ein Winkel unter etwa 90° stützt bei passender Verteilung iNPH. Eine abweichende Rekonstruktion verändert den Messwert.', 'Measure the angle between the medial ventricular walls on the defined coronal plane. An angle below about 90° supports iNPH when the overall distribution fits. Different reformatting changes the measurement.', 'زاویهٔ بین دیواره‌های داخلی بطن‌های جانبی را در صفحهٔ کرونال تعریف‌شده بسنجید. زاویهٔ کمتر از حدود ۹۰ درجه در صورت تطابق الگوی کلی از iNPH حمایت می‌کند. تغییر صفحهٔ بازسازی مقدار را تغییر می‌دهد.')],
]

export const reporting = [
  [L('Verteilung und Schwere', 'Distribution and severity', 'توزیع و شدت'),
    L('Globales Ausmaß, führende Region, Seitenbetonung und relative Aussparung angeben. Bei geeigneter Bildqualität visuelle Skalen ergänzen. Einen Vorvergleich mit Datum und Progression dokumentieren.', 'State global severity, the leading region, laterality and relative sparing. Add visual grades where image quality allows. Document the date of any comparison and interval progression.', 'شدت کلی، ناحیهٔ غالب، طرف درگیرتر و نواحی نسبتاً حفظ‌شده را بیان کنید. اگر کیفیت تصویر مناسب است، نمره‌های بصری را اضافه کنید. تاریخ و پیشرفت در مقایسه با MRI قبلی را مستند کنید.')],
  [L('Begleitbefunde', 'Associated findings', 'یافته‌های همراه'),
    L('Marklagerveränderungen, Lakunen, strategische Infarkte, Mikroblutungen und Siderose gesondert aufführen. Bei Ventrikulomegalie die Verteilung der äußeren Liquorräume und gegebenenfalls Evans-Index sowie Balkenwinkel beschreiben.', 'List white matter changes, lacunes, strategic infarcts, microbleeds and siderosis independently. With ventriculomegaly, describe the distribution of subarachnoid spaces and, where relevant, the Evans index and callosal angle.', 'تغییرات مادهٔ سفید، لاکون‌ها، انفارکت‌های راهبردی، میکروخونریزی و سیدروز را جداگانه ذکر کنید. در بزرگی بطن‌ها، توزیع فضاهای ساب‌آراکنوئید و در صورت لزوم شاخص ایوانز و زاویهٔ کالوزال را گزارش کنید.')],
  [L('Beispielbefund', 'Example report', 'نمونهٔ گزارش'),
    L('Bilaterale, linksbetonte parietale Volumenminderung mit erweiterten intraparietalen Sulci und relativ erhaltenen Hippokampi. Geringe tiefe Marklagerhyperintensitäten (Fazekas 1). Keine Diffusionsrestriktion. Bei führender visuokonstruktiver Störung unterstützt die Verteilung ein PCA-Syndrom.', 'Bilateral parietal volume loss, greater on the left, with widened intraparietal sulci and relatively preserved hippocampi. Mild deep white matter hyperintensities (Fazekas 1). No restricted diffusion. With predominant visuoconstructive dysfunction, the distribution supports PCA syndrome.', 'کاهش حجم دوطرفهٔ پاریتال با غلبهٔ چپ، گشادی شیارهای اینتراپاریتال و حفظ نسبی هیپوکامپ‌ها. هایپراینتنسیتی خفیف مادهٔ سفید عمقی (فازکاس ۱). محدودیت انتشار دیده نمی‌شود. در صورت غلبهٔ اختلال دیداری–ساختاری، توزیع از سندرم PCA حمایت می‌کند.')],
]

export const references = [
  ['ACR · Dementia', 'https://pubmed.ncbi.nlm.nih.gov/40409878/', L('Geeignetheit der Bildgebung', 'Imaging appropriateness', 'انتخاب روش تصویربرداری')],
  ['Scheltens et al. · MTA', 'https://pubmed.ncbi.nlm.nih.gov/1431963/', L('Visuelle temporomesiale Atrophie', 'Visual medial temporal atrophy', 'ارزیابی بصری آتروفی تمپورال داخلی')],
  ['Koedam et al. · PA', 'https://pubmed.ncbi.nlm.nih.gov/21805370/', L('Entwicklung der posterioren Atrophieskala', 'Development of the posterior atrophy scale', 'تدوین مقیاس آتروفی خلفی')],
  ['Crutch et al. · PCA', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5788455/', L('Konsensus zum PCA-Syndrom', 'PCA syndrome consensus', 'اجماع سندرم PCA')],
  ['Rascovsky et al. · bvFTD', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3170532/', L('Kriterien der behavioralen Variante', 'Behavioural variant criteria', 'معیارهای نوع رفتاری')],
  ['Gorno-Tempini et al. · PPA', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3059138/', L('Klassifikation der Aphasievarianten', 'Classification of aphasia variants', 'طبقه‌بندی انواع آفازی')],
  ['McKeith et al. · DLB', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5496518/', L('Klinische Kriterien und Biomarker', 'Clinical criteria and biomarkers', 'معیارهای بالینی و زیست‌نشانگرها')],
  ['Fazekas et al. · WMH', 'https://pubmed.ncbi.nlm.nih.gov/3496763/', L('Ursprüngliche Marklagerskalen', 'Original white matter grading', 'مقیاس اصلی مادهٔ سفید')],
  ['Pasquier et al. · GCA', 'https://pubmed.ncbi.nlm.nih.gov/8864706/', L('Visuelle globale kortikale Atrophie', 'Visual global cortical atrophy', 'ارزیابی بصری آتروفی کلی قشر')],
  ['Duering et al. · STRIVE-2', 'https://pubmed.ncbi.nlm.nih.gov/37236211/', L('MRT-Marker der zerebralen Mikroangiopathie', 'MRI markers of cerebral small vessel disease', 'نشانگرهای MRI بیماری عروق کوچک مغز')],
  ['Nakajima et al. · iNPH', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7905302/', L('DESH und standardisierte Messungen', 'DESH and standard measurements', 'DESH و اندازه‌گیری‌های استاندارد')],
]
