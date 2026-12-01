import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { transformSync } from 'esbuild'
import * as originalLesson from '../data/gehirnDemenzMusterLesson.js'
import * as heroes from '../data/lessonDesignHeroes.js'
import { observeLessonHash } from '../lib/lessonHashNavigation.js'
import { createSliceWheelController } from '../lib/lessonSliceWheel.mjs'

const require = createRequire(import.meta.url)
const sharp = require('sharp')
const styles = new Proxy({}, { get: (_, key) => key === '__esModule' ? false : String(key) })
const route = '/gehirn/neurodegeneration/demenzmuster'
const app = `app${route}`
let activeLanguage = 'de'

function compile(path, replacements) {
  const source = transformSync(fs.readFileSync(path, 'utf8'), { loader: 'jsx', jsx: 'automatic', format: 'cjs' }).code
  const module = { exports: {} }
  const load = name => Object.hasOwn(replacements, name) ? replacements[name] : require(name)
  new Function('require', 'module', 'exports', source)(load, module, module.exports)
  return module.exports
}

const Image = ({ fill, priority, unoptimized, ...props }) => React.createElement('img', props)
const Link = props => React.createElement('a', props)
const navigation = { usePathname: () => route }
const language = { useLanguage: () => ({ lang: activeLanguage }) }
const hero = compile('components/LessonHero.jsx', {
  'next/image': Image,
  'next/navigation': navigation,
  '@/data/lessonDesignHeroes': heroes,
  './LessonHero.module.css': styles,
}).default
const shell = compile('components/lesson-template/StandardLessonShell.jsx', {
  'next/link': Link,
  'next/navigation': navigation,
  '@/lib/lessonAssessmentLinks': { lessonAssessmentActions: (_path, _lang, actions) => actions },
  '@/data/curriculum': { getLessonTopicId: () => null },
  '@/providers/LanguageProvider': language,
  '@/components/LessonHero': hero,
  '@/lib/lessonHashNavigation': { observeLessonHash },
  '@/hooks/usePersistedSectionProgress': { usePersistedSectionProgress: () => React.useState(() => new Set()) },
  '@/hooks/useLessonReadStatus': { useLessonReadStatus: () => ({ isRead: false }) },
  '@/hooks/useLehrModeActive': { useLehrModeActive: () => false },
  '@/components/book-view/BookView': { default: () => null },
  '@/components/book-view/BookCheckpoint': { default: () => null },
  '@/components/book-view/BookViewContext': { useLessonView: () => null },
  '@/components/book-view/pilots': { BOOK_VIEW_PILOTS: new Set() },
  './StandardLessonShell.module.css': styles,
})
const content = compile(`${app}/lessonContent.js`, {})
const caseContent = compile(`${app}/caseContent.js`, { './lessonContent': content, './caseSeries.json': require(`../${app}/caseSeries.json`) })
const caseFile = compile('components/LessonCaseFile.jsx', {
  'next/image': Image,
  '@/lib/lessonSliceWheel.mjs': { createSliceWheelController },
  './LessonTemplate.module.css': styles,
})
const atlas = compile(`${app}/Atlas.jsx`, {
  '@/components/LessonCaseFile': caseFile,
  './lessonContent': content,
  './caseContent': caseContent,
  './page.module.css': styles,
})
const checks = compile(`${app}/Checks.jsx`, { './Atlas': atlas, './lessonContent': content, './page.module.css': styles })
const Page = compile(`${app}/page.jsx`, {
  '@/providers/LanguageProvider': language,
  '@/components/lesson-template/StandardLessonShell': shell,
  '@/data/gehirnDemenzMusterLesson': originalLesson,
  './Atlas': atlas,
  './Checks': checks,
  './caseContent': caseContent,
  './lessonContent': content,
  './page.module.css': styles,
}).default

