'use client'

import { Children, cloneElement, isValidElement } from 'react'
import StandardLessonShell, { LessonSection, TakeHomeList } from './StandardLessonShell'
import styles from './LegacyLessonMigration.module.css'
import LessonHero from '@/components/LessonHero'
import LessonTakeHome from '@/components/LessonTakeHome'
import LessonKeyPoints from '@/components/LessonKeyPoints'
import { isLessonPdfLink } from '@/lib/lessonSourceText'

const COPY = {
  de: { contents:'Inhalte', path:'Lernpfad', progress:'gelesen', continue:'Weiterlernen', close:'Schließen', complete:'Abschnitt als gelesen markieren', completed:'Als gelesen markiert', completeLesson:'Ganze Lektion als gelesen markieren', lessonCompleted:'Ganze Lektion gelesen', takeHome:'Take Home Message', quiz:'Wissen prüfen', cards:'Flashcards', source:'Quellen' },
  en: { contents:'Contents', path:'Learning path', progress:'read', continue:'Continue', close:'Close', complete:'Mark section as read', completed:'Marked as read', completeLesson:'Mark lesson as read', lessonCompleted:'Lesson marked as read', takeHome:'Take Home Message', quiz:'Test your knowledge', cards:'Flashcards', source:'Sources' },
  fa: { contents:'محتوا', path:'مسیر یادگیری', progress:'خوانده‌شده', continue:'ادامهٔ درس', close:'بستن', complete:'علامت‌گذاری بخش به‌عنوان خوانده‌شده', completed:'خوانده شد', completeLesson:'علامت‌گذاری کل درس به‌عنوان خوانده‌شده', lessonCompleted:'کل درس خوانده شد', takeHome:'نکات کلیدی', quiz:'دانش خود را بسنجید', cards:'Flashcards', source:'منابع' },
}
const REGIONS = {
  abdomen: { de:'Abdomen', en:'Abdomen', fa:'شکم' },
  gehirn: { de:'Gehirn', en:'Brain', fa:'مغز' },
  msk: { de:'MSK', en:'MSK', fa:'اسکلتی‌عضلانی' },
  thorax: { de:'Thorax', en:'Chest', fa:'قفسهٔ سینه' },
  wirbelsaeule: { de:'Wirbelsäule', en:'Spine', fa:'ستون فقرات' },
  mamma: { de:'Mamma', en:'Breast', fa:'پستان' },
  gefaesse: { de:'Gefäße', en:'Vessels', fa:'عروق' },
  technik: { de:'Technik', en:'Imaging techniques', fa:'تکنیک‌های تصویربرداری' },
  lunge: { de:'Lunge', en:'Lung', fa:'ریه' },
}
const summaryPattern = /take[- ]?home|summary|نکات کلیدی|پیام نهایی|خلاصه/i
const sourcePattern = /^(?:sources?|quellen|references|further-reading)$/i
const text = node => Children.toArray(node).map(child => typeof child === 'string' || typeof child === 'number' ? String(child) : isValidElement(child) ? text(child.props.children) : '').join(' ').replace(/\s+/g,' ').trim()
const walk = (nodes, callback) => Children.forEach(nodes, node => { if (!isValidElement(node)) return; if (callback(node) !== false) walk(node.props.children, callback) })
const first = (nodes, match) => { let found; walk(nodes, node => { if (!found && match(node)) { found=node; return false } return !found }); return found }
const assessmentHref = /(?:\/ueben\/quiz|\/flashcards\/)/
const isHeaderKeyPoints = node => node.type===LessonKeyPoints || /heroStats|heroKeyPoints|heroFacts/.test(node.props.className||'')
function removeEmbeddedActions(node) {
  if (Array.isArray(node)) {
    const children = node.map(removeEmbeddedActions)
    return children.some((child, index) => child !== node[index]) ? children : node
  }
  if (!isValidElement(node)) return node
  if (assessmentHref.test(node.props.href || '')) return null
  const children = removeEmbeddedActions(node.props.children)
  return children === node.props.children ? node : cloneElement(node, undefined, children)
}

const cleanPanel = (nodes, unwrap = true) => Children.toArray(nodes).flatMap(node => {
  if (!isValidElement(node)) return [node]
  if (assessmentHref.test(node.props.href || '')) return []
  if (unwrap && node.props['data-legacy-section-read']) return []
  if (unwrap && (node.type==='button' && (first(node.props.children,e=>e.type==='h2') || /sectionHeader|cardHeader|readButton|sectionRead/.test(node.props.className||'') || String(node.props['aria-controls']||'').endsWith('-panel')) || node.type==='h2' && first(node.props.children,e=>e.type==='button'))) return []
  if (unwrap && (node.props.hidden !== undefined || /sectionBody|chapterBody/.test(node.props.className || ''))) return cleanPanel(node.props.children)
  return [removeEmbeddedActions(node)]
})

