import { LessonTabs, Workflow } from './LessonVisuals'
import styles from './page.module.css'

function GuidePoint({ main, cue, detail }) {
  return <>
    <span data-reading-line="">{main}</span>
    {detail && <span data-reading-line=""><strong className={styles.guideCue}>{cue}</strong>{' '}{detail}</span>}
  </>
}

function protocols(t) {
  return [
    {
      key: 'tumour',
      acquisition: t('Sequenzen für Tumorsuche und Staging', 'Sequences for tumour detection and staging', 'سکانس‌های تشخیص تومور و مرحله‌بندی'),
      interpretation: t('Vom Überblick zur Läsionsanalyse', 'From overview to lesion analysis', 'از مرور کلی تصاویر تا بررسی دقیق ضایعه'),
      label: t('Tumorverdacht oder Staging', 'Suspected cancer or staging', 'شک به بدخیمی یا مرحله‌بندی'),
      series: [
        ['T2 FS',
          t('Flüssigkeit, Zysten und Ödem erkennen.', 'Look for fluid, cysts and oedema.', 'مایع، کیست و ادم را در T2 با سرکوب چربی بررسی کنید.'),
          t('Grenze', 'Limitation', 'محدودیت'),
          t('Ein hohes T2-Signal allein beweist keine Zyste.', 'High T2 signal alone does not establish a cyst.', 'سیگنال بالای T2 به‌تنهایی برای تشخیص کیست کافی نیست.')],
        [t('T1 nativ', 'Precontrast T1', 'T1 پیش از تزریق'),
          t('Vor der Kontrastmittelgabe eine T1-gewichtete Serie beider Brüste aufnehmen.', 'Acquire a T1-weighted series of both breasts before contrast administration.', 'پیش از تزریق مادهٔ حاجب، از هر دو پستان یک سری تصویر T1 بگیرید.'),
          t('Referenz für die Subtraktion', 'Subtraction baseline', 'مبنای تصاویر تفریقی'),
          t('Die Nativserie zeigt, welche Areale bereits vor der Injektion hell sind. Für die Subtraktion wird ihr Signal von dem der jeweiligen Kontrastmittelphase abgezogen.', 'The baseline series shows which areas are already bright. Its signal is subtracted from each postcontrast phase.', 'در تصاویر پیش از تزریق، نواحی‌ با سیگنال بالای اولیه مشخص می‌شوند. برای تهیهٔ تصاویر تفریقی، سیگنال این سری از سیگنال هر فاز پس از تزریق کم می‌شود.')],
        [t('T1 nach KM', 'Postcontrast T1', 'T1 پس از تزریق'),
          t('Nach intravenöser Kontrastmittelgabe dieselbe T1-Serie mehrmals mit unveränderter Schichtführung wiederholen.', 'After IV contrast administration, repeat the same T1 series several times with identical slice positioning.', 'پس از تزریق وریدی مادهٔ حاجب، همان سری T1 را چند بار با موقعیت و زاویهٔ یکسان برش‌ها تکرار کنید.'),
          t('Dynamik (DCE)', 'Dynamic imaging (DCE)', 'تصویربرداری دینامیک (DCE)'),
          t('Die aufeinanderfolgenden Phasen zeigen, wie rasch das Signal zunächst ansteigt und ob es danach weiter ansteigt, gleich bleibt oder abfällt.', 'Successive phases show how rapidly the signal initially rises and whether it continues to rise, plateaus or declines.', 'با مقایسهٔ فازهای پیاپی می‌توان سرعت افزایش اولیهٔ سیگنال را سنجید و دید که سیگنال در ادامه بیشتر می‌شود، ثابت می‌ماند یا کاهش می‌یابد.')],
        ['DWI + ADC',
          t('Ergänzend möglichst vor der Kontrastmittelgabe aufnehmen.', 'Add DWI, preferably before contrast, and review the ADC map.', 'ترجیحاً پیش از تزریق، DWI بگیرید و نقشهٔ ADC را بررسی کنید.'),
          t('Aussagekraft', 'Diagnostic value', 'ارزش تشخیصی'),
          t('Eine Diffusionsrestriktion hilft bei der Charakterisierung, ersetzt aber die Kontrastmitteldynamik nicht.', 'Restricted diffusion helps characterise a lesion. DWI does not replace dynamic contrast imaging.', 'محدودیت انتشار به ارزیابی ضایعه کمک می‌کند. DWI جایگزین تصویربرداری دینامیک با تزریق نیست.')],
      ],
      read: [
        [t('T1 nativ', 'Precontrast T1', 'T1 پیش از تزریق'),
          t('Wie viel Drüsengewebe liegt vor?', 'Assess fibroglandular tissue.', 'مقدار بافت فیبروگلاندولار را ارزیابی کنید.'),
          t('Vor dem Vergleich', 'Before comparison', 'پیش از مقایسه'),
          t('Bereits helle Areale, etwa Blutprodukte, für den späteren Vergleich vormerken.', 'Note areas that are already bright, such as blood products, for comparison after contrast.', 'نواحی با سیگنال بالای ذاتی، مانند فرآورده‌های خونی، را برای مقایسه با تصاویر پس از تزریق مشخص کنید.')],
        [t('Frühe Subtraktion und MIP', 'Early subtraction and MIP', 'تصاویر تفریقی فاز زودرس و MIP'),
          t('Beide Seiten vergleichen und die Hintergrundanreicherung (BPE) beurteilen.', 'Compare both breasts and assess background parenchymal enhancement (BPE).', 'دو پستان را مقایسه و میزان جذب زمینه‌ای پارانشیم (BPE) را ارزیابی کنید.'),
          t('Kontrolle', 'Verification', 'تأیید یافته'),
          t('Dann alle Schichten durchsehen. Auffälligkeiten auf den nativen und kontrastverstärkten Quellbildern bestätigen.', 'Review every slice and verify findings on the precontrast and postcontrast source images.', 'همهٔ برش‌ها را مرور و یافته‌ها را در تصاویر اصلی پیش و پس از تزریق تأیید کنید.')],
        [t('T1 nach Kontrastmittel', 'Postcontrast T1', 'T1 پس از تزریق'),
          t('Bei einer Raumforderung Form und Rand prüfen, bei Non-Mass Enhancement die Verteilung.', 'Assess shape and margins for a mass or distribution for non-mass enhancement.', 'برای توده، شکل و حاشیه و برای جذب غیرتوده‌ای (NME)، الگوی توزیع را بررسی کنید.'),
          t('Anreicherung', 'Enhancement', 'جذب مادهٔ حاجب'),
          t('Das interne Muster und den zeitlichen Verlauf der Anreicherung beurteilen.', 'Review the internal enhancement pattern and kinetics.', 'الگوی داخلی جذب و تغییرات آن را در فازهای مختلف بسنجید.')],
        ['T2 FS · DWI · ADC',
          t('Dieselbe Stelle aufsuchen. Passt das T2-Signal zum Befund?', 'Match the same site. Does the T2 signal fit?', 'همان محل را در هر سه تصویر پیدا کنید. آیا سیگنال T2 با یافته همخوانی دارد؟'),
          t('Diffusion', 'Diffusion', 'انتشار'),
          t('Ist der solide Anteil bei hohem b-Wert hell und auf der ADC-Karte signalarm?', 'Is the solid component bright on high-b-value DWI with low ADC?', 'آیا بخش جامد در DWI با b بالا روشن است و در همان محل ADC پایین دارد؟')],
      ],
    },
    {
      key: 'rupture',
      acquisition: t('Silikon und Flüssigkeit unterscheiden', 'Distinguishing silicone from fluid', 'افتراق سیلیکون از مایع'),
      interpretation: t('Von der Implantathülle bis zur Axilla', 'From the implant shell to the axilla', 'از پوستهٔ ایمپلنت تا آگزیلا'),
      label: t('Silikonimplantat · Rupturfrage', 'Silicone implant · suspected rupture', 'شک به پارگی ایمپلنت سیلیکونی'),
      series: [
        ['T2', t('Implantatform, Hülle und umgebende Flüssigkeit in mindestens zwei Ebenen beurteilen.',
          'Assess implant shape, shell and surrounding fluid in at least two planes.',
          'شکل ایمپلنت، پوسته و مایع اطراف آن را دست‌کم در دو صفحه بررسی کنید.')],
        ['Silicone only',
          t('Fett und Wasser werden unterdrückt.', 'Fat and water are suppressed.', 'سیگنال چربی و آب سرکوب می‌شود.'),
          t('Silikonnachweis', 'Silicone detection', 'تشخیص سیلیکون'),
          t('Silikon bleibt hell und lässt sich auch außerhalb der fibrösen Kapsel erkennen.', 'Silicone remains bright, making it easier to detect outside the fibrous capsule.', 'سیلیکون روشن می‌ماند و در خارج از کپسول فیبروزی نیز قابل تشخیص است.')],
        [t('Silikonunterdrückung', 'Silicone suppression', 'سرکوب سیگنال سیلیکون'),
          t('Zum Gegenvergleich sollte das Silikonsignal abfallen.', 'Confirm that the silicone signal drops.', 'در تصویر متناظر، سیگنال سیلیکون باید افت کند.'),
          t('Abgrenzung', 'Distinction', 'افتراق'),
          t('Flüssigkeit bleibt auf T2-gewichteten Bildern hell.', 'Fluid stays bright on T2-weighted images.', 'مایع در تصویر T2 همچنان روشن می‌ماند.')],
      ],
      read: [
        [t('T2 · Hülle verfolgen', 'T2 · trace the shell', 'T2 · بررسی پوسته'),
          t('Radialfalten in der zweiten Ebene nachverfolgen.', 'Trace radial folds in a second plane.', 'چین‌های شعاعی را در صفحهٔ دوم دنبال کنید.'),
          t('Fallstrick', 'Pitfall', 'دام تشخیصی'),
          t('Eine einzelne Falte ist kein Rupturzeichen.', 'A fold alone does not indicate rupture.', 'یک چین به‌تنهایی نشانهٔ پارگی نیست.')],
        [t('Innerhalb der Kapsel', 'Inside the capsule', 'داخل کپسول'),
          t('Mehrere wellige, dunkle Linien im Silikongel können der kollabierten Hülle entsprechen (Linguine-Zeichen).', 'Multiple wavy dark lines in silicone gel may represent a collapsed shell (linguine sign).', 'خطوط تیره و موج‌دار متعدد در ژل سیلیکون می‌توانند نمای پوستهٔ فروریخته باشند.'),
          t('Einordnung', 'Interpretation', 'تفسیر'),
          t('Das spricht für eine intrakapsuläre Ruptur.', 'This suggests intracapsular rupture.', 'این یافته (علامت لینگوئینی) به نفع پارگی داخل‌کپسولی است.')],
        [t('Außerhalb der Kapsel', 'Outside the capsule', 'خارج از کپسول'),
          t('Auf den silikonsensitiven Bildern nach freiem Silikon im Brustgewebe suchen.', 'Look for free silicone in breast tissue on silicone-only images.', 'در تصاویر اختصاصی سیلیکون به دنبال سیلیکون آزاد در بافت پستان بگردید.'),
          t('Abgleich', 'Cross-check', 'تطبیق'),
          t('Mit der silikonunterdrückten Serie abgleichen und die erfasste Axilla mitbeurteilen.', 'Cross-check with silicone suppression and review the included axilla.', 'یافته را با تصاویر سرکوب سیلیکون تطبیق دهید و بخش قابل مشاهدهٔ آگزیلا را هم بررسی کنید.')],
      ],
    },
  ]
}

