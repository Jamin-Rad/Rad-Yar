const L = (de, en, fa) => ({ de, en, fa })

export const CT = {
  title: L('CT und Edinburgh-Kriterien', 'CT and Edinburgh criteria', 'سی‌تی و معیارهای ادینبورگ'),
  intro: L('Bei spontaner lobärer intrazerebraler Blutung (ICH) lässt sich schon im Nativ-CT abschätzen, wie wahrscheinlich eine zugrunde liegende CAA ist. Das ist besonders hilfreich, wenn noch keine MRT vorliegt.', 'In spontaneous lobar intracerebral haemorrhage (ICH), non-contrast CT can help estimate the likelihood of underlying CAA, particularly before MRI is available.', 'در خونریزی خودبه‌خودی داخل مغزی لوبار (ICH)، با CT بدون کنتراست می‌توان احتمال CAA زمینه‌ای را تخمین زد. این ارزیابی به‌ویژه پیش از دسترسی به MRI مفید است.'),
  assessment: L('Nativ-CT systematisch lesen', 'Reading the non-contrast CT', 'بررسی گام‌به‌گام CT بدون کنتراست'),
  survey: L('Zuerst Blutungszentrum, Ausdehnung, Ventrikeleinbruch, Hydrozephalus und Masseneffekt beurteilen. Bei lobärem Zentrum die Hämatomkontur und die angrenzenden Sulci in dünnen Schichten prüfen.', 'First assess the epicentre, extent, intraventricular extension, hydrocephalus and mass effect. For a lobar epicentre, inspect the haematoma margins and adjacent sulci on thin slices.', 'ابتدا مرکز و وسعت خونریزی، ورود خون به بطن‌ها، هیدروسفالی و اثر فشاری را ارزیابی کنید. اگر مرکز خونریزی لوبار است، حاشیهٔ هماتوم و شیارهای مجاور را روی برش‌های نازک بررسی کنید.'),
  images: [
    { figure: 9, width: 765, height: 812,
      title: L('Fingerförmige Ausläufer (FLP)', 'Finger-like projections (FLP)', 'زوائد انگشت‌مانند (FLP)'),
      caption: L('Weiße Doppelpfeile zeigen Ausläufer, die länger als an der Basis breit sind. Die breite Vorwölbung unten (schwarz) ist eine Lobulierung und zählt nicht als FLP.', 'White double arrows show projections longer than their width at the base. The broad bulge below (black) is a lobulation and does not qualify as an FLP.', 'پیکان‌های دوطرفهٔ سفید زوائدی را نشان می‌دهند که طولشان از عرض قاعده بیشتر است. برجستگی پهن پایین تصویر با پیکان سیاه لوبولاسیون است و FLP محسوب نمی‌شود.') },
    { figure: 10, width: 748, height: 350,
      title: L('Ebenen vergleichen', 'Compare planes', 'مقایسهٔ نماها'),
      caption: L('Axial (A) wirkt der Rand nur gelappt. Sagittal (B) sind zwei fingerförmige Ausläufer erkennbar. Auch mehrere FLP ergeben zusammen nur ein Merkmal.', 'Axially (A) the margin appears lobulated. Sagittal reconstruction (B) reveals two finger-like projections. Multiple FLPs still count as one feature.', 'در نمای محوری (A) حاشیه فقط لوبوله به نظر می‌رسد. بازسازی ساژیتال (B) دو زائدهٔ انگشت‌مانند را آشکار می‌کند. وجود چند FLP هم فقط یک معیار محسوب می‌شود.') },
    { figure: 11, width: 774, height: 403,
      title: L('Subarachnoidale Ausdehnung', 'Subarachnoid extension', 'گسترش به فضای زیرعنکبوتیه'),
      caption: L('Die Pfeile zeigen hyperdenses Blut in Sulci direkt neben dem Hämatom. Bloßer Kontakt zur Hirnoberfläche genügt nicht. Eine isolierte cSAH ohne lobäre ICH liegt außerhalb des Anwendungsbereichs.', 'Arrows show hyperdense blood in sulci next to the haematoma. Cortical contact alone is insufficient. Isolated cSAH without lobar ICH is outside the scope of these criteria.', 'پیکان‌ها خون پرچگال در شیارهای کنار هماتوم را نشان می‌دهند. تماس هماتوم با سطح قشر به‌تنهایی کافی نیست. این معیارها برای cSAH منفرد بدون ICH لوبار کاربرد ندارند.') },
  ],
  scale: L('Vereinfachte Edinburgh-Kriterien', 'Simplified Edinburgh criteria', 'معیارهای ساده‌شدهٔ ادینبورگ'),
  method: L('Das ursprüngliche Modell berücksichtigt zusätzlich den APOE-ε4-Status. Für die vereinfachte CT-Version werden nur die beiden Bildmerkmale gewertet.', 'The original model also includes APOE ε4 status. The simplified CT version uses only the two imaging features.', 'مدل اصلی وضعیت APOE ε4 را هم در نظر می‌گیرد. در نسخهٔ ساده‌شده فقط دو نشانهٔ تصویری ارزیابی می‌شوند.'),
  levels: [
    { title: L('Geringe Wahrscheinlichkeit', 'Low probability', 'احتمال کم'), paragraphs: [L('Keines der beiden Zeichen. CAA bleibt möglich.', 'Neither sign is present. CAA remains possible.', 'هیچ‌یک از دو نشانه دیده نمی‌شود. CAA همچنان ممکن است.')] },
    { title: L('Mittlere Wahrscheinlichkeit', 'Intermediate probability', 'احتمال متوسط'), paragraphs: [L('Nur FLP oder nur subarachnoidale Ausdehnung.', 'FLP or subarachnoid extension alone.', 'فقط FLP یا فقط گسترش زیرعنکبوتیه دیده می‌شود.')] },
    { title: L('Hohe Wahrscheinlichkeit', 'High probability', 'احتمال زیاد'), paragraphs: [L('FLP und subarachnoidale Ausdehnung liegen gemeinsam vor.', 'Both FLP and subarachnoid extension are present.', 'هر دو نشانهٔ FLP و گسترش زیرعنکبوتیه وجود دارند.')] },
  ],
  caveat: L('Eine hohe CT-Wahrscheinlichkeit entspricht nicht automatisch „probable CAA“ nach Boston v2.0. Andere Blutungsursachen wie eine Gefäßmalformation abklären. Für die MRT-Einstufung Klinik und Blutungsverteilung einschließlich tiefer Läsionen in SWI/T2* prüfen.', 'High CT probability does not automatically meet Boston v2.0 probable CAA criteria. Investigate alternative causes such as vascular malformations. For MRI classification, assess presentation and haemorrhage distribution including deep lesions on SWI/T2*.', 'احتمال زیاد در CT به‌خودی‌خود به معنی Probable CAA در Boston v2.0 نیست. علل دیگر مانند ناهنجاری عروقی را بررسی کنید. برای طبقه‌بندی با MRI، تظاهر بالینی و توزیع خونریزی‌ها از جمله ضایعات عمقی در SWI/T2* اهمیت دارند.'),
}
