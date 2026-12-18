const L = (de, en, fa) => ({ de, en, fa })

export const EPIPLOICA_LESSON = {
  id: 'appendicitis-epiploica',
  title: L('Epiploische Appendagitis', 'Epiploic appendagitis', 'التهاب زائدهٔ چربی کولون'),
  heroAlt: L('Schematischer Kolonabschnitt mit äußeren Fettanhängen; ein Anhang ist mit hellem Entzündungssaum hervorgehoben. Keine CT-Aufnahme.', 'Schematic colon segment with outer fat appendages; one appendage is highlighted by a bright inflammatory rim. This is not a CT image.', 'طرح شماتیک بخشی از کولون با زائده‌های چربی بیرونی؛ یک زائده با حاشیهٔ روشن التهابی مشخص شده است. این شکل تصویر CT نیست.'),
  chapters: [
    { id: 'fat-appendage', icon: 'fat', title: L('Fettanhang statt Wurmfortsatz', 'A fat appendage on the colon', 'زائدهٔ چربی روی کولون'), paragraphs: [
      L('Appendices epiploicae sind kleine, fettgefüllte Anhänge an der Außenseite des Kolons. Torsion oder eine venöse Thrombose können einen ischämischen Infarkt mit lokaler Entzündung auslösen: die primäre epiploische Appendagitis. Sie betrifft nicht den Wurmfortsatz.', 'Epiploic appendages are small fat-filled projections on the outer surface of the colon. Torsion or venous thrombosis can cause ischaemic infarction with local inflammation: primary epiploic appendagitis. This is distinct from inflammation of the vermiform appendix.', 'زائده‌های اپیپلوئیک، زوائد کوچک پُر از چربی روی سطح بیرونی کولون‌اند. پیچ‌خوردگی یا ترومبوز وریدی می‌تواند به انفارکتوس ایسکمیک و التهاب موضعی منجر شود: التهاب اولیهٔ زائدهٔ چربی کولون. این بیماری با التهاب آپاندیس کرمی متفاوت است.'),
      L('Typisch ist ein akut einsetzender, umschriebener Schmerz, häufig im linken Unterbauch. Die Schmerzstelle lenkt die Bildsuche, entscheidet aber allein nicht zwischen Appendagitis und Divertikulitis.', 'Acute focal pain, often in the left lower quadrant, is typical. The site guides the image search but does not by itself distinguish appendagitis from diverticulitis.', 'درد حاد و موضعی، اغلب در ربع تحتانی چپ شکم، تیپیک است. محل درد جست‌وجوی تصویری را هدایت می‌کند، اما به‌تنهایی التهاب زائدهٔ چربی را از دیورتیکولیت جدا نمی‌کند.'),
    ] },
    { id: 'ct-pattern', icon: 'ct', title: L('Den Herd am Kolon finden', 'Find the lesion beside the colon', 'ضایعه را کنار کولون پیدا کنید'), paragraphs: [
      L('Suche eine kleine ovale Läsion mit Fettgewebsdichte direkt am Kolon und reaktiver Verdichtung des umgebenden Fetts. Die Läsion misst meist wenige Zentimeter; 3 cm sind keine starre diagnostische Ausschlussgrenze.', 'Look for a small oval fat-attenuation lesion abutting the colon, with inflammatory stranding in the surrounding fat. It usually measures a few centimetres; 3 cm is not a rigid diagnostic exclusion cutoff.', 'به‌دنبال ضایعهٔ کوچک و بیضی با چگالی چربی، چسبیده به کولون و همراه با رشته‌های التهابی در چربی اطراف باشید. اندازه معمولاً چند سانتی‌متر است؛ ۳ سانتی‌متر آستانهٔ قطعی برای رد تشخیص نیست.'),
    ], task: L('Im Quellenfall: Finde die fettige Läsion in der linken Fossa iliaca neben dem Sigma.\nVergleiche ihren Randsaum mit der benachbarten Darmwand. Der helle Ring ist leichter zu erkennen als ein eindeutiger zentraler Punkt.', 'In the source case, locate the fatty lesion in the left iliac fossa beside the sigmoid.\nCompare its rim with the adjacent bowel wall. The bright rim is easier to identify than a definite central dot.', 'در کیس منبع، ضایعهٔ چربی را در حفرهٔ ایلیاک چپ کنار سیگموئید پیدا کنید.\nحاشیهٔ آن را با دیوارهٔ مجاور روده مقایسه کنید. حاشیهٔ روشن از یک نقطهٔ مرکزیِ قطعی واضح‌تر است.'),
    },
    { id: 'bowel-context', icon: 'bowel', title: L('Darmwand und Verlauf mitprüfen', 'Check the bowel wall and clinical course', 'دیوارهٔ روده و سیر بالینی را هم بررسی کنید'), paragraphs: [
      L('Beim typischen primären Muster liegt das Entzündungszentrum im Fettanhang; die angrenzende Darmwand ist wenig oder nicht verdickt. Eine stärkere Wandreaktion oder ein entzündetes Divertikel lenken den Blick auf Divertikulitis mit möglicher sekundärer Beteiligung der Fettanhänge.\nRing oder Dot allein trennen diese Situationen nicht sicher.', 'In the typical primary pattern, inflammation is centred in the fat appendage, with little or no adjacent bowel-wall thickening. More prominent wall changes or an inflamed diverticulum raise concern for diverticulitis with possible secondary appendage inflammation.\nA ring or dot alone does not reliably separate these situations.', 'در الگوی اولیهٔ تیپیک، مرکز التهاب در زائدهٔ چربی است و دیوارهٔ مجاور روده ضخیم‌شدگی اندک دارد یا ضخیم نشده است. تغییرات واضح‌تر دیواره یا دیورتیکول ملتهب، دیورتیکولیت با احتمال درگیری ثانویهٔ زائده‌های چربی را مطرح می‌کند.\nحاشیه یا نقطهٔ مرکزی به‌تنهایی این وضعیت‌ها را با اطمینان از هم جدا نمی‌کند.'),
      L('Eine sicher eingeordnete, unkomplizierte primäre Appendagitis ist meist selbstlimitierend und wird in der Regel konservativ behandelt. Antibiotika oder eine Operation sind dafür nicht routinemäßig nötig.\nBei unklarem Befund, zunehmenden, anhaltenden oder wiederkehrenden Beschwerden die Diagnose und andere Ursachen erneut prüfen.', 'Confidently diagnosed uncomplicated primary appendagitis is usually self-limiting and managed conservatively. Antibiotics or surgery are not routinely needed for that pattern.\nReassess the diagnosis and other causes when findings are uncertain or symptoms worsen, persist or recur.', 'التهاب اولیه و بدون عارضهٔ زائدهٔ چربی، اگر با اطمینان تشخیص داده شود، معمولاً خودمحدودشونده است و درمان محافظه‌کارانه دارد. برای این الگو، آنتی‌بیوتیک یا جراحی به‌طور روتین لازم نیست.\nدر یافته‌های نامعین یا علائم رو به تشدید، پایدار یا عودکننده، تشخیص و علت‌های دیگر دوباره بررسی شوند.'),
    ] },
  ],
  ctRows: [
    [L('Fettiges Zentrum', 'Fatty centre', 'مرکز چربی'), L('Ovale, kolonständige Läsion mit umgebender Fettgewebsreaktion.', 'An oval lesion abutting the colon with surrounding fat stranding.', 'ضایعهٔ بیضی چسبیده به کولون، همراه با رشته‌های التهابی در چربی اطراف.')],
    [L('Hyperattenuierender Randsaum', 'Hyperattenuating rim', 'حاشیهٔ پُرچگال'), L('Dünner heller Saum um das Fett: entzündete serosale Begrenzung.', 'A thin bright rim around the fat: the inflamed serosal covering.', 'حاشیهٔ باریک و روشن پیرامون چربی: پوشش سروزیِ ملتهب.')],
    [L('Central dot sign', 'Central dot sign', 'نشانهٔ نقطهٔ مرکزی'), L('Ein zentraler dichter Punkt oder Strich kann dem thrombosierten Gefäßstiel entsprechen. Er unterstützt das Muster, fehlt aber bei vielen Fällen.', 'A central dense dot or line may represent the thrombosed vascular pedicle. It supports the pattern but is absent in many cases.', 'نقطه یا خط پُرچگال مرکزی می‌تواند با پایهٔ عروقیِ ترومبوزه مطابقت داشته باشد. از الگو حمایت می‌کند، اما در بسیاری از موارد دیده نمی‌شود.')],
  ],
  figure: {
    src: '/abdomen/epiploica/ct-montage.png', width: 1370, height: 875,
    sourceUrl: 'https://radiopaedia.org/cases/85024',
    sourceLabel: L('Originalfall auf Radiopaedia · rID85024', 'Original Radiopaedia case · rID85024', 'کیس اصلی در Radiopaedia · rID85024'),
    alt: L('Vier axiale CT-Ausschnitte aus dem Quellenfall mit einer ovalen Fettgewebsläsion und dichtem Randsaum neben dem Sigma links im Becken.', 'Four axial CT extracts from the source case showing an oval fat-density lesion with a dense rim beside the sigmoid in the left pelvis.', 'چهار برش محوری CT از کیس منبع با ضایعهٔ بیضی دارای چگالی چربی و حاشیهٔ پُرچگال کنار سیگموئید در سمت چپ لگن.'),
    caption: L('Abdomen.pdf, PDF S.97 / Druck S.96. Die Montage zeigt den fettzentrierten Herd mit dünnem Randsaum neben dem Sigma; die angrenzende Kolonwand ist nicht relevant verdickt. Ein sicherer zentraler Dot wird hier nicht vorausgesetzt. Die vollständige CT-Serie ist nicht gezeigt.', 'Abdomen.pdf, PDF p.97 / printed p.96. The montage shows the fat-centred lesion with a thin rim beside the sigmoid; the adjacent colonic wall is not substantially thickened. A definite central dot is not required here. The complete CT series is not shown.', 'Abdomen.pdf، صفحهٔ PDF ۹۷ / چاپی ۹۶. مونتاژ، ضایعه‌ای با مرکز چربی و حاشیهٔ باریک کنار سیگموئید نشان می‌دهد؛ دیوارهٔ مجاور کولون ضخیم‌شدگی قابل‌توجه ندارد. وجود نقطهٔ مرکزیِ قطعی در اینجا پیش‌فرض نیست. مجموعهٔ کامل CT نمایش داده نشده است.'),
  },
  question: {
    question: L('Bei akutem linkem Unterbauchschmerz zeigt CT eine kleine ovale Fettgewebsläsion am Sigma mit dünnem dichtem Randsaum und kaum Darmwandreaktion. Ein zentraler Dot ist nicht erkennbar. Welche Einordnung ist am besten begründet?', 'With acute left lower quadrant pain, CT shows a small oval fat-density lesion beside the sigmoid with a thin dense rim and minimal bowel-wall reaction. No central dot is visible. Which interpretation is best supported?', 'در درد حاد ربع تحتانی چپ شکم، CT ضایعهٔ کوچک و بیضی با چگالی چربی کنار سیگموئید، حاشیهٔ باریک پُرچگال و واکنش اندک دیوارهٔ روده نشان می‌دهد. نقطهٔ مرکزی دیده نمی‌شود. کدام تفسیر بیش از همه پشتیبانی می‌شود؟'),
    options: [
      L('Eine Sigmadivertikulitis mit sekundärer Fettreaktion ist wahrscheinlicher; Darmwand und Divertikel gezielt nachprüfen.', 'Sigmoid diverticulitis with secondary fat stranding is more likely; reassess the bowel wall and look specifically for an inflamed diverticulum.', 'دیورتیکولیت سیگموئید با التهاب ثانویهٔ چربی محتمل‌تر است؛ دیوارهٔ روده را دوباره بررسی کنید و به‌طور مشخص در پی دیورتیکول ملتهب باشید.'),
      L('Das Muster spricht für primäre epiploische Appendagitis; den übrigen Darm und klinischen Kontext mitbeurteilen.', 'The pattern favours primary epiploic appendagitis; also assess the remaining bowel and clinical context.', 'الگو به نفع التهاب اولیهٔ زائدهٔ چربی است؛ سایر قسمت‌های روده و زمینهٔ بالینی نیز بررسی شوند.'),
      L('Ein Omentuminfarkt ist wahrscheinlicher; die Beziehung der Läsion zum Kolon ist für diese Einordnung zweitrangig.', 'Omental infarction is more likely; the lesion’s relationship to the colon is secondary to that interpretation.', 'انفارکتوس امنتوم محتمل‌تر است؛ ارتباط ضایعه با کولون در این تفسیر اهمیت ثانویه دارد.'),
      L('Die Fettgewebsreaktion ist unspezifisch; ohne zentralen Dot lässt sich der Infarkttyp nicht weiter einordnen.', 'The fat stranding is non-specific; without a central dot, the type of infarction cannot be further classified.', 'التهاب چربی غیراختصاصی است؛ بدون نقطهٔ مرکزی نمی‌توان نوع انفارکتوس را بیشتر مشخص کرد.'),
    ],
    answer: 1,
    feedback: L('Entscheidend ist die Kombination aus kolonständigem Fettzentrum, dünnem Randsaum und geringer Wandreaktion. Der Dot ist nicht obligat. Eine Divertikulitis wird wahrscheinlicher, wenn die Darmwand und ein Divertikel im Zentrum der Entzündung stehen; ein Omentuminfarkt liegt typischerweise nicht direkt am Kolon an. Die vollständige CT-Serie und der klinische Kontext bleiben wichtig.', 'The combination of a fat-centred lesion abutting the colon, a thin rim and little wall reaction is key. A central dot is not required. Diverticulitis becomes more likely when the bowel wall and a diverticulum are the inflammatory epicentre; an omental infarct is typically not directly attached to the colon. The full CT series and clinical context remain important.', 'ترکیب ضایعهٔ چربی‌محور چسبیده به کولون، حاشیهٔ باریک و واکنش اندک دیواره مهم است. وجود نقطهٔ مرکزی الزامی نیست. اگر مرکز التهاب دیوارهٔ روده و یک دیورتیکول باشد، دیورتیکولیت محتمل‌تر می‌شود؛ انفارکتوس امنتوم معمولاً مستقیماً به کولون نمی‌چسبد. بررسی مجموعهٔ کامل CT و زمینهٔ بالینی همچنان اهمیت دارد.'),
  },
  cards: [
    [L('Wo liegt das Entzündungszentrum?', 'Where is the inflammation centred?', 'مرکز التهاب کجاست؟'), L('Im Fettanhang direkt außen am Kolon; angrenzende Darmwand separat prüfen.', 'In a fat appendage on the outside of the colon; assess the adjacent bowel wall separately.', 'در زائدهٔ چربی روی سطح بیرونی کولون؛ دیوارهٔ مجاور روده جداگانه بررسی شود.')],
    [L('Was bedeutet ein fehlender Dot?', 'What does an absent dot mean?', 'ندیدن نقطهٔ مرکزی چه معنایی دارد؟'), L('Er schließt die Appendagitis nicht aus. Fettzentrum, Randsaum und Darmbezug zusammen beurteilen.', 'It does not exclude appendagitis. Assess the fatty centre, rim and relationship to bowel together.', 'بیماری را رد نمی‌کند. مرکز چربی، حاشیه و ارتباط با روده را با هم بررسی کنید.')],
    [L('Wann das primäre Muster hinterfragen?', 'When should the primary pattern be questioned?', 'چه زمانی الگوی اولیه را زیر سؤال ببریم؟'), L('Bei deutlicher Darmwandentzündung, entzündetem Divertikel oder unpassendem klinischem Verlauf.', 'With prominent bowel-wall inflammation, an inflamed diverticulum or a discordant clinical course.', 'در التهاب واضح دیوارهٔ روده، دیورتیکول ملتهب یا سیر بالینی ناسازگار.')],
  ],
  summary: [
    L('Fettzentrum direkt am Kolon und dünnen Randsaum gemeinsam erkennen.', 'Recognise the fatty centre abutting the colon together with its thin rim.', 'مرکز چربی چسبیده به کولون را همراه با حاشیهٔ باریک آن بشناسید.'),
    L('Ein fehlender Dot und eine einzelne Größenangabe entscheiden die Diagnose nicht.', 'Neither an absent dot nor a size measurement alone decides the diagnosis.', 'نبود نقطهٔ مرکزی یا یک اندازه‌گیری منفرد، تشخیص را تعیین نمی‌کند.'),
    L('Darmwand und Verlauf prüfen, bevor ein unkompliziertes primäres Muster angenommen wird.', 'Check the bowel wall and course before assuming an uncomplicated primary pattern.', 'پیش از فرض الگوی اولیه و بدون عارضه، دیوارهٔ روده و سیر را بررسی کنید.'),
  ],
}

