import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { build } from 'esbuild'
import React from 'react'
import { shoulderMriTopics } from '../data/shoulderMriChapter.mjs'
import { renderToString } from 'react-dom/server'

// Render the actual page/component graph. Fixtures supply only browser/session
// context and CSS names; the maintained lesson shells and authored content run.
const root=process.cwd()
const inventory=JSON.parse(fs.readFileSync('docs/lesson-quality/lesson-design-route-inventory.json','utf8'))
const routes=[
  ...inventory.routes.filter(route=>route.renderer!=='redirect'),
  ...['/becken-m/prostata/prostatakarzinom','/msk/schulter/anatomie'].map(route=>({route,entry:'app'+route+'/page.js'})),
  ...shoulderMriTopics.map(topic=>({route:topic.link,entry:'app/msk/schulter/mrt/[lektion]/page.jsx'})),
]
const target=path.join(root,'tmp','lesson-design-all-routes')
fs.mkdirSync(target,{recursive:true})
fs.writeFileSync(path.join(target,'entry.jsx'),routes.map((route,index)=>`export {default as Page${index}} from '../../${route.entry}'`).join('\n'))
const bundle=path.join(target,'pages.cjs')
await build({absWorkingDir:root,entryPoints:[path.join(target,'entry.jsx')],outfile:bundle,bundle:true,jsx:'automatic',loader:{'.js':'jsx'},platform:'node',format:'cjs',external:['react','react-dom','next/*'],plugins:[{name:'lesson-design-context-fixtures',setup(builder){
  builder.onResolve({filter:/^@\/lib\/lessonRestriction$/},()=>({path:'permission',namespace:'access-fixture'}))
  builder.onLoad({filter:/.*/,namespace:'access-fixture'},()=>({contents:'export const lessonRestriction=async()=>globalThis.__lessonRestriction||null'}))
  builder.onResolve({filter:/^@\/providers\/LanguageProvider$/},()=>({path:'language',namespace:'fixture'}))
  builder.onResolve({filter:/^@\/hooks\/useLessonReadStatus$/},()=>({path:'read',namespace:'fixture'}))
  builder.onResolve({filter:/^next\/navigation$/},()=>({path:'navigation',namespace:'fixture'}))
  builder.onResolve({filter:/^@clerk\/nextjs$/},()=>({path:'clerk',namespace:'fixture'}))
  builder.onLoad({filter:/.*/,namespace:'fixture'},args=>({loader:'js',contents:args.path==='language'?"export const useLanguage=()=>({lang:globalThis.__testLang||'de',setLang:()=>{},texts:{footerLegalLink:'RadYar',footerCopy:'RadYar'}})":args.path==='read'?"export const useLessonReadStatus=()=>({isRead:false,toggleRead:()=>false,authError:false})":args.path==='navigation'?"export const notFound=()=>{throw Error('Missing lesson')};export const usePathname=()=>globalThis.__testRoute;export const useSearchParams=()=>new URLSearchParams('lang='+globalThis.__testLang);export const useRouter=()=>({push:()=>{},replace:()=>{}});export const redirect=()=>{throw Error('Unexpected redirect in nonredirect inventory')}":"export const useUser=()=>({isLoaded:true,isSignedIn:false,user:null});export const useAuth=()=>({isLoaded:true,isSignedIn:false});export const SignedIn=({children})=>children;export const SignedOut=({children})=>children;export const ClerkLoaded=({children})=>children;export const ClerkLoading=()=>null;export const UserButton=()=>null"}))
  builder.onResolve({filter:/\.css$/},args=>({path:path.resolve(args.resolveDir,args.path),namespace:'css-fixture'}))
  builder.onLoad({filter:/.*/,namespace:'css-fixture'},()=>({loader:'js',contents:'export default new Proxy({}, {get:(_,name)=>String(name)})'}))
  builder.onResolve({filter:/^@\//},args=>{const base=path.join(root,args.path.slice(2));const resolved=['','.js','.jsx','.mjs','.json'].map(extension=>base+extension).find(file=>fs.existsSync(file)&&fs.statSync(file).isFile());return resolved?{path:resolved}:{errors:[{text:`Unresolved alias: ${args.path}`}]}})
}}]})
const require=createRequire(import.meta.url)
const pages=require(bundle)
await require('next/dist/shared/lib/loadable.shared-runtime').default.preloadAll()
// Derive the server allowlist from the rendered chapters, including legacy
// lesson IDs and dynamic routes. Run with --write-annotation-index after changes.
const annotationIndex=new Map()
const records=[]
const clean=value=>value.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
for(const lang of ['de','en','fa']){
  globalThis.__testLang=lang
  for(const [index,route] of routes.entries()){
    globalThis.__testRoute=route.route
    const record={route:route.route,lang,entry:route.entry,baselineRenderer:route.renderer}
    try{
      const Page=pages[`Page${index}`]
      const element=Page.constructor.name==='AsyncFunction'?await Page({params:Promise.resolve({lektion:route.route.split('/').pop()})}):React.createElement(Page)
      const html=renderToString(element)
      fs.writeFileSync(path.join(target,`${index}-${lang}.html`),html)
      const headings=[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)]
      const sections=[...html.matchAll(/<section\b([^>]*\bid="[^"]+"[^>]*)>/g)].filter(match=>match[1].includes('data-lesson-chapter='))
      const lessonId=html.match(/data-annotation-root="([^"]+)"/)?.[1]
      assert.match(lessonId,/^[A-Za-z0-9_/-]+$/,route.route)
      const chapters=sections.map(match=>match[1].match(/\bid="([^"]+)"/)[1])
      const previous=annotationIndex.get(lessonId)
      if(previous) {
        assert.equal(previous.route,route.route,'shared annotation key '+lessonId)
        assert.deepEqual(previous.chapters,chapters,'chapter IDs changed by language')
      } else annotationIndex.set(lessonId,{route:route.route,chapters})
      const summary=sections.filter(match=>/\btakeHomeSection\b/.test(match[1]))
      const last=sections.at(-1)
      record.title=headings[0]?clean(headings[0][1]):null
      record.h1Count=headings.length
      record.teachingSectionCount=sections.length
      record.finalSection=last?.[1].match(/\bid="([^"]+)"/)?.[1]||null
      record.summaryCount=summary.length
      record.summaryIsFinal=Boolean(summary.length&&summary.at(-1)===last)
      record.sharedHero=html.includes('data-lesson-hero')
      record.hasNotice=/Diese Lektion wird noch bearbeitet|Dieses Kapitel wird noch vervollständigt|This lesson is still being developed|این درس هنوز در حال تکمیل است/.test(html)
      const summaryIndex=summary.at(-1)?.index
      let summaryHtml=''
      if(summaryIndex!==undefined){let depth=0;const tail=html.slice(summaryIndex);for(const tag of tail.matchAll(/<\/?section\b[^>]*>/g)){depth+=tag[0].startsWith('</')?-1:1;if(depth===0){summaryHtml=tail.slice(0,tag.index+tag[0].length);break}}}
      record.summaryRows=(summaryHtml.match(/<li\b/g)||[]).length
      const panel=summaryHtml.match(/<div\b[^>]*class="[^"]*\bsectionBody\b[^"]*"[^>]*>([\s\S]*)<\/div>/)?.[1]||''
      record.summaryHasText=clean(panel).length>30
      record.renderedLang=html.match(/<main[^>]*\blang="([^"]+)"/)?.[1]||lang
      record.summaryTitle=/Take Home Message/i.test(summaryHtml)
      const failures=[]
      if (process.argv.includes('--verify-reading')) {
        if (!html.includes('data-reading-cue=') && !html.includes('class="guideCue"')) {
          failures.push('no editorial reading cues in this locale')
        }
        if (record.route === '/mamma/bildgebung/mrt/basics') {
          for (const heading of ['protocolHeading', 'readHeading']) {
            if (!html.includes('<h4 class="' + heading + '"><strong>')) failures.push('missing bold ' + heading)
          }
          const lesson = require('next/dist/compiled/node-html-parser').parse(html)
          const sequences = lesson.querySelector('#sequenzen-panel')
          const reading = lesson.querySelector('#systematik-panel')
          if (!sequences?.querySelector('[data-protocol]') || sequences.querySelector('.readOrder')) failures.push('unexpected interpretation in protocol')
          if (reading?.querySelectorAll('.readOrder').map(list => list.querySelectorAll('li').length).join() !== '4,3') failures.push('missing tumour or implant workflow')
          for (const key of ['sub', 'mip', 'kinetics']) {
            if (!sequences?.querySelector('[role="tab"][id$="-tab-' + key + '"]')) failures.push('missing processing tab ' + key)
          }
        }
      }
      if(record.renderedLang!==lang) failures.push('incorrect locale')
      if(!html.includes('class="chapterActions"')) failures.push('missing chapter reading controls')
      if(!html.includes('class="signature"') || !html.includes('class="integratedPath"')) failures.push('missing shared header or learning path')
      if((html.match(/class="chapterLink"/g)||[]).length!==sections.length-1) failures.push('chapter menu does not match lesson')
      if(sections.filter(match=>!/\bhidden=/.test(match[1])).length!==1) failures.push('expected one visible chapter on entry')
      const credits = html.match(/<details[^>]*data-lesson-credits=""[^>]*>[\s\S]*?<\/details>/g) || []
      const heading = {de:'Quellen und Bildnachweise', en:'Sources and image credits', fa:'منابع و اعتبار تصاویر'}[record.renderedLang]
      if(credits.length !== 1 || html.indexOf(credits[0]) < last?.index || !credits[0].includes(heading) ||
        /^<details[^>]* open/.test(credits[0]) || credits[0].includes('<details', 1) || clean(credits[0]) === heading) failures.push('expected one populated collapsed credits disclosure after the chapters')
      const revision = html.replaceAll('<!-- -->', '').match(/class="signature"[^>]*>\s*<span[^>]*>([^<]+)<time dateTime="(\d{4}-\d{2}-\d{2})">([^<]+)<\/time>/)
      if(!revision || revision[1].trim() !== {de:'Stand',en:'Updated',fa:'ویرایش'}[lang]) failures.push('missing localized date below signature')
      if(record.h1Count!==1)failures.push('expected one h1')
      if(!record.sharedHero)failures.push('missing maintained topic hero')
      if(record.hasNotice)failures.push('in-progress notice remains')
      if(record.summaryCount!==1)failures.push('expected one final emphasized summary')
      if(!record.summaryIsFinal)failures.push('summary is not final teaching section')
      if(!record.summaryHasText)failures.push('empty or absent summary content')
      if(!record.summaryTitle)failures.push('summary title not normalized')
      record.failures=failures
      record.status=failures.length?'FAIL':'PASS'
    }catch(error){record.status='ERROR';record.failures=[error.message]}
    records.push(record)
  }
}
const result={date:new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),scope:'Actual page graph SSR in DE/EN/FA. Browser/session hooks and CSS names are fixtures; no source-content or shared lesson-shell fixture. Does not establish browser visual quality, authentication behavior, loaded media or client interaction.',routeCount:routes.length,renderCount:records.length,passed:records.filter(record=>record.status==='PASS').length,failed:records.filter(record=>record.status!=='PASS').length,records}
fs.writeFileSync('docs/lesson-quality/lesson-design-route-verification.json',JSON.stringify(result,null,2)+'\n')
for(const record of records.filter(record=>record.status!=='PASS'))console.log(`${record.lang} ${record.route}: ${record.failures.join('; ')}`)
console.log(`${result.passed}/${result.renderCount} actual route/locale SSR checks passed.`)
assert.equal(result.failed,0,`${result.failed} route/locale failures; see lesson-design-route-verification.json`)
assert.equal(annotationIndex.size,routes.length)
const indexFile='data/annotationChapters.json'
const serialized='{\n'+[...annotationIndex].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([id,{chapters}])=>
  '  '+JSON.stringify(id)+': '+JSON.stringify(chapters)).join(',\n')+'\n}\n'
