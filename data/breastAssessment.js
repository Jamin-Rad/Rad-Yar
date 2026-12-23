// ACR BI-RADS mammography assessment. Bounds are shared by labels and graphics.
// https://www.cancer.org/cancer/types/breast-cancer/screening-tests-and-early-detection/mammograms/understanding-your-mammogram-report.html
const tr = (de, en, fa) => ({ de, en, fa })
export const assessmentColumns = [
  tr('Vorgehen', 'Management', 'اقدام'),
  tr('Kat.', 'Cat.', 'دسته'),
  tr('Beurteilung', 'Assessment', 'ارزیابی'),
  tr('Malignitätsrisiko', 'Malignancy risk', 'احتمال بدخیمی'),
  tr('Befund und Einordnung', 'Findings and interpretation', 'یافته و تفسیر'),
]

const actions = {
  0: [tr('Abklärung', 'Further assessment', 'بررسی تکمیلی'),
    tr('Voraufnahmen vergleichen oder weitere Aufnahmen anfertigen.', 'Compare prior images or obtain additional views.', 'مقایسه با تصاویر قبلی یا تهیهٔ نماهای تکمیلی.')],
  1: [tr('Routine', 'Routine', 'غربالگری معمول'),
    tr('Reguläres Screening fortsetzen.', 'Continue routine screening.', 'ادامهٔ غربالگری طبق برنامه.')],
  3: [tr('Verlaufskontrolle', 'Follow-up', 'پیگیری'),
    tr('Erste Kontrolle meist nach 6 Monaten, danach Stabilität prüfen.', 'Usually at 6 months, then assess stability.', 'اولین کنترل معمولاً پس از ۶ ماه و سپس بررسی پایداری یافته.')],
  4: [tr('Biopsie', 'Biopsy', 'بیوپسی'),
    tr('Histologisch abklären und mit der Bildgebung abgleichen.', 'Obtain tissue and assess imaging–pathology concordance.', 'نمونه‌برداری و تطبیق نتیجهٔ بافت‌شناسی با تصویر.')],
  8: [tr('Therapieplanung', 'Treatment planning', 'برنامه‌ریزی درمان'),
    tr('Ausdehnung beurteilen oder Therapieansprechen kontrollieren.', 'Assess extent or response to treatment.', 'ارزیابی وسعت درگیری یا پاسخ به درمان.')],
}

export const assessments = [
  {
    code: '0', action: actions[0], risk: null,
    assessment: tr('Unvollständig', 'Incomplete', 'ناقص'),
    finding: tr('Eine abschließende Beurteilung ist noch nicht möglich.', 'Prior studies or additional imaging are needed.', 'تصاویر موجود برای ارزیابی نهایی کافی نیستند.'),
  },
  {
    code: '1', action: actions[1], risk: [0, 0],
    assessment: tr('Negativ', 'Negative', 'منفی'),
    finding: tr('Keine auffällige Raumforderung, verdächtige Verkalkung oder Architekturstörung.', 'No suspicious mass, calcifications or architectural distortion.', 'توده، کلسیفیکاسیون مشکوک یا اختلال معماری دیده نمی‌شود.'),
  },
  {
    code: '2', action: actions[1], risk: [0, 0],
    assessment: tr('Benigne', 'Benign', 'خوش‌خیم'),
    finding: tr('Eindeutig gutartiger Befund, etwa eine Ölzyste, ein Lipom oder ein verkalktes Fibroadenom.', 'A clearly benign finding such as a lipoma, oil cyst or calcified fibroadenoma.', 'یافتهٔ قطعاً خوش‌خیم، مانند کیست روغنی، لیپوم یا فیبروآدنوم کلسیفیه.'),
  },
  {
    code: '3', action: actions[3], risk: [0, 2],
    assessment: tr('Wahrscheinlich benigne', 'Probably benign', 'احتمالاً خوش‌خیم'),
    finding: tr('Nach vollständiger Abklärung z. B. ein ovaler, glatt begrenzter Herd ohne suspekte Merkmale.', 'After diagnostic workup, for example an oval circumscribed mass without suspicious features.', 'برای مثال پس از بررسی کامل، تودهٔ بیضی با مرز مشخص و بدون نشانه‌های مشکوک.'),
  },
  {
    code: '4A', action: actions[4], risk: [2, 10],
    assessment: tr('Geringer Verdacht', 'Low suspicion', 'شک کم'),
    finding: tr('Niedriger Verdachtsgrad, aber keine sichere Zuordnung zu einem gutartigen Befund.', 'Low suspicion, but the finding cannot be confidently classified as benign.', 'احتمال بدخیمی کم است اما نمی‌توان با اطمینان یافته را خوش‌خیم دانست.'),
  },
  {
    code: '4B', action: actions[4], risk: [10, 50],
    assessment: tr('Mäßiger Verdacht', 'Moderate suspicion', 'شک متوسط'),
    finding: tr('Intermediärer Verdachtsgrad. Die Bildgebung allein erlaubt keine sichere Einordnung.', 'Imaging alone is inconclusive. The degree of suspicion is intermediate.', 'درجهٔ شک متوسط است و تصویر به‌تنهایی برای تشخیص کافی نیست.'),
  },
  {
    code: '4C', action: actions[4], risk: [50, 95],
    assessment: tr('Hoher Verdacht', 'High suspicion', 'شک زیاد'),
    finding: tr('Malignität ist wahrscheinlich. Die Kriterien für Kategorie 5 sind noch nicht erfüllt.', 'Malignancy is likely but criteria for category 5 are not met.', 'بدخیمی محتمل است اما معیارهای دستهٔ ۵ کامل نیستند.'),
  },
  {
    code: '5', action: actions[4], risk: [95, 100],
    assessment: tr('Hochgradig suspekt', 'Highly suggestive of malignancy', 'بسیار مشکوک'),
    finding: tr('Typische Malignitätszeichen, etwa ein irregulärer, spikulierter Herd mit weiteren suspekten Merkmalen.', 'Typical malignant features, e.g. an irregular spiculated mass with additional suspicious signs.', 'نشانه‌های تیپیک بدخیمی، مانند تودهٔ نامنظم با حاشیهٔ اسپیکوله و سایر ویژگی‌های مشکوک.'),
  },
  {
    code: '6', action: actions[8], risk: null,
    assessment: tr('Malignom gesichert', 'Known malignancy', 'بدخیمی اثبات‌شده'),
    finding: tr('Das Karzinom ist durch eine Biopsie bereits nachgewiesen.', 'A biopsy has already confirmed carcinoma.', 'کارسینوم پیش‌تر با بیوپسی تأیید شده است.'),
  },
]
