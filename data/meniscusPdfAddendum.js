import { teachingNote } from './teachingNote.js'

const L = (de, en, fa) => ({ de, en, fa })

export const MENISCUS_PDF_P53_P56 = {
  sourcePages: [53, 56],
  printedPages: [52, 55],
  heading: L('Zwei ergänzende Bildgebungsfallen', 'Two additional imaging pitfalls', 'دو دام تکمیلی در تصویربرداری'),
  items: [
    {
      id: 'flounce',
      sourcePage: 53,
      title: L('Meniskus-Flounce', 'Meniscal flounce', 'فلونس منیسک'),
      text: L(
        'Eine flounceartige Wellenform am Innenrand des Innenmeniskus kann in einer einzelnen sagittalen Schicht wie ein Riss oder eine Konturunterbrechung wirken.\nVerfolge die Form über benachbarte Schichten: Bei sonst homogener Signalintensität und ohne eigenständige radiale Komponente kann sie eine Normvariante sein; Ein eigenständiger Riss kann koexistieren und muss getrennt beurteilt werden.',
        'A wavy flounce of the medial meniscus inner margin can resemble a tear or contour defect on a single sagittal slice.\nFollow the contour on adjacent slices: with otherwise homogeneous signal and no separate radial component, it may be a normal variant; an independent tear may coexist and must be assessed separately.',
        'چین موج‌دار در لبهٔ داخلی منیسک داخلی ممکن است در یک برش ساژیتال شبیه پارگی یا نقص کانتور باشد.\nکانتور را در برش‌های مجاور دنبال کنید: اگر سیگنال در بقیهٔ منیسک هموژن باشد و جزء شعاعی جداگانه‌ای دیده نشود، ممکن است واریانت طبیعی باشد؛ پارگی مستقلی ممکن است هم‌زمان وجود داشته باشد و باید جداگانه ارزیابی شود.'
      ),
    },
    {
      id: 'extrusion',
      sourcePage: 56,
      title: L('Meniskusextrusion', 'Meniscal extrusion', 'اکستروژن منیسک'),
      ...teachingNote(L(
        [
        ["Definition und Grenzwert", "Extrusion bezeichnet die radiale Verlagerung des Meniskuskörpers über den äußeren Rand des Tibiaplateaus hinaus. >3 mm ist ein konventioneller Orientierungswert für den Innenmeniskus; publizierte Grenzwerte variieren (2,5–4 mm)."],
        ["Messung", "Miss möglichst koronar auf Höhe des mittleren Tibiaplateaus den Abstand zwischen äußerem Meniskusrand und äußerem Tibiaplateaurand."],
        ["Im Befund", "Berichte den tatsächlichen Wert und die Messebene; Extrusion beweist allein weder einen Riss noch einen Wurzelriss."]
      ],
        [
        ["Definition and threshold", "Extrusion is radial displacement of the meniscal body beyond the outer tibial plateau margin. >3 mm is a conventional medial-meniscus reference; published cut-offs vary (2.5–4 mm)."],
        ["Measurement", "Preferably measure on the coronal image at the mid-tibial plateau level, from the outer meniscal edge to the outer tibial plateau margin."],
        ["Reporting", "Report the value and measurement level; extrusion alone proves neither a tear nor a root tear."]
      ],
        [
        ["تعریف و آستانه", "اکستروژن یعنی جابه‌جایی شعاعی تنهٔ منیسک به بیرون از حاشیهٔ خارجی پلاتوی تیبیا. بیش از ۳ میلی‌متر مرجع متداول برای منیسک داخلی است، اما آستانه‌های گزارش‌شده تفاوت دارند (۲٫۵ تا ۴ میلی‌متر)."],
        ["اندازه‌گیری", "ترجیحاً در تصویر کرونال و در سطح میانی پلاتوی تیبیا، فاصلهٔ لبهٔ خارجی منیسک تا حاشیهٔ خارجی پلاتو را اندازه بگیرید."],
        ["در گزارش", "مقدار و سطح اندازه‌گیری را گزارش کنید؛ اکستروژن به‌تنهایی پارگی یا پارگی ریشه را ثابت نمی‌کند."]
      ]
      )),
    },
  ],
}