if(process.argv.includes('--write-annotation-index')) fs.writeFileSync(indexFile,serialized)
else assert.ok(fs.readFileSync(indexFile,'utf8').replaceAll('\r\n','\n')===serialized,'Refresh the annotation index using --write-annotation-index')

// Exercise the same entry points with access denied. Only the opening and
// summary may reach guest HTML, with the full navigation still in place.
const { hasChapterPermissions } = require('tsx/cjs/api').require('../lib/lessonAccessPaths.js', import.meta.url)
const { parse } = require('next/dist/compiled/node-html-parser')
let restrictedCount = 0
for (const [index, { route }] of routes.entries()) {
  if (!hasChapterPermissions(route)) continue
  for (const lang of ['de', 'en', 'fa']) {
    globalThis.__testRoute = route
    globalThis.__testLang = lang
    const full = parse(fs.readFileSync(path.join(target, `${index}-${lang}.html`), 'utf8'))
    const chapters = full.querySelectorAll('[data-lesson-chapter]')
    for (const kind of ['sign_in', 'pro']) {
      globalThis.__lessonRestriction = { kind }
      const limited = parse(renderToString(await pages[`Page${index}`]({})))
      const visible = limited.querySelectorAll('[data-lesson-chapter]')
      assert.deepEqual(visible.map(el => el.id), [chapters[0].id, chapters.at(-1).id], route)
      assert.equal(visible[0].querySelector('.sectionBody').text, chapters[0].querySelector('.sectionBody').text, route)
      assert.equal(visible[1].querySelector('ol').text, chapters.at(-1).querySelector('ol').text, route)
      for (const selector of ['h1', '.breadcrumb', '.actions', '.chapterLink', '.sources']) {
        const labels = doc => doc.querySelectorAll(selector).map(el => el.text)
        assert.deepEqual(labels(limited), labels(full), route + ' ' + selector)
      }
      assert.equal(limited.querySelectorAll('.chapterLink[aria-haspopup=dialog]').length, chapters.length - 2)
      assert.ok(limited.querySelector('[data-reader-tools] button[aria-haspopup=dialog]'))
      assert.ok(!limited.querySelector('#guest-access-title, #learning-access-title'))
      restrictedCount++
    }
  }
}
delete globalThis.__lessonRestriction
console.log(restrictedCount + ' restricted lesson checks passed.')