const escaped = text => renderToStaticMarkup(React.createElement(React.Fragment, null, text))
const cases = caseContent.cases
const figures = [caseContent.mtaFigure, caseContent.fazekasFigure]
const provenance = JSON.parse(fs.readFileSync('public/educational/demenzmuster/radiopaedia/image-provenance.json', 'utf8'))
const sourceIndex = new Map([...provenance.cases, provenance.additionalCase].map(item => [item.caseId, item]))

for (const item of [...cases, ...figures]) {
  const source = sourceIndex.get(item.id)
  assert.equal(source.contributor, item.author)
  assert.equal(source.url, caseContent.caseUrl(item.id))
  const imagePaths = item.views?.flatMap(([, src, , series]) => {
    if (!series) return [src]
    assert.ok(series.frames.length > 1)
    assert.equal(series.frames[series.initialFrame], src)
    return series.frames
  }) ?? [item.src]
  for (const src of imagePaths) {
    if (Array.isArray(source.images)) assert.ok(source.images.includes(src), src)
    else assert.match(source.images[src.split('/').at(-1)], /^https:\/\/prod-images-static\.radiopaedia\.org\/images\//)
    const dimensions = await sharp(`public${src}`).metadata()
    assert.ok(dimensions.width >= 250 && dimensions.height >= 250, src)
  }
}
assert.equal(heroes.LESSON_DESIGN_HEROES[route], undefined)
assert.equal(cases.flatMap(item => item.views).filter(view => view[3]).length, 7)

for (const lang of ['de', 'en', 'fa']) {
  activeLanguage = lang
  const html = renderToStaticMarkup(React.createElement(Page))
  assert.ok(html.includes(`lang="${lang}"`) && html.includes(`dir="${lang === 'fa' ? 'rtl' : 'ltr'}"`))
  assert.doesNotMatch(html, /gehirn--neurodegeneration--demenzmuster\.webp|atrophy-distribution\.svg/)
  assert.ok(html.includes(escaped(originalLesson.GEHIRN_DEMENZMUSTER_LESSON.title[lang])))
  assert.ok(html.includes(escaped(content.copy.intro[lang])))
  for (const id of ['alzheimer', 'ftd', 'lewy', 'skalen', 'vascular', 'atlas', 'befund', 'self-check']) {
    assert.ok(html.includes(`id="${id}-panel"`), `${lang}: chapter ${id}`)
  }
  figures.forEach(item => assert.ok(html.includes(`href="${caseContent.caseUrl(item.id)}"`)))
  assert.ok(html.includes(`src="${figures[0].src}"`))
  assert.ok(html.includes(escaped(figures[0].alt[lang])))
  assert.equal((html.match(/<section class="quiz">/g) || []).length, 3)
  assert.match(html, /id="atlas-panel"(?! hidden)/)
  const posterior = cases.find(item => item.id === '43384')
  assert.ok(html.includes(`alt="${escaped(`${posterior.label[lang]} · ${posterior.views[0][0][lang]} · 3/7`)}"`))

  for (const [index, item] of cases.entries()) {
    const caseHtml = renderToStaticMarkup(React.createElement(atlas.default, { lang, label: content.copy.atlas, selected: index }))
    const historyPosition = caseHtml.indexOf(escaped(item.history[lang]))
    const imagePosition = caseHtml.indexOf(`src="${item.views[0][1]}"`)
    const findingPosition = caseHtml.indexOf(escaped(item.findings[0][lang]))
    const diagnosisPosition = caseHtml.indexOf(escaped(item.diagnosis[lang]))
    assert.ok(historyPosition >= 0 && historyPosition < imagePosition && imagePosition < findingPosition && findingPosition < diagnosisPosition, `${lang}: atlas order for ${item.id}`)
    assert.ok(caseHtml.includes(`href="${caseContent.studyUrl(item)}"`))
    assert.ok(caseHtml.includes(caseContent.license))
    if (item.views[0][3]) assert.ok(caseHtml.includes('type="range"'))
    item.views.forEach(([label]) => assert.ok(caseHtml.includes(escaped(label[lang]))))
  }
}
console.log('Dementia lesson rendered in DE/EN/FA with seven attributed cases, seven scrollable image selections, atlas reading order and verified asset provenance.')
