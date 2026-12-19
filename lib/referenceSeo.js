import { canonicalSite } from './lessonPreviews'
import { REF_DATA } from '../data/referenzen'
import { TOOLS } from '../components/rechner/catalog'
import { guides } from '../data/calculatorGuides'

const languages = ['de', 'en', 'fa']
export const pageLang = query => languages.includes(query?.lang) ? query.lang : 'de'
const absolute = path => new URL(path, canonicalSite).href
const versions = path => Object.fromEntries(languages.map(lang =>
  [lang, absolute(lang === 'de' ? path : path + '?lang=' + lang)]))

export const directories = {
  '/klassifikationen': {
    de: ['Radiologische Klassifikationen und Scores', 'Klassifikationen nach Körperregion durchsuchen und Stadien, Bildmerkmale und Befundhinweise vergleichen.'],
    en: ['Radiology classifications and scores', 'Search by body region and compare stages, imaging features and reporting tips.'],
    fa: ['طبقه‌بندی‌ها و امتیازهای رادیولوژی', 'جست‌وجو بر اساس ناحیهٔ بدن و مقایسهٔ مراحل، یافته‌های تصویربرداری و نکات گزارش‌نویسی.'],
  },
  '/rechner': {
    de: ['Radiologische Rechner', 'Radiologische Messwerte berechnen und Befunde einordnen. Mit NASCET, PSA-Dichte, PI-RADS, Fleischner und weiteren Rechnern.'],
    en: ['Radiology calculators', 'Calculate imaging measurements and interpret findings with NASCET, PSA density, PI-RADS, Fleischner and other tools.'],
    fa: ['ماشین‌حساب‌های رادیولوژی', 'محاسبهٔ شاخص‌ها و ارزیابی یافته‌های تصویربرداری با ابزارهای NASCET، چگالی PSA، PI-RADS و فلایشنر.'],
  },
}

const pages = Object.entries(directories).map(([path, copy]) => ({ path, copy }))
for (const topic of REF_DATA.klassifikationen) {
  for (const item of topic.items) {
    const path = '/referenzen/' + topic.id + '/' + item.id
    const copy = {}
    for (const lang of languages) {
      let title = item.name[lang] + ' – ' + topic.name[lang]
      if (lang === 'de' && item.id === 'anderson-dalonzo') title = 'Densfraktur nach Anderson und D’Alonzo – Typ I bis III mit Schema'
      if (lang === 'de' && item.id === 'modic') title = 'Modic-Klassifikation – Typ I, II und III im MRT'
      copy[lang] = [title, item.kompakt[lang]]
    }
    pages.push({ path, copy, images: item.images || (item.image ? [item.image] : []) })
  }
}
const germanTitles = {
  'khk-vortestwahrscheinlichkeit': 'KHK-Vortestwahrscheinlichkeit berechnen – NVL 2024',
  fleischner: 'Fleischner Rechner 2017 – Lungenrundherde im CT',
  nascet: 'NASCET Rechner – Karotisstenose online berechnen',
  'prostata-psa': 'PSA-Dichte Rechner – Prostatavolumen berechnen',
  'birads-masse': 'BI-RADS Rechner – Morphologie von Herdbefunden',
  'birads-kalk': 'BI-RADS Rechner – Mammographische Verkalkungen',
  ktq: 'Kardiothorakalen Quotienten im Röntgenbild berechnen',
}
for (const tool of TOOLS) {
  const copy = {}
  for (const lang of languages) {
    const name = tool.name[lang]
    const title = lang === 'de' ? (name.includes('Rechner') ? name : name + ' Rechner')
      : lang === 'en' ? (/calculator/i.test(name) ? name : name + ' calculator') : name.startsWith('محاسبه‌گر') ? name : 'محاسبه‌گر ' + name
    const subject = tool.description[lang]
    const heading = (lang === 'de' && germanTitles[tool.id]) || title + ' – ' + subject
    copy[lang] = [heading, subject + '. ' + guides[tool.id][lang]]
  }
  pages.push({ path: tool.href || '/rechner/' + tool.id, copy })
}

export function referenceMetadata(path, lang) {
  const page = pages.find(p => p.path === path)
  if (!page) return {}
  const [heading, text] = page.copy[lang]
  const title = heading + ' | RadYar'
  const description = text.length > 165 ? text.slice(0, 162).replace(/\s+\S*$/, '') + '…' : text
  const links = versions(path)
  const canonical = links[lang]
  const images = page.images?.map(image => ({ url: absolute(image.src), alt: image.alt[lang] }))
  return {
    title, description,
    alternates: { canonical, languages: { ...links, 'x-default': links.de } },
    openGraph: { title, description, url: canonical, siteName: 'RadYar', type: 'website',
      locale: { de: 'de_DE', en: 'en_US', fa: 'fa_IR' }[lang], images },
    twitter: { title, description, card: images?.length ? 'summary_large_image' : 'summary', images },
  }
}

export function referenceSitemap() {
  return pages.flatMap(({ path, images }) => {
    const links = versions(path)
    return Object.values(links).map(url => ({
      url, alternates: { languages: { ...links, 'x-default': links.de } },
      images: images?.filter(i => i.src.startsWith('/')).map(i => absolute(i.src)),
    }))
  })
}