export const EPIPLOICA_QUESTIONS = Object.fromEntries(['de', 'en', 'fa'].map(lang => [lang, [{
  id: `appendicitis-epiploica-${lang}-01`, fach: 'abdomen', tags: ['appendicitis-epiploica'],
  question: EPIPLOICA_LESSON.question.question[lang],
  options: EPIPLOICA_LESSON.question.options.map((value, index) => ({ id: String.fromCharCode(65 + index), text: value[lang] })),
  correct: 'B', explanation: EPIPLOICA_LESSON.question.feedback[lang],
}]]))

export const EPIPLOICA_FLASHCARD_TOPIC = {
  id: 'appendicitis-epiploica', area: 'Abdomen', chapter: 'Peritoneum & Mesenterium', icon: 'CT', iconImage: '/fach/abdomen.png', color: '#b5853c',
  href: '/flashcards/appendicitis-epiploica',
  title: L('Epiploische Appendagitis', 'Epiploic appendagitis', 'التهاب زائدهٔ چربی کولون'),
  subtitle: L('CT-Muster · Randsaum · Darmwandkontext', 'CT pattern · hyperattenuating rim · bowel-wall context', 'الگوی CT · حاشیهٔ پُرچگال · وضعیت دیوارهٔ روده'),
}

export const EPIPLOICA_FLASHCARDS = EPIPLOICA_LESSON.cards.map(([front, answer], index) => ({
  id: `appendicitis-epiploica-${index + 1}`,
  topicId: EPIPLOICA_FLASHCARD_TOPIC.id,
  category: L('CT-Muster', 'CT pattern', 'الگوی CT'),
  front, answer,
  source: 'Abdomen.pdf PDF p.97 (printed p.96); RadYar lesson /abdomen/peritoneum/appendicitis-epiploica',
}))
