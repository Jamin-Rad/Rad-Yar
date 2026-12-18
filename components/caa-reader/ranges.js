import { locate, matchingMark } from '@/lib/caaMarks.mjs'

const blockSelector = 'p,li,dt,dd,td,th,h2,h3,h4,h5,figcaption,blockquote,[data-annotation-text]'
const excluded = 'button,input,textarea,select,script,style,svg,footer,a,summary,[hidden],[aria-hidden="true"],[data-lesson-print-case-credit]'
const panel = '[role="tabpanel"]'

function tabsFor(element) {
  const tabs = []
  for (let node = element.closest(panel); node; node = node.parentElement.closest(panel)) {
    const tab = document.getElementById(node.getAttribute('aria-labelledby'))
    if (tab) tabs.unshift([...tab.parentElement.children].indexOf(tab))
  }
  return tabs
}

function visualFor(element) {
  const group = element.closest(panel)
  if (group?.dataset.caseId) return 'case:' + group.dataset.caseId + ':' + (group.querySelector('input[type="range"]')?.value || '0')
  if (!group && element.closest('[data-learning-tool="vessel"]')) return 'vessel:2'
  if (!group && element.closest('[aria-labelledby="caa-pathology-heading"]') && !element.closest('aside')) return 'vessel:1'
  const section = element.closest('section')
  const area = element.closest('figure') || (group?.contains(section) ? section : group)
  if (!area) return ''
  const figures = area.matches('figure') ? [area] : [...area.querySelectorAll('figure')].filter(f => !f.closest('[hidden]'))
  if (group?.id === 'ct-examples-panel') return 'ct:' + tabsFor(element).at(-1)
  return figures.map(({dataset:d}) => {
    if (d.comparison) return 'comparison:wmh'
    if (d.concept) return 'concept:' + d.concept
    if (d.pattern) return 'brain:' + d.pattern
    if (d.wmMri) return 'wm:' + d.wmMri
    if (d.vesselStage) return 'vessel:' + d.vesselStage
    if (d.tfneStage) return 'tfne:' + d.tfneStage
    return ''
  }).filter(Boolean).join(',')
}

function headingFor(element) {
  const term = element.closest('dd')?.previousElementSibling
  const figure = element.closest('figure')
  const area = figure?.querySelector('h4') ? figure : element.closest('[role="tabpanel"],[data-learning-tool],section')
  const title = !area?.hasAttribute('data-lesson-chapter') &&
    [...(area?.querySelectorAll('h5,h4,h3') || [])].find(h => h.getClientRects().length)
  const label = area && document.getElementById(area.getAttribute('aria-labelledby'))
  return (term || title || label)?.textContent.trim().slice(0,180) || ''
}

// A block may include inline emphasis, numbers or bdi. Keep a map back to the real
// text nodes, without changing React's markup or inserting user-supplied HTML.
export function readBlocks(chapter) {
  const elements = new Map([...chapter.querySelectorAll(blockSelector)].map((el,i) => [el,i]))
  const map = new Map()
  const walker = document.createTreeWalker(chapter, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement
    const el = parent.closest(blockSelector)
    if (!el || parent.closest(excluded) || !chapter.contains(el) || !el.getClientRects().length) continue
    if (!map.has(el)) map.set(el, {
      el, block: elements.get(el), nodes: [], text: '', tabs: tabsFor(el),
      tool: (el.closest(panel) || el).closest('[data-learning-tool]')?.dataset.learningTool || '',
    })
    const block = map.get(el)
    block.nodes.push({node, start:block.text.length})
    block.text += node.data
  }
  return [...map.values()]
}

export function selectionMark(root, range, marks) {
  const chapter = range.startContainer.parentElement?.closest('[data-lesson-chapter]')
  if (!chapter || !root.contains(chapter) || !chapter.contains(range.endContainer)) return null
  const anchors = []
  const blocks = readBlocks(chapter)
  for (const b of blocks) {
    const selected = b.nodes.filter(({node}) => range.intersectsNode(node))
    if (!selected.length) continue
    const first = selected[0], last = selected.at(-1)
    let offset = first.start + (first.node === range.startContainer ? range.startOffset : 0)
    const end = last.start + (last.node === range.endContainer ? range.endOffset : last.node.length)
    const raw = b.text.slice(offset,end)
    const quote = raw.trim()
    if (!quote) continue
    offset += raw.length - raw.trimStart().length
    anchors.push({ quote, offset, block:b.block, tool:b.tool, tabs:b.tabs,
      before:b.text.slice(Math.max(0,offset-40),offset), after:b.text.slice(offset+quote.length,offset+quote.length+40),
      heading:headingFor(b.el), visual:visualFor(b.el) })
  }
  if (!anchors.length) return null
  const mark = {chapter:chapter.id, anchors}
  return matchingMark(mark,marks,blocks) || mark
}

export function rectsFor(anchor, blocks) {
  const hit = locate(anchor, blocks)
  if (!hit) return []
  const end = hit.at + anchor.quote.length
  const rects = []
  for (const {node,start} of hit.block.nodes) {
    if (start >= end || start + node.length <= hit.at) continue
    const range = document.createRange()
    range.setStart(node, Math.max(0,hit.at-start))
    range.setEnd(node, Math.min(node.length,end-start))
    for (const rect of range.getClientRects()) {
      if (rect.width && rect.height) rects.push({
        left:rect.left, top:rect.top, width:rect.width, height:rect.height,
      })
    }
  }
  if (rects.length) {
    const bounds = hit.block.el.getBoundingClientRect()
    rects[0].margin = getComputedStyle(hit.block.el).direction === 'rtl' ? bounds.right : bounds.left
  }
  return rects
}

const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
export async function reveal(root, mark) {
  await frame()
  const chapter = document.getElementById(mark.chapter)
  if (!chapter || !root.contains(chapter)) return false
  const a = mark.anchors[0]
  const tools = a.tool === 'tfne' ? ['acute','tfne'] : [a.tool]
  for (const [level,tab] of a.tabs.entries()) {
    const tool = [...chapter.querySelectorAll('[data-learning-tool]')].find(t => t.dataset.learningTool === tools[level])
    const button = tool?.querySelector('[role="tablist"]')?.querySelectorAll('[role="tab"]')[tab]
    if (button && button.getAttribute('aria-selected') !== 'true') {
      button.click()
      await frame()
    }
  }
  for (const details of chapter.querySelectorAll('details')) {
    if (details.textContent.includes(a.quote)) details.open = true
  }
  for (const button of chapter.querySelectorAll('button[aria-expanded="false"]')) {
    const id = button.getAttribute('aria-controls')
    if (id?.startsWith('caa-take-home') && document.getElementById(id)?.textContent.includes(a.quote)) button.click()
  }
  await frame()
  const hit = locate(a, readBlocks(chapter))
  const target = hit?.block.el || chapter
  target.scrollIntoView({block:'center', behavior:'instant'})
  if (hit && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    target.animate([{backgroundColor:'var(--lesson-accent-soft)'},{backgroundColor:'transparent'}],{duration:1200})
  return !!hit
}
