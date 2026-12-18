'use client'

import TeachingRows from '@/components/lesson-template/TeachingRows'
import LessonReferenceShell from '@/components/LessonReferenceShell'
import { CONTRAST_QUESTIONS } from '@/data/contrastMedia'
import { useLanguage } from '@/providers/LanguageProvider'

const L = (de, en, fa) => ({ de, en, fa })
const title = L('Ultraschall-Kontrastmittel: Mikrobläschen & CEUS', 'Ultrasound contrast: microbubbles & CEUS', 'ماده حاجب سونوگرافی: میکروحباب‌ها و CEUS')
const goals = [
  L('Mikrobläschen und ihr intravasales Verhalten erklären.', 'Explain microbubbles and their intravascular behaviour.', 'میکروحباب‌ها و رفتار درون‌عروقی آن‌ها را توضیح دهید.'),
  L('CEUS-Signal und typische Einsatzfelder einordnen.', 'Describe the CEUS signal and common applications.', 'سیگنال CEUS و کاربردهای رایج را بشناسید.'),
  L('Zulassung und Sicherheit präparat- und routenspezifisch prüfen.', 'Check authorisation and safety for the specific product and route.', 'مجوز و ایمنی را برای فرآورده و مسیر تجویز مشخص بررسی کنید.'),
]
const check = {
  question: L('Welche Aussage zu intravenösem SonoVue in der EU ist korrekt?', 'Which statement about intravenous SonoVue in the EU is correct?', 'کدام عبارت درباره SonoVue وریدی در اتحادیه اروپا درست است؟'),
  options: [
    L('Es ist bei jeder Leber- oder Nierenläsion zugelassen.', 'It is authorised for every liver or renal lesion.', 'برای هر ضایعهٔ کبد یا کلیه مجاز است.'),
    L('Es soll nur eingesetzt werden, wenn die Untersuchung ohne Kontrast nicht schlüssig ist; zugelassene Anwendungen stehen in der Fachinformation.', 'Use it only when unenhanced imaging is inconclusive; authorised uses are specified in the product information.', 'فقط وقتی بررسی بدون ماده حاجب نتیجه‌بخش نیست استفاده شود؛ کاربردهای مجاز در اطلاعات رسمی فرآورده آمده‌اند.'),
    L('Es verteilt sich nach intravenöser Gabe im Interstitium.', 'After intravenous administration it distributes into the interstitium.', 'پس از تزریق وریدی در فضای بینابینی پخش می‌شود.'),
  ], answer: 1,
  explanation: L('Die EU-Fachinformation nennt konkrete Anwendungen. Die Charakterisierung von Nierenzysten ist dort keine zugelassene IV-Indikation; lokale Zulassung und Off-label-Regeln prüfen.', 'The EU product information lists specific uses. Renal cyst characterisation is not a labelled IV indication there; check local authorisation and off-label rules.', 'اطلاعات رسمی اتحادیه اروپا کاربردهای مشخصی دارد. مشخصه‌یابی کیست کلیه در آن اندیکاسیون وریدیِ دارای مجوز نیست؛ مقررات محلی و off-label را بررسی کنید.'),
}
const summary = [
  L('Intravenöse Mikrobläschen bleiben intravasal und verstärken das Blutpoolsignal.', 'Intravenous microbubbles remain intravascular and enhance the blood-pool signal.', 'میکروحباب‌های وریدی درون عروق می‌مانند و سیگنال خون را تقویت می‌کنند.'),
  L("Nichtlineare Blasenschwingungen erzeugen das Kontrastsignal; niedriger MI begrenzt die Zerstörung. Anflutung und Wash-out im zeitlichen Verlauf beurteilen.", "Nonlinear bubble oscillation generates contrast signal; low MI limits destruction. Assess wash-in and wash-out over time.", "نوسان غیرخطی حباب سیگنال کنتراست می‌سازد؛ MI پایین تخریب را محدود می‌کند. ورود و wash-out در طول زمان ارزیابی شوند."),
  L('Zulassung und Sicherheit hängen von Präparat und Applikationsweg ab.', 'Authorisation and safety depend on product and route.', 'مجوز و ایمنی به فرآورده و مسیر تجویز وابسته‌اند.'),
]

