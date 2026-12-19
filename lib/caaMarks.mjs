export const colors = ['amber', 'mint', 'sky', 'rose', 'violet']
export const styles = ['highlight', 'solid', 'double', 'dotted', 'wavy']
const chapters = ['grundlagen', 'klinik', 'ct-edinburgh', 'mrt-diagnostik', 'differenzial', 'fallbeispiele', 'takehome']
const short = (v, max) => typeof v === 'string' && v.length <= max && !v.includes('\0')
const index = n => Number.isInteger(n) && n >= 0 && n < 10000

const fraction = n => Number.isFinite(n) && n>=0 && n<=1

function validPoint(a) {
  return ['chapter','section','block','figure','margin'].includes(a.surface) && index(a.block)
    && fraction(a.x) && fraction(a.y) && fraction(a.chapterX) && fraction(a.chapterY)
    && short(a.heading,180) && short(a.visual,90) && short(a.tool,50)
    && Array.isArray(a.tabs) && a.tabs.length<=3 && a.tabs.every(index)
}

function validAnchor(a) {
  return a && short(a.quote, 3000) && a.quote.trim() && short(a.before, 40) && short(a.after, 40)
    && short(a.heading, 180) && short(a.tool, 50) && short(a.visual, 90)
    && index(a.block) && index(a.offset) && Array.isArray(a.tabs) && a.tabs.length <= 3 && a.tabs.every(index)
}

export function parseMark(method, data) {
  if (!data || typeof data !== 'object') return null
  const { id, revision, style, note, color, chapter, anchors } = data
  if (method !== 'POST') {
    if (!short(id,36) || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)
        || !Number.isSafeInteger(revision) || revision < 1) return null
    if (method === 'DELETE') return { id, revision }
  }
  if (!styles.includes(style) || !colors.includes(color) || !short(note, 1500)) return null
  if (method === 'PATCH') return { id, revision, style, color, note }
  if (!chapters.includes(chapter) || !Array.isArray(anchors)) return null
  if (anchors.length===1 && anchors[0]?.type==='point') {
    const a = anchors[0]
    if (!note.trim() || !validPoint(a)) return null
    const {surface,block,x,y,chapterX,chapterY,heading,visual,tool,tabs} = a
    return {chapter,style,color,note,anchors:[{type:'point',surface,block,x,y,chapterX,chapterY,heading,visual,tool,tabs}]}
  }
  if (!anchors.length || anchors.length > 24 || anchors.some(a=>a?.type!=null) ||
      !anchors.every(validAnchor) || anchors.reduce((n,a)=>n+a.quote.length,0)>3000) return null
  return { chapter, style, color, note, anchors: anchors.map(({quote,before,after,heading,tool,visual,block,offset,tabs}) =>
    ({quote,before,after,heading,tool,visual,block,offset,tabs})) }
}

// Reverse only the last saved revision. Recreating a deleted note gets a new
// identity, while undoing an edit must retain the latest revision for conflict checks.
export function undoRequest(kind, saved, before) {
  const {id, revision} = saved
  if (kind === 'add') return {method:'DELETE', body:{id,revision}}
  if (kind === 'edit') {
    const {color,style,note} = before
    return {method:'PATCH', body:{id,revision,color,style,note}}
  }
  if (kind === 'delete') {
    const {chapter,anchors,color,style,note} = saved
    return {method:'POST', body:{chapter,anchors,color,style,note}}
  }
  throw new Error('Unknown annotation action')
}

// Reattach by text and context, never by screen coordinates or by a stale offset alone.
export function locate(anchor, blocks) {
  const { quote, before, after, tool, tabs } = anchor
  if (!quote) return null
  let best = null, tie = false
  for (const block of blocks) {
    if (tool !== block.tool || tabs.join() !== block.tabs.join()) continue
    let at = block.text.indexOf(quote)
    while (at !== -1) {
      const left = block.text.slice(0,at)
      const right = block.text.slice(at+quote.length)
      const score = (before ? left.endsWith(before) : !left) * 4 +
        (after ? right.startsWith(after) : !right) * 4 +
        (block.block === anchor.block ? 2 : 0) + (at === anchor.offset ? 1 : 0)
      if (!best || score > best.score) { best = { block, at, score }; tie = false }
      else if (score === best.score) tie = true
      at = block.text.indexOf(quote, at + quote.length)
    }
  }
  return !best || tie || (quote.length < 8 && best.score < 4) ? null : best
}

// Compare live ranges, not just quotes. A repeated word in another paragraph,
// chapter or tab must not erase the first occurrence.
export function matchingMark(selection, marks, blocks) {
  const candidates = marks.filter(mark => mark.chapter === selection.chapter)
  for (const mark of candidates) {
    if (mark.anchors.length !== selection.anchors.length) continue
    const same = mark.anchors.every((anchor,i) => {
      const picked = selection.anchors[i]
      if (anchor.quote !== picked.quote || anchor.tool !== picked.tool || anchor.tabs.join() !== picked.tabs.join()) return false
      const hit = locate(anchor, blocks)
      return hit?.block.block === picked.block && hit.at === picked.offset
    })
    if (same) return mark
  }
  return null
}
