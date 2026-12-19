// One snapshot per signed-in account and language. rows holds the last known
// server state. pending overlays local edits, including tombstones, until ACK.
export const emptyBook = () => ({rows:{},pending:{},checked:0,version:0})

export function visibleMarks(book) {
  const merged = {...book.rows}
  for (const [id,p] of Object.entries(book.pending)) {
    if (p.value) merged[id] = p.value
    else delete merged[id]
  }
  return Object.values(merged)
}

export function stageMark(book,mark,remove=false) {
  const id = mark.id
  const p = book.pending[id] ||= {}
  p.value = remove ? null : mark
  p.token = crypto.randomUUID()
  // Adding and undoing before the debounce expires never reaches the network.
  if (!p.sent && !book.rows[id] && remove) delete book.pending[id]
  book.version++
}

// Persist the exact transmitted revision before fetching. On a lost response
// replay this first, then rebase any newer local changes on the returned revision.
export function prepareBatch(book) {
  const batch = []
  let bytes = 2
  for (const [id,p] of Object.entries(book.pending)) {
    const row = p.sent?.row || {...(p.value || {deleted:true}),id,revision:book.rows[id]?.revision || 0}
    bytes += new TextEncoder().encode(JSON.stringify(row)).length+1
    if (batch.length && bytes>48000) break
    p.sent ||= {token:p.token,row}
    batch.push(p.sent)
    if (batch.length===40) break
  }
  return batch
}

export function acknowledge(book,batch,answers) {
  const receipts = new Map(answers.map(a=>[a.id,a]))
  let conflict = false
  for (const {token,row} of batch) {
    const {id} = row
    const p = book.pending[id], ack = receipts.get(id)
    if (!p || p.sent?.token!==token || !ack) continue
    if ('conflict' in ack) {
      // Preserve both authors' work. A stale deletion never removes a newer edit.
      conflict = true
      if (ack.conflict) book.rows[id] = ack.conflict
      else delete book.rows[id]
      if (p.value) stageMark(book,{...p.value,id:crypto.randomUUID(),revision:0})
      delete book.pending[id]
    } else {
      if (ack.revision) book.rows[id] = {...row,revision:ack.revision}
      else delete book.rows[id]
      if (p.token===token || (!p.value && !ack.revision)) delete book.pending[id]
      else delete p.sent
    }
    book.version++
  }
  return conflict
}

export function mergeRemote(book,rows,version) {
  if (version!==book.version) return false
  const fresh = Object.fromEntries(rows.map(row=>[row.id,row]))
  for (const id of Object.keys(book.pending)) {
    if (book.rows[id]) fresh[id] = book.rows[id]
    else delete fresh[id]
  }
  book.rows = fresh
  book.checked = Date.now()
  book.version++
  return true
}