export default function SequenceGuide({ t }) {
  return <>
    <h3>{t('Welche Sequenzen brauche ich?', 'Which sequences do I need?', 'به چه سکانس‌هایی نیاز داریم؟')}</h3>
    <LessonTabs label={t('Fragestellung','Clinical question','پرسش بالینی')} choices={protocols(t)}>{({ key, acquisition, series }) => <>
      <h4 className={styles.protocolHeading}><strong><span>{t('Aufnahme', 'Acquisition', 'تصویربرداری')}</span>{acquisition}</strong></h4>
      {key === 'tumour' ? <p data-reading-point="">
          <span data-reading-line="">{t('Das Standardprotokoll zur Tumorsuche kombiniert T2 mit dynamischen T1-Aufnahmen vor und nach Kontrastmittelgabe.',
            'The standard breast cancer protocol combines T2 with dynamic T1 imaging before and after contrast.',
            'پروتکل استاندارد بررسی تومور شامل T2 و تصاویر دینامیک T1 پیش و پس از تزریق مادهٔ حاجب است.')}</span>
          <span data-reading-line="">{' '}<strong>{t('DWI und ADC', 'DWI and ADC', 'DWI و نقشهٔ ADC')}</strong>{' '}{t('ergänzen die Beurteilung.', 'provide additional information.', 'به ارزیابی دقیق‌تر ضایعه کمک می‌کنند.')}</span>
        </p> : <p data-reading-point="">
          <span data-reading-line="">{t('Geht es nur um die Integrität eines Silikonimplantats, reichen native Aufnahmen mit speziellen Silikonsequenzen.',
            'For silicone implant integrity alone, use noncontrast imaging with dedicated silicone sequences.',
            'اگر سؤال فقط سلامت ایمپلنت سیلیکونی است، تصویربرداری بدون تزریق همراه با سکانس‌های اختصاصی سیلیکون کافی است.')}</span>
          <span data-reading-line="">{' '}<strong>{t('Bei zusätzlichem Tumorverdacht', 'If cancer is also suspected,', 'در صورت شک هم‌زمان به بدخیمی،')}</strong>{' '}{t('beide Protokolle kombinieren.', 'combine both protocols.', 'هر دو پروتکل را انجام دهید.')}</span>
        </p>}
      <dl className={styles.findingRows} data-protocol="">{series.map(([name, main, cue, detail]) =>
        <div key={name}><dt><bdi>{name}</bdi></dt><dd><GuidePoint main={main} cue={cue} detail={detail} /></dd></div>)}</dl>
    </>}</LessonTabs>
  </>
}

export function SystematicReading({ t, steps, lang }) {
  return <LessonTabs keepMounted label={t('Befundung nach Fragestellung', 'Interpretation by indication', 'تفسیر بر اساس پرسش بالینی')}
    choices={protocols(t)}>{({ key, interpretation, read }) => <>
      <h4 className={styles.readHeading}><strong><span>{t('Befundung', 'Interpretation', 'تفسیر تصاویر')}</span>{interpretation}</strong></h4>
      <ol className={styles.readOrder}>{read.map(([name, main, cue, detail]) =>
        <li key={name}><strong>{name}</strong><p><GuidePoint main={main} cue={cue} detail={detail} /></p></li>)}</ol>
      {key === 'tumour' && <Workflow t={t} steps={steps} lang={lang}/>}
    </>}</LessonTabs>
}