function BubbleDiagram({ lang }) {
  const labels = lang === 'fa'
    ? { emit: 'پرتو ارسالی: f₀', tissue: 'بافت: عمدتاً خطی، f₀', bubble: 'میکروحباب: غیرخطی، هارمونیک‌ها', mode: 'MI پایین: جداسازی بهتر؛ تخریب کمتر' }
    : lang === 'en'
      ? { emit: 'Transmitted beam: f₀', tissue: 'Tissue: mainly linear, f₀', bubble: 'Microbubble: nonlinear, harmonics', mode: 'Low MI: better separation; less destruction' }
      : { emit: 'Gesendeter Puls: f₀', tissue: 'Gewebe: überwiegend linear, f₀', bubble: 'Mikrobläschen: nichtlinear, Harmonische', mode: 'Niedriger MI: bessere Trennung, weniger Zerstörung' }
  return <figure style={{ margin: '18px 0', padding: 16, border: '1px solid var(--border)', borderRadius: 16, background: 'var(--surface-soft)' }}>
    <svg viewBox="0 0 700 240" role="img" aria-label={`${labels.emit}. ${labels.tissue}. ${labels.bubble}. ${labels.mode}.`} style={{ display: 'block', width: '100%', height: 'auto' }}>
      <rect x="20" y="18" width="660" height="42" rx="12" fill="#d9f1f2" stroke="#16869a" strokeWidth="2"/><text x="350" y="45" textAnchor="middle" fontSize="16" fill="var(--text)">{labels.emit}</text>
      <path d="M350 60v25m-8-9 8 9 8-9M350 85H190v16m0-8-8 8 8 8M350 85h160v16m0-8 8 8-8 8" fill="none" stroke="#16869a" strokeWidth="3"/>
      <rect x="20" y="111" width="330" height="75" rx="12" fill="var(--surface)" stroke="#64748b" strokeWidth="2"/><text x="185" y="139" textAnchor="middle" fontSize="15" fill="var(--text)">{labels.tissue}</text><path d="M102 160h166" stroke="#64748b" strokeWidth="3"/>
      <rect x="370" y="111" width="310" height="75" rx="12" fill="#ecfeff" stroke="#16869a" strokeWidth="2"/><text x="525" y="136" textAnchor="middle" fontSize="15" fill="var(--text)">{labels.bubble}</text><path d="M420 163h40l10-14 12 28 13-24 12 10h63" fill="none" stroke="#b76b1d" strokeWidth="3"/>
      <rect x="20" y="200" width="660" height="30" rx="10" fill="var(--surface-soft)" stroke="#b76b1d" strokeWidth="2"/><text x="350" y="220" textAnchor="middle" fontSize="14" fill="var(--text)">{labels.mode}</text>
    </svg>
    <figcaption style={{ marginTop: 8, color: 'var(--text-muted)', lineHeight: 1.5 }}>{lang === 'fa' ? 'شماتیک مفهومی است، نه تصویر بیمار. پاسخ و تنظیمات دقیق به دستگاه و فرآورده وابسته‌اند.' : lang === 'en' ? 'Conceptual schematic, not a patient image. Exact response and settings depend on the scanner and agent.' : 'Konzeptdiagramm, kein Patientenbild. Antwort und Einstellungen hängen von Gerät und Präparat ab.'}</figcaption>
  </figure>
}