const chapterIcons = [
  ['summary', summaryPattern],
  ['case', /fallbeispiel|fallstud|fallatlas|lernfall|lernfälle|radiopaedia|\bcases?\b|\bfall\b|نمونهٔ بالینی|کیس/iu],
  ['warning', /fallstrick|pitfall|fehler|error|cave|artefakt|artifact|sicherheit|risiko|risk|هشدار|خطا/iu],
  ['complication', /komplika|complica|blutungsrisiko|masseneffekt|herniation|عوارض/iu],
  ['measure', /messung|messwerte|\bmessen\b|measurement|volumetr|ventrikelweite|aspects|اندازه‌گیری/iu],
  ['fracture', /fraktur|fracture|ruptur|riss|tear|bandkomplex|kreuzband|ligament|dislokation|شکستگی|پارگی/iu],
  ['tissue', /\bt2\b|diffusion|öd[eö]m|gewebe|morpholog|parenchym|komposition|composition|asymmetri|asymmetr|weichteil|endplattensignal|بافت/iu],
  ['perfusion', /perfusion|\blge\b|enhancement|kinetik|kinetics|mikrovaskul|microvascul|پرفیوژن/iu],
  ['lesion', /läsion|lesion|rundherd|rundherde|verkalkung|calcification|\bmass\b|thrombus|ضایعه/iu],
  ['ultrasound', /sonograph|ultrasound|ultraschall|doppler|سونوگرافی/iu],
  ['vessels', /angiogra|\bcta\b|\bmra\b|\bdsa\b|gefäßquelle|zirkulation|circulation|supraaortal|vaskuläre ringe|آنژیوگرافی/iu],
  ['scan', /bildgebung|bildanalyse|bildatlas|bildhinweis|röntgen|radiolog|imaging|sequenz|protokoll|protocol|\bdbt\b|\bcem\b|\bmrt\b|\bmri\b|\bcmr\b|\bhrct\b|\bct\b|\bcine\b|تصویربرداری/iu],
  ['criteria', /diagnos|kriter|criteri|klassifi|classifi|score|bi[ -]rads|pi[ -]rads|bewertung|merkmale|indikation|wann gilt|staging|تشخیص|معیار/iu],
  ['report', /befund|report|documentation|anmeldung|گزارش/iu],
  ['mechanism', /pathophys|pathomechan|ursach|ätiolog|aetiolog|mechanism|پاتوفیزیولوژی/iu],
  ['clinical', /klinik|klinisch|clinical|symptom|بالینی|علائم/iu],
  ['timeline', /verlauf|zeitlich|follow up|progression|سیر/iu],
  ['compare', /vergleich|versus|\bvs\b|compari|مقایسه/iu],
  ['anatomy', /anatom|normal|struktur|structure|variant|discoid|facetten|آناتومی|ساختار/iu],
  ['clinical', /phänotyp|phenotyp|takotsubo|spondylitis|scheuermann|instabil|belastung|bandscheiben|engstelle/iu],
  ['treatment', /therap|behandl|treat|management|درمان/iu],
]

function chapterIcon(id, label) {
  const topic = id.replace(/[-_]/g, ' ') + ' ' + text(label)
  return chapterIcons.find(([, pattern]) => pattern.test(topic))?.[0] || 'map'
}

export function LessonChapterIcon({ id, label }) {
  return <Icon name={chapterIcon(id, label)} />
}

