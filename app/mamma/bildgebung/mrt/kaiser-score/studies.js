// The file names are the original Radiopaedia image IDs. Sequence captions
// describe the selected frames. The hypothetical score inputs live in cases.js.
export const studies = {
  fibro: { id: 13817, study: 13695, author: 'Roberto Schubert' },
  papilloma: { id: 66992, study: 76312, author: 'Bahman Rasuli' },
  recurrence: { id: 14194, study: 14051, author: 'Roberto Schubert' },
  invasive: { id: 246540, study: 185349, author: 'Palwasha Gul' },
  root: { id: 49202, study: 54290, author: 'Shailaja Muniraj' },
  irregular: { id: 251669, study: 187889, author: 'Benjamin Zia' },
}

export const studyUrl = ({ id, study }) => `https://radiopaedia.org/cases/${id}/studies/${study}`
export const imageUrl = id => `/mamma/mrt/kaiser-score/radiopaedia/${id}.jpg`

export function studyImages(t) {
  function frame(key, id, label, caption, target) {
    return { key: String(id), source: studies[key], src: imageUrl(id), label, caption, target }
  }
  // Coordinates use the original image, in percent from the left and top,
  // independent of reading direction. They denote a lesion, never a measured ROI.
  return {
    irregular: {
      key: 'irregular', source: studies.irregular, src: '/mamma/mrt/basics/251669/post/14.webp',
      label: t('Irregulär', 'Irregular', 'نامنظم'), target: [70, 38],
      caption: t('Unregelmäßige Begrenzung der Läsion links medial. Beurteile die Kontur getrennt von der Gesamtform.',
        'The medial left breast lesion has an irregular outline. Assess the margin separately from the overall shape.',
        'ضایعه در بخش داخلی پستان چپ حاشیهٔ نامنظم دارد. حاشیه را جدا از شکل کلی بررسی کنید.'),
    },
    fibro: [
      frame('fibro', 930339, t('T1 früh', 'Early T1', 'T1 زودرس'),
        t('Links liegt ein kleiner, scharf begrenzter Herd mit feiner Septierung.',
          'A small, sharply defined mass in the left breast contains a fine septum.',
          'تودهٔ کوچک پستان چپ حاشیهٔ مشخص و تیغهٔ داخلی ظریفی دارد.'), [48, 54]),
      frame('fibro', 930342, t('T1 später', 'Later T1', 'T1 دیرتر'),
        t('In der späteren Aufnahme füllt sich der Herd weiter mit Kontrastmittel.',
          'The mass fills in further on the later postcontrast image.',
          'در تصویر بعدی بخش بیشتری از توده مادهٔ حاجب جذب کرده است.'), [48, 54]),
    ],
    papilloma: [
      frame('papilloma', 47811362, t('T1 nach KM', 'Postcontrast T1', 'T1 با تزریق'),
        t('Direkt hinter der linken Mamille liegt die Messregion 21 im anreichernden Knoten.',
          'Region of interest 21 lies in the enhancing nodule just behind the left nipple.',
          'ناحیهٔ اندازه‌گیری ۲۱ در ندول جذب‌کنندهٔ مادهٔ حاجب درست پشت نوک پستان چپ قرار دارد.')),
      frame('papilloma', 47811363, t('Kurve 21', 'Curve 21', 'منحنی ۲۱'),
        t('Nach dem Maximum in Phase 3 fällt das Signal deutlich ab. Das ist ein Washout.',
          'After a peak in phase 3, the signal falls markedly. This is washout.',
          'پس از اوج در فاز سوم، سیگنال به‌وضوح افت می‌کند. این الگوی شست‌وشو است.')),
    ],
    recurrence: [
      frame('recurrence', 1179340, t('Subtraktion', 'Subtraction', 'تفریق'),
        t('Nahe der Thoraxwand ziehen feine Fortsätze strahlenförmig vom anreichernden Gewebe weg.',
          'Fine strands radiate from the enhancing tissue near the chest wall.',
          'نزدیک دیوارهٔ قفسهٔ سینه، زوائد باریک به‌صورت شعاعی از بافت دارای جذب خارج می‌شوند.'), [61, 71]),
      frame('recurrence', 1179333, t('T1 nach KM', 'Postcontrast T1', 'T1 با تزریق'),
        t('Vergleiche das Operationsgebiet mit der Subtraktion. Dort ist die Anreicherung deutlicher.',
          'Compare the surgical bed with the subtraction image, where enhancement is clearer.',
          'بستر جراحی را با تصویر تفریقی مقایسه کنید. جذب در تصویر تفریقی واضح‌تر است.'), [61, 71]),
      frame('recurrence', 1179319, 'T2',
        t('Die Einziehung im Operationsgebiet ist auch auf T2 zu erkennen. Die Narbe erschwert die Beurteilung.',
          'Retraction in the surgical bed is also visible on T2. Scarring complicates interpretation.',
          'فرورفتگی بستر جراحی در T2 نیز دیده می‌شود. اسکار ارزیابی را دشوار می‌کند.'), [61, 67]),
    ],
    invasive: [
      frame('invasive', 76530410, t('T1 nach KM', 'Postcontrast T1', 'T1 با تزریق'),
        t('Links außen reichert vor allem die Peripherie an. Das Zentrum bleibt teilweise ausgespart.',
          'In the outer left breast, enhancement is most marked at the periphery, sparing parts of the centre.',
          'در قسمت خارجی پستان چپ، جذب بیشتر در حاشیه است و بخش‌هایی از مرکز جذب ندارند.'), [76, 33]),
      frame('invasive', 76530526, 'T2',
        t('Das helle Zentrum entspricht Nekrose. Das im Fall beschriebene geringe Ödem liegt außerhalb des Tumorrands.',
          'The bright centre represents necrosis. The subtle oedema reported in this case lies outside the tumour margin.',
          'مرکز روشن مربوط به نکروز است. ادم خفیف گزارش‌شده در این کیس خارج از حاشیهٔ تومور قرار دارد.'), [79, 37]),
      frame('invasive', 76530610, 'DWI',
        t('Der Tumor ist auf der DWI signalreich. Vergleiche die Peripherie mit der ADC-Karte.',
          'The tumour is bright on DWI. Compare its rim with the ADC map.',
          'تومور در DWI سیگنال بالا دارد. حاشیه را با نقشهٔ ADC مقایسه کنید.'), [79, 62]),
      frame('invasive', 76530577, 'ADC',
        t('Der niedrige ADC am Rand passt zur peripheren Diffusionsrestriktion. Das nekrotische Zentrum ist heller.',
          'Low ADC at the rim supports peripheral diffusion restriction. The necrotic centre is brighter.',
          'کاهش ADC در حاشیه با محدودیت انتشار محیطی سازگار است. مرکز نکروتیک روشن‌تر است.'), [79, 62]),
    ],
    root: [
      frame('root', 26303274, t('T1 nach KM', 'Postcontrast T1', 'T1 با تزریق'),
        t('Rechts ziehen Spikulae von den benachbarten Herden in das umgebende Gewebe. Verfolge die Ausläufer bis zu ihrem Ursprung.',
          'Spicules extend from the adjacent right breast masses into the surrounding tissue. Trace the strands back to their origin.',
          'زوائد شعاعی از دو تودهٔ مجاور در پستان راست به بافت اطراف کشیده شده‌اند. مسیر زوائد را تا مبدأ دنبال کنید.'), [16, 55]),
      frame('root', 26303501, 'MIP',
        t('Auch Gefäße erscheinen in der Projektion hell. Zur Randbeurteilung zurück zu den Einzelschichten wechseln.',
          'Vessels also appear bright on the projection. Return to the source slices to assess the margin.',
          'عروق در تصویر پروجکشن هم روشن هستند. برای ارزیابی حاشیه به برش اصلی برگردید.'), [17, 51]),
      frame('root', 27282550, t('Kurve', 'Curve', 'منحنی'),
        t('Die zugehörige Messkurve zeigt nach dem frühen Gipfel einen Signalabfall.',
          'The corresponding measured curve shows a decline after the early peak.',
          'در منحنی ثبت‌شده، سیگنال پس از اوج زودرس کاهش می‌یابد.')),
    ],
  }
}
