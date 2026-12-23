import { LessonTabs } from './LessonVisuals'
import styles from './page.module.css'

export default function SequenceGuide({ t }) {
  const protocols = [
    {
      key: 'tumour',
      label: t('Tumorverdacht oder Staging', 'Suspected cancer or staging', 'شک به بدخیمی یا مرحله‌بندی'),
      series: [
        ['T2 FS', t('Flüssigkeit, Zysten und Ödem erkennen. Ein hohes T2-Signal allein beweist keine Zyste.',
          'Look for fluid, cysts and oedema. High T2 signal alone does not establish a cyst.',
          'مایع، کیست و ادم را در T2 با سرکوب چربی بررسی کنید. سیگنال بالای T2 به‌تنهایی برای تشخیص کیست کافی نیست.')],
        ['T1 · DCE', t('Beide Brüste mit identischer Schichtführung vor und mehrfach nach Kontrastmittelgabe abbilden. Die frühe Phase zeigt die Morphologie, der Vergleich mit späteren Phasen die Anreicherungskinetik.',
          'Image both breasts with matching geometry before contrast and at multiple time points afterwards. Assess morphology on early images and compare with delayed phases for enhancement kinetics.',
          'از هر دو پستان یک سری T1 پیش از تزریق و چند فاز پس از تزریق با برش‌های منطبق بگیرید. مورفولوژی ضایعه را در فاز زودرس و روند جذب مادهٔ حاجب را با مقایسهٔ فازهای زودرس و تأخیری ارزیابی کنید.')],
        ['DWI + ADC', t('Ergänzend möglichst vor der Kontrastmittelgabe aufnehmen. Eine Diffusionsrestriktion hilft bei der Charakterisierung, ersetzt aber die Kontrastmitteldynamik nicht.',
          'Add DWI, preferably before contrast, and review the ADC map. Restricted diffusion helps characterise a lesion. DWI does not replace dynamic contrast imaging.',
          'ترجیحاً پیش از تزریق، DWI بگیرید و نقشهٔ ADC را بررسی کنید. محدودیت انتشار به ارزیابی ضایعه کمک می‌کند. DWI جایگزین تصویربرداری دینامیک با تزریق نیست.')],
      ],
      read: [
        [t('T1 nativ', 'Precontrast T1', 'T1 پیش از تزریق'), t('Wie viel Drüsengewebe liegt vor? Bereits helle Areale, etwa Blutprodukte, für den späteren Vergleich vormerken.',
          'Assess fibroglandular tissue. Note areas that are already bright, such as blood products, for comparison after contrast.',
          'مقدار بافت فیبروگلاندولار را ارزیابی کنید. نواحی با سیگنال بالای ذاتی، مانند فرآورده‌های خونی، را برای مقایسه با تصاویر پس از تزریق مشخص کنید.')],
        [t('Frühe Subtraktion und MIP', 'Early subtraction and MIP', 'تصاویر تفریقی فاز زودرس و MIP'), t('Beide Seiten vergleichen und die Hintergrundanreicherung (BPE) beurteilen. Dann alle Schichten durchsehen. Auffälligkeiten auf den nativen und kontrastverstärkten Quellbildern bestätigen.',
          'Compare both breasts and assess background parenchymal enhancement (BPE). Review every slice and verify findings on the precontrast and postcontrast source images.',
          'دو پستان را مقایسه و میزان جذب زمینه‌ای پارانشیم (BPE) را ارزیابی کنید. همهٔ برش‌ها را مرور و یافته‌ها را در تصاویر اصلی پیش و پس از تزریق تأیید کنید.')],
        [t('T1 nach Kontrastmittel', 'Postcontrast T1', 'T1 پس از تزریق'), t('Bei einer Raumforderung Form und Rand prüfen, bei Non-Mass Enhancement die Verteilung. Das interne Muster und den zeitlichen Verlauf der Anreicherung beurteilen.',
          'Assess shape and margins for a mass or distribution for non-mass enhancement. Review the internal enhancement pattern and kinetics.',
          'برای توده، شکل و حاشیه و برای جذب غیرتوده‌ای (NME)، الگوی توزیع را بررسی کنید. الگوی داخلی جذب و تغییرات آن را در فازهای مختلف بسنجید.')],
        ['T2 FS · DWI · ADC', t('Dieselbe Stelle aufsuchen. Passt das T2-Signal zum Befund? Ist der solide Anteil bei hohem b-Wert hell und auf der ADC-Karte signalarm?',
          'Match the same site. Does the T2 signal fit? Is the solid component bright on high-b-value DWI with low ADC?',
          'همان محل را در هر سه تصویر پیدا کنید. آیا سیگنال T2 با یافته همخوانی دارد؟ آیا بخش جامد در DWI با b بالا روشن است و در همان محل ADC پایین دارد؟')],
      ],
      report: t('Seite, Lage, Größe und Morphologie angeben. Bei bekanntem Karzinom zusätzlich Gesamtausdehnung, weitere Herde beidseits, Bezug zu Haut, Mamille und Thoraxwand sowie auffällige Lymphknoten dokumentieren. Mit BI-RADS und Empfehlung abschließen.',
        'Report side, location, size and morphology. For known cancer, include total extent, additional lesions in either breast, relation to the skin, nipple and chest wall, and abnormal nodes. Conclude with BI-RADS and a recommendation.',
        'سمت، محل، اندازه و مورفولوژی را ثبت کنید. در کارسینوم شناخته‌شده، وسعت کلی درگیری، کانون‌های دیگر در هر دو پستان، ارتباط با پوست، نوک پستان و دیوارهٔ قفسهٔ سینه و لنف‌نودهای مشکوک را هم ذکر کنید. در پایان ردهٔ BI-RADS و اقدام پیشنهادی را بنویسید.'),
    },
    {
      key: 'rupture',
      label: t('Silikonimplantat · Rupturfrage', 'Silicone implant · suspected rupture', 'شک به پارگی ایمپلنت سیلیکونی'),
      series: [
        ['T2', t('Implantatform, Hülle und umgebende Flüssigkeit in mindestens zwei Ebenen beurteilen.',
          'Assess implant shape, shell and surrounding fluid in at least two planes.',
          'شکل ایمپلنت، پوسته و مایع اطراف آن را دست‌کم در دو صفحه بررسی کنید.')],
        ['Silicone only', t('Fett und Wasser werden unterdrückt. Silikon bleibt hell und lässt sich auch außerhalb der fibrösen Kapsel erkennen.',
          'Fat and water are suppressed. Silicone remains bright, making it easier to detect outside the fibrous capsule.',
          'با سرکوب سیگنال چربی و آب، سیلیکون روشن می‌ماند و می‌توان آن را در خارج از کپسول فیبروزی نیز تشخیص داد.')],
        [t('Silikonunterdrückung', 'Silicone suppression', 'سرکوب سیگنال سیلیکون'), t('Zum Gegenvergleich sollte das Silikonsignal abfallen. Flüssigkeit bleibt auf T2-gewichteten Bildern hell.',
          'Confirm that the silicone signal drops. Fluid stays bright on T2-weighted images.',
          'در تصویر متناظر، سیگنال سیلیکون باید افت کند. مایع در تصویر T2 همچنان روشن می‌ماند.')],
      ],
      read: [
        [t('T2 · Hülle verfolgen', 'T2 · trace the shell', 'T2 · بررسی پوسته'), t('Radialfalten in der zweiten Ebene nachverfolgen. Eine einzelne Falte ist kein Rupturzeichen.',
          'Trace radial folds in a second plane. A fold alone does not indicate rupture.',
          'چین‌های شعاعی را در صفحهٔ دوم دنبال کنید. یک چین به‌تنهایی نشانهٔ پارگی نیست.')],
        [t('Innerhalb der Kapsel', 'Inside the capsule', 'داخل کپسول'), t('Mehrere wellige, dunkle Linien im Silikongel können der kollabierten Hülle entsprechen (Linguine-Zeichen). Das spricht für eine intrakapsuläre Ruptur.',
          'Multiple wavy dark lines in silicone gel may represent a collapsed shell (linguine sign), suggesting intracapsular rupture.',
          'خطوط تیره و موج‌دار متعدد در ژل سیلیکون می‌توانند نمای پوستهٔ فروریخته باشند. این یافته (علامت لینگوئینی) به نفع پارگی داخل‌کپسولی است.')],
        [t('Außerhalb der Kapsel', 'Outside the capsule', 'خارج از کپسول'), t('Auf den silikonsensitiven Bildern nach freiem Silikon im Brustgewebe suchen. Mit der silikonunterdrückten Serie abgleichen und die erfasste Axilla mitbeurteilen.',
          'Look for free silicone in breast tissue on silicone-only images. Cross-check with silicone suppression and review the included axilla.',
          'در تصاویر اختصاصی سیلیکون به دنبال سیلیکون آزاد در بافت پستان بگردید. یافته را با تصاویر سرکوب سیلیکون تطبیق دهید و بخش قابل مشاهدهٔ آگزیلا را هم بررسی کنید.')],
      ],
      report: t('Für jede Seite Implantatlage und Integrität beschreiben. Bei Ruptur zwischen intra- und extrakapsulär unterscheiden. Lage von freiem Silikon und auffällige Flüssigkeitsansammlungen angeben.',
        'Describe implant position and integrity on each side. Distinguish intracapsular from extracapsular rupture. Document the location of free silicone and any abnormal fluid collection.',
        'برای هر سمت، موقعیت و سلامت ایمپلنت را گزارش کنید. در صورت پارگی، داخل‌کپسولی یا خارج‌کپسولی بودن آن را مشخص کنید. محل سیلیکون آزاد و هرگونه تجمع غیرطبیعی مایع را ذکر کنید.'),
    },
  ]
  return <>
    <h3>{t('Welche Sequenzen brauche ich?', 'Which sequences do I need?', 'به چه سکانس‌هایی نیاز داریم؟')}</h3>
    <p data-reading-point="">
      <span data-reading-line="">{t('Das Standardprotokoll zur Tumorsuche kombiniert T2 mit dynamischen T1-Aufnahmen vor und nach Kontrastmittelgabe.',
        'The standard breast cancer protocol combines T2 with dynamic T1 imaging before and after contrast.',
        'پروتکل استاندارد بررسی تومور شامل T2 و تصاویر دینامیک T1 پیش و پس از تزریق مادهٔ حاجب است.')}</span>
      <span data-reading-line="">{' '}<strong>{t('DWI und ADC', 'DWI and ADC', 'DWI و نقشهٔ ADC')}</strong>{' '}{t('ergänzen die Beurteilung.', 'provide additional information.', 'به ارزیابی دقیق‌تر ضایعه کمک می‌کنند.')}</span>
    </p>
    <p data-reading-point="">
      <span data-reading-line="">{t('Geht es nur um die Integrität eines Silikonimplantats, reichen native Aufnahmen mit speziellen Silikonsequenzen.',
        'For silicone implant integrity alone, use noncontrast imaging with dedicated silicone sequences.',
        'اگر سؤال فقط سلامت ایمپلنت سیلیکونی است، تصویربرداری بدون تزریق همراه با سکانس‌های اختصاصی سیلیکون کافی است.')}</span>
      <span data-reading-line="">{' '}<strong>{t('Bei zusätzlichem Tumorverdacht', 'If cancer is also suspected,', 'در صورت شک هم‌زمان به بدخیمی،')}</strong>{' '}{t('beide Protokolle kombinieren.', 'combine both protocols.', 'هر دو پروتکل را انجام دهید.')}</span>
    </p>
    <LessonTabs label={t('Fragestellung','Clinical question','پرسش بالینی')} choices={protocols}>{({ series, read, report }) => <>
      <h4 className={styles.protocolHeading}>{t('Protokoll', 'Protocol', 'پروتکل تصویربرداری')}</h4>
      <dl className={styles.findingRows}>{series.map(([name, text]) =>
        <div key={name}><dt><bdi>{name}</bdi></dt><dd>{text}</dd></div>)}</dl>
      <h4 className={styles.readHeading}>{t('Vorschlag für die Befundung', 'Suggested reading order', 'ترتیب پیشنهادی بررسی تصاویر')}</h4>
      <ol className={styles.readOrder}>{read.map(([name, text]) =>
        <li key={name}><strong>{name}</strong><p>{text}</p></li>)}</ol>
      <aside className={styles.note}><strong>{t('Für den Bericht', 'In the report', 'در گزارش')}</strong><p>{report}</p></aside>
    </>}</LessonTabs>
  </>
}
