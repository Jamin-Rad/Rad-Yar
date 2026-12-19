import {useCallback, useEffect, useRef, useState} from 'react'
import {emptyBookCheckedAt, READ_FRESH_MS} from '@/utils/readStatus'
import {emptyBook, visibleMarks, stageMark, prepareBatch, acknowledge, mergeRemote} from '@/lib/caaQueue.mjs'

let db
function openStore() {
  if (!db) db = new Promise((resolve,reject)=>{
    const req = indexedDB.open('radyar-reader',1)
    req.onupgradeneeded = ()=>req.result.createObjectStore('books')
    req.onsuccess = ()=>resolve(req.result)
    req.onerror = ()=>reject(req.error)
  })
  return db
}

// Read and modify inside one transaction so another tab cannot overwrite a
// queued edit between a read and a write. No transaction spans a network call.
async function transact(key,update) {
  const store = await openStore()
  return new Promise((resolve,reject)=>{
    const tx = store.transaction('books',update?'readwrite':'readonly')
    const books = tx.objectStore('books')
    const req = books.get(key)
    let book,result
    req.onsuccess = ()=>{
      book = req.result || emptyBook()
      if (update) {
        result = update(book)
        books.put(book,key)
      }
    }
    tx.oncomplete = ()=>resolve({book,result})
    tx.onabort = ()=>reject(tx.error)
  })
}

export default function useMarkBook(userId,lessonId,lang,notice,t,dispatch) {
  const api = useRef()
  const [marks,setMarks] = useState([])
  const [status,setStatus] = useState('loading')
  const [pending,setPending] = useState(false)
  const [paused,setPaused] = useState(false)
  useEffect(()=>{
    const key = lessonId+':'+userId+':'+lang
    const url = '/api/progress/caa-marks?'+new URLSearchParams({lang,lesson:lessonId})
    const channel = typeof BroadcastChannel==='function' ? new BroadcastChannel(key) : null
    let book = emptyBook(), live = true, volatile = false, chain = Promise.resolve()
    let timer, retry, writing = false, reading = false, delay = 3000, firstEdit = 0
    const hasWork = ()=>Object.keys(book.pending).length>0
    function transaction(update,render=true) {
      chain = chain.then(async()=>{
        let snapshot
        if (!volatile) {
          try { snapshot = await transact(key,update) }
          catch { volatile = true; if (live) notice(t.memory) }
        }
        if (!snapshot) snapshot = {book,result:update?.(book)}
        book = snapshot.book
        if (live && render) {
          setMarks(visibleMarks(book))
          setPending(hasWork())
          if (book.checked || hasWork()) setStatus('ready')
        }
        return snapshot.result
      })
      return chain
    }
    async function request(rows,closing=false) {
      const response = await fetch(url,{
        method:rows?'PUT':'GET',cache:'no-store',keepalive:closing,
        headers:{'X-Radyar-User-Id':userId,'Content-Type':'application/json'},
        body:rows && JSON.stringify(rows)
      })
      if (!response.ok) throw new Error(String(response.status))
      return response.json()
    }
    function failed(e) {
      if (!live) return
      if (!book.checked && !hasWork()) setStatus(e.message==='401'?'login':'offline')
      if (hasWork()) setPaused(true)
      if (e.message==='401') { notice(t.login);return }
      if (!navigator.onLine || !hasWork() || /^4(?!29)/.test(e.message)) return
      clearTimeout(retry)
      retry = setTimeout(()=>flush(),delay)
      delay = Math.min(delay*2,120000)
    }
    async function refresh(force=false) {
      await chain
      if (!live || reading || writing) return
      if (hasWork()) return flush()
      if (!force && Date.now()-book.checked<READ_FRESH_MS) return
      const version = book.version
      reading = true
      try {
        // Never clear a locally populated book from a cached negative lookup.
        // Keep the index timestamp so navigating cannot extend its freshness.
        if (!force && !Object.keys(book.rows).length) {
          const checked = await emptyBookCheckedAt(userId,lessonId,lang)
          if (!live || book.version!==version) return
          if (checked) {
            await transaction(b=>{
              if (b.version===version && !Object.keys(b.rows).length) b.checked = checked
            })
            return
          }
        }
        const rows = await request()
        const previous = book.rows
        const merged = await transaction(b=>mergeRemote(b,rows,version))
        if (live && merged && book.checked && Object.values(previous).some(
          row=>row.revision!==book.rows[row.id]?.revision)) dispatch({type:'clear'})
      } catch(e) { failed(e) }
      finally { reading = false }
    }
    async function flush(closing=false) {
      await chain
      if (writing || !hasWork()) return
      if (!navigator.onLine) { if(live) setPaused(true);return }
      clearTimeout(timer)
      clearTimeout(retry)
      retry = null
      firstEdit = 0
      writing = true
      let success = false
      try {
        const batch = await transaction(prepareBatch,false)
        if (!batch.length) { await transaction();return }
        const answers = await request(batch.map(change=>change.row),closing)
        const conflict = await transaction(b=>acknowledge(b,batch,answers))
        success = true
        delay = 3000
        if (live) {
          setPaused(false)
          if (conflict) {dispatch({type:'clear'});notice(t.conflict)}
          channel?.postMessage('changed')
        }
      } catch(e) { failed(e) }
      finally {
        writing = false
        if (success && hasWork()) schedule(300)
        else if (success && !book.checked) refresh()
      }
    }
    function schedule(ms) {
      clearTimeout(timer)
      timer = setTimeout(()=>flush(),ms)
    }
    function commit(mark,remove) {
      transaction(b=>{
        for (const item of Array.isArray(mark)?mark:[mark]) stageMark(b,item,remove)
      }).then(()=>{
        if (!live || document.hidden) return flush(true)
        if (!hasWork()) { setPaused(false);clearTimeout(timer);return }
        if (!navigator.onLine) {setPaused(true);return}
        firstEdit ||= Date.now()
        schedule(volatile ? 0 : Math.min(1500,6000-(Date.now()-firstEdit)))
      })
    }
    function focus() { if (!document.hidden && !retry && !hasWork()) refresh() }
    function online() { clearTimeout(retry);retry=null;refresh(true) }
    function hide() { flush(true) }
    function visibility() { if (document.hidden) hide();else focus() }
    api.current = {commit,reload:online}
    if (channel) channel.onmessage = async()=>{
      const previous = book.rows
      await transaction()
      if (live && Object.values(previous).some(row=>row.revision!==book.rows[row.id]?.revision))
        dispatch({type:'clear'})
    }
    transaction().then(()=>refresh())
    window.addEventListener('focus',focus)
    window.addEventListener('online',online)
    window.addEventListener('pagehide',hide)
    document.addEventListener('visibilitychange',visibility)
    return ()=>{
      live = false
      channel?.close()
      clearTimeout(timer)
      clearTimeout(retry)
      window.removeEventListener('focus',focus)
      window.removeEventListener('online',online)
      window.removeEventListener('pagehide',hide)
      document.removeEventListener('visibilitychange',visibility)
      hide()
    }
  },[userId,lessonId,lang,t,notice,dispatch])
  const commit = useCallback((...args)=>api.current.commit(...args),[])
  return {marks,status,paused:paused&&pending,pending,load:()=>api.current.reload(),commit}
}
