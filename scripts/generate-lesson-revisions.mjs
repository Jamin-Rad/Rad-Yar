// Run before dev and production builds. Keep the dated snapshot in Git for
// shallow clones and retain the last matching build in Next's deployment cache.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { shoulderMriTopics } from '../data/shoulderMriChapter.mjs'
import { shoulderMriLessons } from '../data/shoulderMriLessons.js'
import { default as englishModule } from '../data/shoulderMriLessons.en.js'
import { default as persianModule } from '../data/shoulderMriLessons.fa.js'
import { shoulderCases } from '../data/shoulderMriCases.js'
import { default as translationsModule } from '../data/shoulderMriCaseTranslations.js'

import { SPINE_METABOLIC_LESSONS } from '../data/spineMetabolicCompletion.js'
import { SPINE_INFECTIOUS_LESSONS } from '../data/spineInfectiousCompletion.js'
import { OSSIFICATION_LESSON, SPONDYLO_LESSON } from '../data/spineDegenerativeCompletion.js'
import { HCC_PLANNING, LIRADS_NEXT } from '../data/abdomenHccPlanning.js'
import { ABDOMEN_GI_LESSONS } from '../data/abdomenGiCompletion.js'
import { HRCT_LESSONS } from '../data/hrct-muster.js'

// Hash the selected record rather than all lessons in a shared module.
const records = new Map([
  ...SPINE_METABOLIC_LESSONS.map(item => [item.path, ['data/spineMetabolicCompletion.js', item]]),
  ...Object.values(HRCT_LESSONS).map(item => ['/thorax/hrct/' + item.id.slice(5), ['data/hrct-muster.js', item]]),
  [OSSIFICATION_LESSON.path, ['data/spineDegenerativeCompletion.js', OSSIFICATION_LESSON]],
  [SPONDYLO_LESSON.path, ['data/spineDegenerativeCompletion.js', SPONDYLO_LESSON]],
  ['/wirbelsaeule/entzuendlich/leptomeningitis', ['data/spineInfectiousCompletion.js', SPINE_INFECTIOUS_LESSONS[0]]],
  ['/wirbelsaeule/entzuendlich/neuroborreliose', ['data/spineInfectiousCompletion.js', SPINE_INFECTIOUS_LESSONS[1]]],
  ['/abdomen/leber/hcc', ['data/abdomenHccPlanning.js', HCC_PLANNING]],
  ['/abdomen/leber/li-rads', ['data/abdomenHccPlanning.js', LIRADS_NEXT]],
  ['/abdomen/gi/ulkuserkrankung', ['data/abdomenGiCompletion.js', ABDOMEN_GI_LESSONS[0]]],
  ['/abdomen/gi/duodenaldivertikel', ['data/abdomenGiCompletion.js', ABDOMEN_GI_LESSONS[1]]],
])

const indexFile = 'data/lessonRevisionIndex.json'
const cacheFile = '.next/cache/lessonRevisionIndex.json'
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'))
const previous = fs.existsSync(indexFile) ? read(indexFile) : {}
let cached = {}
try { cached = read(cacheFile) } catch { /* first build or empty cache */ }

const routes = new Set([...Object.keys(read('data/lessonPreviews.json')), '/mamma/bildgebung/mrt/kaiser-score'])
const topics = new Map(shoulderMriTopics.map(topic => [topic.link, topic.modules.map(m => m.index)]))
const roots = new Set([...routes].map(route => route.split('/')[1]))
const files = fs.readdirSync('app', {recursive:true}).map(file => 'app/' + file.replaceAll('\\','/'))
  .filter(file => roots.has(file.split('/')[1]) && /\.(?:[cm]?[jt]sx?|json)$/.test(file))