function summaryItems(nodes, lang) {
  const pick=value=>typeof value==='string'?value:value?.[lang]||value?.de||''
  const rows=[]
  walk(nodes, node => {
    if (node.type===LessonTakeHome && node.props.points) {
      rows.push(...node.props.points.map(point=>({title:pick(point.title),detail:pick(point.detail)})))
      return false
    }
    if (Array.isArray(node.props.items) && node.props.items.every(item=>typeof item==='string'||item?.title && (item.detail||item.text))) { rows.push(...node.props.items.map(item=>typeof item==='string'?{title:item,detail:item}:{title:item.title,detail:item.detail||item.text}));return false }
    if (node.props.markdown) {
      const lines=node.props.markdown.split('\n').map(line=>line.replace(/^\s*(?:[-*]|\d+[.)])\s+/,'').replace(/\*\*/g,'').trim()).map(line=>line.replace(/^#+\s*/,''))
        .filter(line=>line && !/^(?:Take-Home Messages|Radyar Memory Box)$/i.test(line) && !line.startsWith('|'))
      rows.push(...lines.map(line=>({title:line,detail:line})));return false
    }
    if (node.type==='p') {const value=text(node.props.children);if(value)rows.push({title:value,detail:value});return false}
    if (node.type==='li') { const value=text(node.props.children); if(value) rows.push({title:value,detail:value}); return false }
    const heading=first(node.props.children,e=>e.type==='h3'||e.type==='h4')||first(node.props.children,e=>e.type==='strong'&&!/^\d+$/.test(text(e.props.children)))
    const paragraph=first(node.props.children, e=>e.type==='p')
    let headingCount=0;walk(node.props.children,e=>{if(['h3','h4'].includes(e.type))headingCount+=1})
    if (heading && paragraph && headingCount<=1 && ['article','div'].includes(node.type) && !first(node.props.children,e=>e.type==='article')) {
      const title=text(heading.props.children),detail=text(paragraph.props.children)
      if (title && detail) { rows.push({title,detail});return false }
    }
  })
  const unique=[...new Map(rows.map(row=>[`${row.title}|${row.detail}`,row])).values()]
  return unique
}

function Icon({name}) {
  const paths={
    summary:'M12 3l2.5 6 6.5 3-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-3z',
    case:'M3 7h18v13H3zM8 7V4h8v3M9 13h6m-3-3v6',
    scan:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5M8 12h8',
    criteria:'m4 7 2 2 3-4m-5 9 2 2 3-4m3-5h8m-8 7h8m-8 5h8',
    warning:'M12 3 2 20h20L12 3zm0 6v5m0 3h.01',
    report:'M5 4h10l4 4v13H5zM14 4v5h5M8 13h8m-8 4h6',
    anatomy:'M12 4v16m0-14c-3-3-7-2-8 1s1 6 4 5m4-6c3-3 7-2 8 1s-1 6-4 5M8 12v4m8-4v4',
    treatment:'M4 12h4l3-6 3 12 2-6h4',
    complication:'M11 3h2v7h7v3h-7v8h-2v-8H4v-3h7z',
    measure:'m3 16 13-13 5 5L8 21zM7 12l2 2m1-5 2 2m1-5 2 2',
    fracture:'M4 5l7 6-2 2 4 2-1 4m8-14-6 6 2 2-3 2',
    tissue:'m3 8 9-5 9 5-9 5zm0 4 9 5 9-5m-18 4 9 5 9-5',
    perfusion:'M3 16c3 0 4-10 8-10s4 10 10 10m-18 4h18',
    lesion:'M9 4c6-2 10 2 11 7s-2 9-7 9-10-2-9-8c0-4 2-7 5-8zM13 11h.01',
    ultrasound:'M9 3h6v5l-2 2h-2L9 8zM8 13l-2 5m10-5 2 5M12 13v8',
    vessels:'M12 21V10m0 4 6-6V3m-6 7L6 4m0 0H3m3 0V2',
    mechanism:'M6 4h12v5H6zm6 5v5m-6 0h12v6H6z',
    clinical:'M4 4v5a4 4 0 0 0 8 0V4m-4 9v3a4 4 0 0 0 8 0v-3m0 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0z',
    timeline:'M12 12V6m0 6 4 2m5-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
    compare:'M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4',
    infiltrative:'M5 5l3 3m0 0 3-3M8 8v5l-3 3m3-3 4 4 4-4m0 0 3 3m-3-3V8m0 0 3-3m-3 3-3-3',
    mucin:'M12 3c-2 4-6 8-6 12a6 6 0 0 0 12 0c0-4-4-8-6-12z',
    receptors:'M4 5l4 4m0-4L4 9m11-4 4 4m0-4-4 4m-5 5 4 4m0-4-4 4',
    inflammation:'M12 22c-4 0-7-3-7-7 0-3 2-5 4-7 0 2 1 3 2 4 0-3 2-7 4-10 0 4 4 8 4 13 0 4-3 7-7 7z',
    nipple:'M3 16c3-4 5-6 7-6l1-3h2l1 3c2 0 4 2 7 6M3 19h18',
    metaplasia:'M3 5h6v6H3zm12 8 4 7h-8zM12 6h6v4M7 14v4h2',
    map:'M4 5l5-2 6 2 5-2v16l-5 2-6-2-5 2zM9 3v16M15 5v16',
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]||paths.map}/></svg>
}

