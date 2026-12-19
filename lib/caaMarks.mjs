import { validDrawing, validCloudBox } from './caaDrawing.mjs'
export const metals = ['gold','silver','copper','roseGold','titanium']
export const colors = ['amber', 'mint', 'sky', 'rose', 'violet','coral','lime','turquoise','indigo','ruby',...metals]
export const styles = ['highlight', 'solid', 'double', 'dotted', 'wavy']
const caaChapters = ['grundlagen', 'klinik', 'ct-edinburgh', 'mrt-diagnostik', 'differenzial', 'fallbeispiele', 'takehome']
const short = (v, max) => typeof v === 'string' && v.length <= max && !v.includes('\0')
const index = n => Number.isInteger(n) && n >= 0 && n < 10000

const fraction = n => Number.isFinite(n) && n>=0 && n<=1

// Keep the source (quote or image slice) immutable when moving the paper.
function validPlacement(p) {
  return p && Number.isFinite(p.dx) && Math.abs(p.dx)<=10000 &&
    Number.isFinite(p.dy) && Math.abs(p.dy)<=100000
}

export function placeNote(anchors, placement) {
  const [{placement:previous, ...source}, ...rest] = anchors
  if (placement) source.placement = {dx:placement.dx,dy:placement.dy}
  return [source,...rest]
}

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

export function parseMark(method, data, chapters = caaChapters) {
  if (!data || typeof data !== 'object') return null
  const { id, revision, style, note, color, chapter, anchors } = data
  if (method !== 'POST') {
    if (!short(id,36) || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)
        || !Number.isSafeInteger(revision) || revision < 1) return null
    if (method === 'DELETE') return { id, revision }
    if (method==='PATCH' && 'placement' in data) {
      const p = data.placement
      if (p!==null && !validPlacement(p)) return null
      return {id,revision,placement:p && {dx:p.dx,dy:p.dy}}
    }
  }
  if (!styles.includes(style) || !colors.includes(color) || !short(note, 1500)) return null
  if (method === 'PATCH') return { id, revision, style, color, note }
  if (!chapters.includes(chapter) || !Array.isArray(anchors)) return null
  const placement = anchors[0]?.placement
  if (anchors.length===1 && anchors[0]?.type==='drawing') {
    const a = anchors[0]
    if (note || !validPoint(a) || !validDrawing(a)) return null
    const {surface,block,x,y,chapterX,chapterY,heading,visual,tool,tabs,kind,points,size} = a
    const anchor = {type:'drawing',surface,block,x,y,chapterX,chapterY,heading,visual,tool,tabs,kind,points,size}
    if (placement!==undefined) {
      if (kind!=='cloud' || !validCloudBox(placement)) return null
      const {dx,dy,w,h} = placement
      anchor.placement = {dx,dy,w,h}
    }
    return {chapter,style,color,note,anchors:[anchor]}
  }
  if (placement!==undefined && !validPlacement(placement)) return null
  if (anchors.length===1 && anchors[0]?.type==='point') {
    const a = anchors[0]
    if (!note.trim() || !validPoint(a)) return null
    const {surface,block,x,y,chapterX,chapterY,heading,visual,tool,tabs} = a
    return {chapter,style,color,note,anchors:placeNote([{type:'point',surface,block,x,y,chapterX,chapterY,heading,visual,tool,tabs}],placement)}
  }
  if (!anchors.length || anchors.length > 24 || anchors.some(a=>a?.type!=null) ||
      !anchors.every(validAnchor) || anchors.reduce((n,a)=>n+a.quote.length,0)>3000) return null
  return { chapter, style, color, note, anchors: placeNote(anchors.map(({quote,before,after,heading,tool,visual,block,offset,tabs}) =>
    ({quote,before,after,heading,tool,visual,block,offset,tabs})),placement) }
}

// Reverse only the last saved revision. Recreating a deleted note gets a new
// identity, while undoing an edit must retain the latest revision for conflict checks.
export function undoRequest(kind, saved, before) {
  const {id, revision} = saved
  if (kind === 'add') return {method:'DELETE', body:{id,revision}}
  if (kind === 'move') return {method:'PATCH', body:{id,revision,placement:before.anchors[0].placement ?? null}}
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

// revision zero denotes a client-generated UUID that has never been synced.
export function parseBatch(rows, chapters = caaChapters) {
  if (!Array.isArray(rows) || !rows.length || rows.length>40) return null
  const ids = new Set(), batch = []
  for (const row of rows) {
    const {id,revision,deleted} = row || {}
    if (!parseMark('DELETE',{id,revision:revision===0?1:revision}) ||
        revision>=2147483647 || ids.has(id.toLowerCase())) return null
    ids.add(id.toLowerCase())
    const body = deleted===true && revision>0 ? {deleted:true} : parseMark('POST',row,chapters)
    if (!body) return null
    batch.push({...body,id,revision})
  }
  return batch
}