for (const file of files) {
  if (!/\/page\.[jt]sx?$/.test(file) || file.includes('[')) continue
  if (/lesson-template|LessonReferenceShell|LessonHero/.test(fs.readFileSync(file, 'utf8'))) {
    routes.add(path.posix.dirname(file).slice(3))
  }
}
const sources = new Map([...routes].map(route => [route, new Set()]))
for (const file of files) {
  let dir = path.posix.dirname(file).slice(3)
  while (dir && dir !== '/' && !routes.has(dir)) dir = path.posix.dirname(dir)
  if (routes.has(dir) && !/\/(?:mcq|rechner|api)\//.test(file)) sources.get(dir).add(file)
}

const english = englishModule.default ?? englishModule
const persian = persianModule.default ?? persianModule
const translations = translationsModule.default ?? translationsModule
const library = [shoulderMriLessons, english, persian, shoulderCases, translations.en, translations.fa]
for (const route of topics.keys()) {
  sources.set(route, new Set(['app/msk/schulter/mrt/[lektion]/page.jsx',
    'data/shoulderMriLessons.js','data/shoulderMriLessons.en.js','data/shoulderMriLessons.fa.js',
    'data/shoulderMriCases.js','data/shoulderMriCaseTranslations.js']))
}

const contents = new Map()
function load(file) {
  if (!contents.has(file)) {
    const data = fs.readFileSync(file)
    contents.set(file, file.startsWith('public/') ? createHash('sha256').update(data).digest('hex') :
      data.toString('utf8').replaceAll('\r\n','\n'))
  }
  return contents.get(file)
}
for (const [route, group] of sources) {
  const record = records.get(route)
  if (record) group.add(record[0])
  if (!group.size) throw Error('Missing lesson source for ' + route)
  for (const file of group) {
    if (file.startsWith('public/')) continue
    const code = record?.[0] === file ? JSON.stringify(record[1]) : load(file)
    if (code.includes('<ContrastGroupPage ')) group.add('data/contrastLessons.js')
    if (code.includes('<SpineTraumaLesson ')) group.add('app/wirbelsaeule/trauma/SpineTraumaLesson.jsx')
    // Follow authored data and local content modules, never shared UI or study banks.
    for (const [,spec] of code.matchAll(/(?:from\s*|import\(['"]?)(?:['"])?(@\/data\/[^'"]+|\.\.?\/[^'"]+)['"]/g)) {
      const base = spec.startsWith('@/') ? spec.slice(2) : path.posix.join(path.posix.dirname(file), spec)
      if (!base.startsWith('data/') || /assessment|quiz|questions|flashcard|curriculum|lessonRevision|lessonDesign|lessonPreview|practice|sourceLessonUi|teachingNote|reviewedExamDistractors/i.test(base)) continue
      const dep = ['','.js','.jsx','.mjs','.json'].map(ext=>base+ext).find(f=>fs.existsSync(f) && fs.statSync(f).isFile())
      if (dep) group.add(dep)
    }
    for (const [,url] of code.matchAll(/['"](\/[\w./-]+\.(?:png|webp|jpe?g|svg|mp4|gif|avif))['"]/g)) {
      if (!url.includes('..') && fs.existsSync('public'+url)) group.add('public'+url)
    }
  }
}

const latest = new Map()
try {
  const log = execFileSync('git', ['log','--no-merges','--no-renames','--min-parents=1','--format=:%cs','--name-only','--','app','data','public'],
    {encoding:'utf8',maxBuffer:64*1024*1024,stdio:['ignore','pipe','pipe']})
  let day
  for (const line of log.split('\n')) {
    if (line.startsWith(':')) day = line.slice(1)
    else if (line && !latest.has(line)) latest.set(line,day)
  }
} catch { console.warn('Git history unavailable, using saved lesson dates.') }

const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date())
const next = {}
for (const route of [...sources.keys()].sort()) {
  const group = sources.get(route)
  const hash = createHash('sha256')
  const modules = topics.get(route)
  if (modules) hash.update(JSON.stringify(library.map(items => modules.map(i => items[i]))))
  let date = ''
  for (const file of [...group].sort()) {
    const edited = latest.get(file)
    if (edited && edited > date) date = edited
    if (modules && file.startsWith('data/shoulderMri')) continue
    const record = records.get(route)
    let content = record?.[0] === file ? JSON.stringify(record[1]) : load(file)
    // Each shared file contains several independent lessons keyed by their page prop.
    if (file === 'data/contrastLessons.js' || file.endsWith('/SpineTraumaLesson.jsx')) {
      const page = [...group].find(f => /\/page\.jsx?$/.test(f))
      const id = load(page).match(/(?:groupId|topicId)="(\w+)"/)?.[1]
      const blocks = [...content.matchAll(new RegExp("^( +)("+id+"): \\{\\n[\\s\\S]*?^\\1\\},?$","gm"))]
        .filter(match => match[2] === id).map(match => match[0])
      if (!blocks.length) throw Error('Missing lesson content for ' + route)
      content = blocks.join('\n')
    }
    hash.update(file).update('\0').update(content).update('\0')
  }
  const fingerprint = hash.digest('hex').slice(0,24)
  const saved = [previous[route],cached[route]].find(item => item?.fingerprint === fingerprint)
  const prior = previous[route]?.date
  next[route] = {
    date: saved?.date || (date && (!prior || date > prior) ? date : today),
    fingerprint,
  }
}
const output = '{\n'+Object.entries(next).map(([route, item])=>'  '+JSON.stringify(route)+': '+JSON.stringify(item)).join(',\n')+'\n}\n'
fs.mkdirSync(path.dirname(cacheFile), {recursive:true})
for (const file of [indexFile,cacheFile]) {
  if (!fs.existsSync(file) || fs.readFileSync(file,'utf8').replaceAll('\r\n','\n') !== output) fs.writeFileSync(file,output)
}
console.log('Lesson dates:',Object.keys(next).length)
