export const logos = {
  herz: '/images/classifications/cad-rads.svg',
  neuro: '/fach/gehirn.png',
  thorax: '/fach/thorax.png',
  schilddruese: '/fach/hals.png',
  abdomen: '/fach/abdomen.png',
  mamma: '/fach/mamma.png',
  urogenital: '/fach/becken-m.png',
  'mamma-uro': '/fach/mamma.png',
  wirbelsaeule: '/fach/wirbelsaeule.png',
  msk: '/fach/msk.png',
  onko: '/images/rechner/onko.webp',
}

const CLASSIFICATION_SEARCH_ALIASES = {
  'cad-rads': ['cadrads', 'cad rads', 'ccta', 'koronarct', 'koronarstenose', 'coronary cta', 'تنگی کرونر', 'کد ردز'],
  'ti-rads': ['tirads', 'schilddrüse', 'schilddruesenknoten', 'thyroid'],
  'bi-rads': ['birads', 'mammografie', 'mammography', 'brust', 'breast'],
  'mamma-mrt-dichte': ['bpe', 'fgT', 'mamma mrt', 'brust mrt', 'breast mri'],
  'pi-rads': ['pirads', 'prostata', 'prostate'],
  'harnstau-grad': ['harnstau', 'harnstauung', 'hydronephrose', 'hydronephrosis', 'nierenstau', 'ureterstau'],
  'li-rads': ['lirads', 'leber', 'hcc', 'liver'],
  bosniak: ['bosnak', 'nierenzyste', 'nierencyste', 'kidney cyst', 'renal cyst'],
  balthazar: ['ctsi', 'pankreatitis', 'pancreatitis'],
  cdd: ['divertikulitis', 'divertikelkrankheit', 'diverticular'],
  'aast-ois': ['aast', 'ois', 'organ injury scale', 'lebertrauma', 'milztrauma', 'nierentrauma', 'liver trauma', 'spleen trauma', 'kidney trauma'],
  'nierenverletzung': ['nierenverletzung', 'nierentrauma', 'kidney injury', 'kidney trauma', 'renal injury', 'renal trauma', 'niere trauma', 'nierenlazeration', 'kidney laceration', 'kidney grading', 'آسیب کلیه', 'ترومای کلیه'],
  'lung-rads': ['lungrads', 'lungenscreening', 'lung screening'],
  fleischner: ['lungenrundherd', 'lungenrundherde', 'pulmonary nodule', 'milchglas', 'ggo', 'ground glass', 'part solid', 'subsolid', 'nodulus', 'rundherd'],
  'stanford-debakey': ['stanford', 'debakey', 'aortendissektion', 'aortic dissection', 'dissektion'],
  'salter-harris': ['salter harris', 'salterharis', 'salter-haris', 'wachstumsfuge', 'epiphysenfuge', 'physis', 'kindesfraktur', 'child fracture', 'physeal fracture'],
  'boston-v2': ['boston', 'burson', 'CAA', 'amyloidangiopathie', 'cerebral amyloid angiopathy', 'بوستون'],
  fazekas: ['fazekes', 'marklager', 'white matter'],
  'mta-score': ['mta', 'mediale temporalatrophie', 'hippocampus', 'alzheimer', 'demenz'],
  'anderson-dalonzo': ['anderson und dalonzo', 'anderson dalonzo', 'anderson and dalonzo', 'densfraktur', 'odontoid', 'C2', 'اندرسون و دالونزو', 'شکستگی دنس'],
  modic: ['endplatte', 'abschlussplatte', 'wirbelkoerperabschlussplatte', 'wirbelkörperabschlussplatte', 'bone marrow', 'endplate', 'spine'],
  vancouver: ['vancover', 'periprothetisch', 'periprothetische fraktur', 'hueft tep', 'hüft tep', 'prothesenschaft', 'femurfraktur'],
  aspects: ['schlaganfall', 'stroke', 'mca'],
  'pc-aspects': ['posterior circulation', 'hintere zirkulation', 'basilaris'],
  recist: ['tumoransprechen', 'response'],
  deauville: ['lymphom', 'lymphoma', 'pet'],
  lugano: ['lymphom', 'lymphoma', 'ann arbor', 'pet ct', 'lymphom staging'],
}