// A declarative bridge for preserved authored JSX, never a DOM rewrite. Chapters,
// questions and clinical figures remain React children inside the maintained shell.
export default function LegacyLessonMigration({children, lessonRoute, lessonId, lang='de', lessonSources, summaryFallback=[], summarySectionId, lessonRead=false, ...original}) {
  const c=COPY[lang]||COPY.de
  const header=first(children,node=>node.type==='header')
  const heading=first(header?.props.children||children,node=>node.type==='h1'||node.type===LessonHero)
  const title=heading?.props.title||heading?.props.children||lessonRoute.split('/').at(-1)
  const chapters=[],sources=[],auxiliary=[],footers=[],retainedIntro=[],readControls=[]
  const ids=new Set()
  walk(children,node=>{
    if (node.props.role==='dialog' || /lightbox|imageModal/.test(node.props.className||'')) { auxiliary.push(node);return false }
    if(node.props.migrationReadControl || Object.hasOwn(node.props,'data-migration-read-control') || /readControl|readBar/.test(node.props.className||'')) {if(!readControls.length)readControls.push(node);return false}
    if(/visualIntro|pillarLab|questionLab/.test(node.props.className||'')) {retainedIntro.push(node);return false}
    if(node.type==='section' && /source|reference|further-reading/i.test(node.props['aria-labelledby']||'')) {footers.push(node);return false}
    if(isLessonPdfLink(node.props.href)) return false
    if(/^https?:/.test(node.props.href||'')) {footers.push(node);return false}
    if(node.type==='p' && first(node.props.children,e=>/^https?:/.test(e.props.href||''))) {footers.push(node);return false}
    if(node.type==='details' && /source|reference/i.test(node.props.className||'')) {footers.push(node);return false}
    if(node.type==='footer') {footers.push(node);return false}
    if (node.type==='header' || node.type==='aside') return false
    const id=node.props.id||node.props.section?.id
    const custom=Boolean(node.props.migrationChapter)
    const native=node.type==='section' && id && first(node.props.children,e=>e.type==='button' || e.type==='h2')
    if (!custom && !native) return
    if (!id || ids.has(id)) return false
    ids.add(id)
    const localHeading=first(node.props.children,e=>e.type==='h2'||e.type==='strong')
    const label=node.props.title||node.props.section?.title||localHeading?.props.children||id
    const body=cleanPanel(node.props.children,!custom)
    const chapter={id,label,icon:node.props.migrationIcon||chapterIcon(id,label),body:<>{node.props.lead?<p>{node.props.lead}</p>:null}{body}</>,summaryBody:body}
    if (sourcePattern.test(id)) {
      sources.push({id, body: <>{node.props.lead && <p>{node.props.lead}</p>}{Children.toArray(body).filter(child => child.type !== 'h2')}</>})
    } else chapters.push(chapter)
    return false
  })
  // Compact lessons without accordion components provide explicit section blocks.
  if(!chapters.length) {
    walk(children,node=>{
      if(node.type!=='section')return
      const heading=first(node.props.children,e=>e.type==='h2')
      const label=heading?.props.children||title
      chapters.push({id:`content-${chapters.length+1}`,label,icon:chapterIcon(node.props.id||'',label),body:cleanPanel(node.props.children,false)});return false
    })
  }
  const summary=chapters.find(chapter=>chapter.id===summarySectionId||summaryPattern.test(chapter.id+' '+text(chapter.label)))
  const content=chapters.filter(chapter=>chapter!==summary)
  const summaryId=summary?.id||'takehome'
  let points=summaryFallback.length?summaryFallback:summaryItems(summary?.summaryBody||summary?.body,lang)
  const summaryExtras=[]
  const pointText=points.map(point=>text(point.title)+' '+text(point.detail)).join(' ')
  walk(summary?.body,node=>{if(['h3','h4','p'].includes(node.type)){const value=text(node.props.children);if(value&&!pointText.includes(value))summaryExtras.push(node);return false}})
  const headerIntro=[...retainedIntro]
  const preserveHeader = nodes => Children.forEach(nodes,node=>{
    if(!isValidElement(node))return
    if(isHeaderKeyPoints(node))return
    if(node.type===LessonHero) {if(node.props.visual&&node.props.visualCaption)headerIntro.push(<figure className={styles.retainedDiagram} key="authored-header-diagram">{node.props.visual}<figcaption>{node.props.visualCaption}</figcaption></figure>);return}
    if(node.type==='h1'||node.type==='nav'||node.type==='button'||/breadcrumb|sourceBadge|eyebrow/.test(node.props.className||''))return
    if(node.props.href) {if(!/\/ueben\/quiz|\/flashcards\/|^\/$|^\/lernen(?:\/|$)/.test(node.props.href))headerIntro.push(node);return}
    const hasTitle=first(node.props.children,e=>e.type==='h1'||e.type===LessonHero)
    if(!hasTitle&&!first(node.props.children,isHeaderKeyPoints)&&(node.type==='aside'||node.type==='article'||first(node.props.children,e=>e.type==='h3')&&first(node.props.children,e=>e.type==='p'))) {headerIntro.push(removeEmbeddedActions(node));return}
    if(node.type==='p'){headerIntro.push(node);return}
    preserveHeader(node.props.children)
  })
  preserveHeader(header?.props.children)
  const actionNodes=[]
  walk(children,node=>{if(node.props.href && /(?:\/ueben\/quiz|\/flashcards\/)/.test(node.props.href))actionNodes.push(node)})
  const quiz=actionNodes.find(node=>node.props.href.includes('/ueben/quiz'))
  const cards=actionNodes.find(node=>node.props.href.includes('/flashcards/'))
  const region=lessonRoute.split('/')[1]
  const regionLabel=REGIONS[region]?.[lang]||REGIONS[region]?.de||region
  const regionCourse=region==='lunge'?'thorax':region==='gefaesse'?'gefaesse-ir':region
  const locale=href=>`${href}${href.includes('?')?'&':'?'}lang=${lang}`
  const globalRead=first(readControls,node=>node.props.migrationReadControl||Object.hasOwn(node.props,'data-migration-read-control')||node.props.isRead!==undefined)
  const serverRead=Boolean(globalRead?.props.isRead||lessonRead)
  // Headings can contain styled React fragments; navigation needs a text label
  // because the shared shell also uses it in the accessible button name.
  const sections=[...content.map(({id,label,icon})=>({id,label:text(label),icon})),{id:summaryId,label:c.takeHome,icon:'summary',emphasis:true}]
  const credits = lessonSources || footers.length || sources.length ? <>
    {lessonSources}
    {footers.map((footer, index) => {
      if (!['footer', 'section', 'details'].includes(footer.type)) return <div key={index}>{footer}</div>
      return <div key={index}>{Children.toArray(footer.props.children).filter(child => !['summary', 'h2', 'h3'].includes(child.type))}</div>
    })}
    {sources.map(source => <div key={source.id}>{source.body}</div>)}
  </> : null
  return <StandardLessonShell restriction={original.restriction} sources={credits} lessonRead={serverRead} lessonId={lessonId||lessonRoute} heroLessonId={lessonRoute} lang={lang} title={title} author="Dr. Zia" heroImageAlt={text(title)} syncHashNavigation
    breadcrumbs={[{label:'RadYar',href:locale('/')},{label:regionLabel,href:locale(`/lernen/${regionCourse}`)},{label:text(title)}]}
    sections={sections} labels={c} renderIcon={name=><Icon name={name}/>} actions={{mcq:quiz?{href:quiz.props.href,label:text(quiz.props.children)||c.quiz}:null,flashcards:cards?{href:cards.props.href,label:text(cards.props.children)||c.cards}:null}}
    theme={{backgroundImage:'/andarun-galaxy-v3.png',accent:'#417e89',accentStrong:'#24515b',accentSoft:'#e4f1f1',secondary:'#bb8a5b',secondaryStrong:'#785032',heroBase:'#122630'}}>
    {content.map((chapter,index)=><LessonSection key={chapter.id} id={chapter.id} title={chapter.label} icon={chapter.icon}><div className={styles.content} data-reading-prose="">{index===0&&headerIntro.length?<div className={styles.intro}>{headerIntro}</div>:null}{chapter.body}</div></LessonSection>)}
    <LessonSection id={summaryId} title={c.takeHome} icon="summary">{summaryExtras.length?<div className={styles.summaryPrelude}>{summaryExtras}</div>:null}{points.length?<div data-migration-summary-rules={points.length}><TakeHomeList items={points}/></div>:null}{summary&&!points.length?<div className={styles.content}>{summary.body}</div>:null}</LessonSection>
    {auxiliary}
  </StandardLessonShell>
}