export default function UltrasoundContrastPage() {
  const { lang } = useLanguage()
  const fa = lang === 'fa'; const en = lang === 'en'
  const from = encodeURIComponent('/technik/kontrastmittel/ultraschall')
  const quizHref = `/ueben/quiz?fach=technik&n=10&themen=km-ultraschall&from=${from}${lang === 'de' ? '' : `&lang=${lang}`}`
  const flashcardsHref = `/flashcards/kontrastmittel-ultraschall${lang === 'de' ? '' : `?lang=${lang}`}`
  return <LessonReferenceShell
    sources={<>
      <p><a href="https://www.ema.europa.eu/en/medicines/human/EPAR/sonovue" target="_blank" rel="noreferrer">{fa ? 'اطلاعات رسمی SonoVue در EMA' : en ? 'EMA SonoVue product information' : 'EMA-Fachinformation zu SonoVue'}</a></p>
      <p><a href="https://efsumb.org/guidelines-recommendations-english-versions/" target="_blank" rel="noreferrer">EFSUMB: Guidelines and recommendations</a></p>
    </>} lang={lang} lessonId="kontrastmittel-ultraschall" title={title} diagram="ultrasound" goals={goals} check={check} summary={summary} quizHref={quizHref} flashcardsHref={flashcardsHref} presentationQuestions={CONTRAST_QUESTIONS[lang] || CONTRAST_QUESTIONS.de}>
    <section aria-labelledby="ceus-principle">
      <h3 id="ceus-principle">{fa ? 'از میکروحباب تا سیگنال' : en ? 'From microbubble to signal' : 'Vom Mikrobläschen zum Signal'}</h3>
      <TeachingRows rows={[
        [L("Aufbau und Größe", "Structure and size", "ساختار و اندازه")[lang], L(
          "Ein Mikrobläschen besteht aus einem Gaskern und einer stabilisierenden Hülle. Bei SonoVue umgibt eine Phospholipidhülle Schwefelhexafluorid (SF₆); andere Präparate können andere Gase oder Hüllen verwenden. Die PDF nennt 1–10 µm, die EMA für SonoVue im Mittel etwa 2,5 µm.",
          "A microbubble consists of a gas core and a stabilising shell. SonoVue encloses sulphur hexafluoride (SF₆) within a phospholipid shell; other preparations may use different gases or shells. The PDF gives 1–10 micrometres, while EMA reports a SonoVue mean near 2.5 micrometres.",
          "میکروحباب از هستهٔ گازی و پوستهٔ پایدارکننده تشکیل می‌شود. در SonoVue پوستهٔ فسفولیپیدی، هگزافلورید گوگرد (SF₆) را دربر می‌گیرد؛ گاز یا پوستهٔ فرآورده‌های دیگر می‌تواند متفاوت باشد. PDF اندازهٔ ۱–۱۰ میکرومتر و EMA میانگین SonoVue را حدود ۲٫۵ میکرومتر ذکر می‌کند."
        )[lang]],
        [L("Signalentstehung", "Signal generation", "ایجاد سیگنال")[lang], L(
          "Unter dem Schallpuls dehnt sich die Blase aus und zieht sich zusammen. Die nichtlineare Schwingung erzeugt harmonische Signalanteile, die kontrastspezifische Verfahren vom Gewebesignal trennen. Auch Gewebe kann Harmonische erzeugen.",
          "The bubble expands and contracts under the sound pulse. Nonlinear oscillation produces harmonic components that contrast-specific techniques separate from tissue signals. Tissue can also generate harmonics.",
          "حباب در برابر پالس صوتی منبسط و منقبض می‌شود. این نوسان غیرخطی مؤلفه‌های هارمونیک می‌سازد که روش‌های اختصاصی کنتراست از سیگنال بافت جدا می‌کنند. خود بافت هم می‌تواند هارمونیک تولید کند."
        )[lang]],
        [L("Mechanischer Index", "Mechanical index", "شاخص مکانیکی")[lang], L(
          "Ein niedriger mechanischer Index (MI) begrenzt die Bläschenzerstörung und ermöglicht die fortlaufende Beobachtung der Anflutung und Auswaschung.",
          "A low mechanical index (MI) limits bubble destruction and permits continuous observation of wash-in and wash-out.",
          "شاخص مکانیکی پایین (MI) تخریب حباب را محدود و مشاهدهٔ پیوستهٔ ورود و شست‌وشوی ماده را ممکن می‌کند."
        )[lang]]
      ]} />
      <BubbleDiagram lang={lang}/>
      <TeachingRows rows={[
        [L("Verteilung", "Distribution", "توزیع")[lang], L(
          "Nach intravenöser Gabe bleiben intakte Mikrobläschen im Blutpool: Im Gegensatz zu üblichen extrazellulären CT- und MRT-Mitteln verteilen sie sich nicht im Interstitium. Die Signaländerung zeigt daher die Durchblutung in Echtzeit.",
          "After intravenous injection, intact microbubbles remain in the blood pool: unlike usual extracellular CT and MRI agents, they do not distribute into the interstitium. Signal changes therefore depict perfusion in real time.",
          "پس از تزریق وریدی، میکروحباب سالم در خون می‌ماند؛ برخلاف مواد خارج‌سلولیِ معمول CT و MRI، وارد فضای بینابینی نمی‌شود. پس تغییر سیگنال، پرفیوژن را بلادرنگ نشان می‌دهد."
        )[lang]],
        [L("Elimination", "Elimination", "دفع")[lang], L(
          "Das SF₆ von SonoVue wird über die Lunge abgeatmet; die Hüllbestandteile werden anders verarbeitet.",
          "SonoVue’s SF₆ is exhaled through the lungs; shell components are processed separately.",
          "SF₆ در SonoVue از ریه بازدم می‌شود و اجزای پوسته مسیر پردازش جداگانه دارند."
        )[lang]],
        [L("Nierenfunktion", "Renal function", "عملکرد کلیه")[lang], L(
          "SonoVue enthält kein Jod und benötigt für die Gaselimination keine glomeruläre Filtration. Das erklärt seinen Nutzen bei eingeschränkter Nierenfunktion, hebt aber die präparatspezifischen Gegenanzeigen nicht auf.",
          "SonoVue contains no iodine and gas elimination does not require glomerular filtration. This explains its value in impaired renal function while leaving product-specific contraindications relevant.",
          "SonoVue ید ندارد و دفع گاز به فیلتراسیون گلومرولی نیاز ندارد. این ویژگی کاربرد آن در اختلال کلیه را توضیح می‌دهد، اما منع مصرف‌های اختصاصی فرآورده را از بین نمی‌برد."
        )[lang]]
      ]} />
    </section>
    <section aria-labelledby="ceus-indications">
      <h3 id="ceus-indications">{fa ? 'کاربرد با مجوز یکسان نیست' : en ? 'Clinical use is not the same as authorisation' : 'Anwendung ist nicht gleich Zulassung'}</h3>
      <TeachingRows rows={[
        [L("Anwendungsfelder", "Applications", "کاربردها")[lang], L(
          "Die PDF nennt Leberläsionen (HCC, Metastasen, FNH, Hämangiom), Nierenzysten mit Bosniak-Einordnung, Brustläsionen und kardiale Anwendungen.",
          "The PDF lists liver lesions (HCC, metastases, FNH and haemangioma), renal cysts with Bosniak assessment, breast lesions and cardiac applications.",
          "PDF ضایعات کبدی (HCC، متاستاز، FNH و همانژیوم)، کیست کلیه با ارزیابی Bosniak، ضایعات پستان و کاربردهای قلبی را نام می‌برد."
        )[lang]],
        [L("Leber", "Liver", "کبد")[lang], L(
          "Bei der Leber helfen zeitlicher Verlauf und räumliches Muster der arteriellen Anreicherung sowie ein mögliches Wash-out bei der Charakterisierung; ein einzelnes helles Bild genügt nicht.",
          "For liver lesions, the timing and spatial pattern of arterial enhancement and possible wash-out aid characterisation; one bright image is insufficient.",
          "در کبد، زمان و الگوی فضاییِ تقویت شریانی و احتمال wash-out به مشخصه‌یابی کمک می‌کند؛ یک تصویر روشن به‌تنهایی کافی نیست."
        )[lang]],
        [L("EMA-Zulassung", "EMA indications", "موارد تأییدشدهٔ EMA")[lang], L(
          "Diese klinischen Einsatzfelder sind von der Zulassung zu trennen. Die EMA-Fachinformation für SonoVue (März 2026) fordert eine nicht schlüssige Untersuchung ohne Kontrastmittel und nennt bei Erwachsenen Herzkammerdarstellung/LV-Abgrenzung, ausgewählte Doppler-Gefäßuntersuchungen sowie die Vaskularität von Leber- und Brustläsionen.",
          "Distinguish these clinical applications from authorisation. EMA’s SonoVue information (March 2026) requires inconclusive unenhanced imaging and lists adult chamber opacification/LV border delineation, selected vascular Doppler examinations and vascularity of liver and breast lesions.",
          "این کاربردهای بالینی را از مجوز جدا کنید. اطلاعات EMA برای SonoVue (مارس ۲۰۲۶) بررسی بدون مادهٔ حاجبِ غیرقطعی را شرط می‌داند و در بزرگسالان نمایش حفره‌ها/مرز بطن چپ، داپلر عروق منتخب و عروق ضایعات کبد و پستان را ذکر می‌کند."
        )[lang]],
        [L("Außerhalb der IV-Zulassung", "Outside the IV indication", "خارج از مجوز وریدی")[lang], L(
          "Nierenzysten-Charakterisierung und Myokardperfusion sind dort keine zugelassenen IV-Indikationen.",
          "Renal cyst characterisation and myocardial perfusion are not labelled IV indications there.",
          "مشخصه‌یابی کیست کلیه و پرفیوژن میوکارد در آن اندیکاسیون وریدیِ مجاز نیستند."
        )[lang]],
        [L("Kinder", "Children", "کودکان")[lang], L(
          "Die Refluxdiagnostik bei Kindern erfolgt intravesikal, nicht intravenös.",
          "Paediatric reflux assessment uses intravesical administration, not intravenous injection.",
          "بررسی رفلاکس کودکان از مسیر داخل مثانه است، نه تزریق وریدی."
        )[lang]]
      ]} />
    </section>
    <section aria-labelledby="ceus-safety">
      <h3 id="ceus-safety">{fa ? 'ایمنی به فرآورده و مسیر وابسته است' : en ? 'Safety depends on product and route' : 'Sicherheit hängt von Präparat und Applikationsweg ab'}</h3>
      <TeachingRows rows={[
        [L("Überempfindlichkeit", "Hypersensitivity", "حساسیت")[lang], L(
          "Eine bekannte Überempfindlichkeit gegen Wirkstoff oder Hilfsstoffe von SonoVue ist eine Kontraindikation.",
          "Known hypersensitivity to SonoVue’s active substance or excipients is a contraindication.",
          "حساسیت شناخته‌شده به مادهٔ مؤثره یا مواد جانبی SonoVue منع مصرف است."
        )[lang]],
        [L("IV-Kontraindikationen", "IV contraindications", "موارد منع تزریق وریدی")[lang], L(
          "Davon getrennt sind bei intravenöser Anwendung Rechts-links-Shunt, schwere pulmonale Hypertonie, unkontrollierte systemische Hypertonie und ARDS kontraindiziert.",
          "Separately, for intravenous use, right-to-left shunt, severe pulmonary hypertension, uncontrolled systemic hypertension and ARDS are contraindications.",
          "به‌طور جداگانه، برای تزریق وریدی، شانت راست‌به‌چپ، پرفشاری شدید ریوی، پرفشاری سیستمیک کنترل‌نشده و ARDS نیز منع مصرف‌اند."
        )[lang]],
        [L("Dobutamin", "Dobutamine", "دوبوتامین")[lang], L(
          "Die Kombination mit Dobutamin darf nicht erfolgen, wenn Dobutamin selbst kontraindiziert ist.",
          "Do not combine with dobutamine when dobutamine itself is contraindicated.",
          "مصرف هم‌زمان با دوبوتامین در بیمارانی که دوبوتامین برایشان ممنوع است نباید انجام شود."
        )[lang]],
        [L("Abwägung und Überwachung", "Risk and monitoring", "ارزیابی خطر و پایش")[lang], L(
          "Ein kürzliches ACS, instabile ischämische Erkrankung und Herzinsuffizienz NYHA III–IV erfordern sorgfältige Nutzen-Risiko-Abwägung und Überwachung; sie sind nicht pauschal absolute Kontraindikationen. Die Fachinformation verlangt mindestens 30 Minuten engmaschige Überwachung.",
          "Recent ACS, unstable ischaemic disease and NYHA III–IV heart failure require careful risk–benefit assessment and monitoring; they are not simply absolute contraindications. Close supervision for at least 30 minutes is required.",
          "ACS اخیر، بیماری ایسکمیک ناپایدار و نارسایی قلبی NYHA III–IV نیازمند ارزیابی دقیق سود و خطر و پایش هستند؛ این‌ها را با منع مصرف مطلق یکی ندانید. نظارت دست‌کم ۳۰ دقیقه پس از تزریق لازم است."
        )[lang]],
        [L("Schwangerschaft und Stillzeit", "Pregnancy and breastfeeding", "بارداری و شیردهی")[lang], L(
          "In der Schwangerschaft soll SonoVue vorsorglich möglichst vermieden werden; Stillen kann 2–3 Stunden danach wieder aufgenommen werden.",
          "As a precaution, avoid use during pregnancy where possible; breastfeeding may resume 2–3 hours after SonoVue.",
          "در بارداری به‌عنوان اقدام احتیاطی ترجیحاً اجتناب می‌شود؛ شیردهی می‌تواند ۲–۳ ساعت بعد از SonoVue ازسر گرفته شود."
        )[lang]],
        [L("Kinder", "Children", "کودکان")[lang], L(
          "Die intravesikale Anwendung bei Kindern ist ein separater Applikationsweg.",
          "Paediatric intravesical administration is a separate route.",
          "مسیر داخل مثانه در کودکان جداگانه است."
        )[lang]]
      ]} />

      <p><span>Dietrich et al., How to perform Contrast-Enhanced Ultrasound (CEUS), Ultrasound International Open (2017)</span></p>
      <p>{fa ? "منبع: Technik.pdf، صفحات فایل ۱۳۳–۱۳۴ (شمارهٔ چاپی ۱۳۲–۱۳۳). اطلاعات رسمی جاری SonoVue، مطالب مجوز و ایمنی منبع را تکمیل می‌کند." : en ? "PDF source: Technik.pdf, PDF pages 133–134 (printed pages 132–133). Current SonoVue product information supplements its authorisation and safety statements." : "PDF-Quelle: Technik.pdf, PDF-Seiten 133–134 (gedruckte Seiten 132–133). Die aktuelle SonoVue-Fachinformation ergänzt die dortigen Angaben zu Zulassung und Sicherheit."}</p>
    </section>
  </LessonReferenceShell>
}