export const searchCopy = {
  de: {
    placeholder: 'Klassifikation oder Organ suchen …',
    results: 'Treffer',
    empty: 'Keine passende Klassifikation gefunden.',
    clear: 'Suche löschen',
  },
  en: {
    placeholder: 'Search classification or organ …',
    results: 'Results',
    empty: 'No matching classification found.',
    clear: 'Clear search',
  },
  fa: {
    placeholder: 'جستجوی طبقه‌بندی، اندام یا مخفف …',
    results: 'نتایج',
    empty: 'طبقه‌بندی مرتبطی پیدا نشد.',
    clear: 'پاک کردن جستجو',
  },
}

function normaliseSearch(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .trim()
}

function editDistance(a, b) {
  if (!a) return b.length
  if (!b) return a.length
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = previous[0]
    previous[0] = i
    for (let j = 1; j <= b.length; j += 1) {
      const above = previous[j]
      previous[j] = Math.min(
        previous[j] + 1,
        previous[j - 1] + 1,
        diagonal + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
      diagonal = above
    }
  }
  return previous[b.length]
}

export function buildClassificationTopics(sourceTopics) {
  const byId = Object.fromEntries(sourceTopics.map(topic => [topic.id, topic]))
  const thorax = byId.thorax
  const mammaUro = byId['mamma-uro']
  const makeTopic = (id, source, name, items, color = source.color) => ({
    ...source,
    id,
    sourceTopicId: source.id,
    name,
    color,
    items,
  })

  return [
    byId.neuro,
    makeTopic(
      'thorax',
      thorax,
      { de: 'Thorax', en: 'Thorax', fa: 'توراکس' },
      thorax.items.filter(item => item.id !== 'ti-rads'),
    ),
    makeTopic(
      'schilddruese',
      thorax,
      { de: 'Schilddrüse', en: 'Thyroid', fa: 'تیروئید' },
      thorax.items.filter(item => item.id === 'ti-rads'),
      '#db2777',
    ),
    byId.herz,
    byId.abdomen,
    makeTopic(
      'mamma',
      mammaUro,
      { de: 'Mamma', en: 'Breast', fa: 'پستان' },
      mammaUro.items.filter(item => !['pi-rads', 'harnstau-grad'].includes(item.id)),
      '#ec4899',
    ),
    makeTopic(
      'urogenital',
      mammaUro,
      { de: 'Urogenital', en: 'Urogenital', fa: 'اوروژنیتال' },
      mammaUro.items.filter(item => ['pi-rads', 'harnstau-grad'].includes(item.id)),
      '#0ea5e9',
    ),
    byId.wirbelsaeule,
    byId.msk,
    byId.onko,
  ].filter(Boolean)
}

export function searchClassifications(items, query, lang) {
  const q = normaliseSearch(query).replaceAll(' ', '')
  if (!q) return items
  const compact = text => normaliseSearch(text).replaceAll(' ', '')
  const results = items.map(item => {
    const terms = [item.id, ...Object.values(item.name), ...Object.values(item.group.name),
      ...(CLASSIFICATION_SEARCH_ALIASES[item.id] || [])].map(compact)
    return { item, terms }
  })
  const direct = results.filter(({ item, terms }) => terms.some(term => term.includes(q)) ||
    compact(item.description[lang]).includes(q) || compact(item.subject[lang]).includes(q))
  if (direct.length || q.length < 4 || q.length > 50) return direct.map(result => result.item)
  const tolerance = q.length < 7 ? 1 : 2
  return results.filter(({ terms }) => terms.some(term =>
    Math.abs(term.length - q.length) <= tolerance && editDistance(q, term) <= tolerance
  )).map(result => result.item)
}

export function classificationIcon(id) {
  if (id === 'bi-rads') return '/images/classifications/breast-schema.webp'
  return `/images/classifications/${id}.${id === 'cad-rads' ? 'svg' : 'webp'}`
}
