import { NextResponse } from 'next/server'
import { requireAndarunSession } from '@/lib/andarunPasswordAuth'
import { supabaseAdmin } from '@/lib/supabase/server'
import { readFinanceState, writeFinanceState, financeConflict } from '@/utils/financeState'
import { collections, cloudView, sameCloud, validBackup } from '@/utils/mobileLedger'

export async function POST(request) {
  const access = await requireAndarunSession()
  if (access.error) return NextResponse.json({error: access.error}, {status: access.status})
  try {
    const {area, changes} = await request.json()
    if (!['budget','friends'].includes(area) || !Array.isArray(changes) || !changes.length)
      return NextResponse.json({error:'Invalid batch'}, {status:400})
    const safe = id => typeof id === 'string' && !!id && !Object.hasOwn(Object.prototype,id) && id !== 'prototype'
    if (changes.some(({k,id,before,after}) => !collections.includes(k) || (k==='friendRows') !== (area==='friends') || !safe(id) || ![before,after].every(r=>r===null || r?.id===id && (!r.owner || safe(r.owner)))))
      return NextResponse.json({error:'Invalid change'}, {status:400})
    const [b,f] = await Promise.all(['budget','friends'].map(k=>readFinanceState(supabaseAdmin,k)))
    const budget = {store:b.state, categories:b.row?.categories||[], recurring:b.row?.recurring||[]}
    const friends = {state:f.state}
    const view = cloudView(budget,friends)
    const merged = structuredClone(view.data)
    const conflicts = []
    const writes = []
    for (const op of changes) {
      const {k,id,before,after} = op
      const list = merged[k], index = list.findIndex(r=>r.id===id), current = list[index]??null
      if (sameCloud(current,after) || op.ensure && k==="categories" && current && before===null) continue
      if (!sameCloud(current,before)) conflicts.push(op)
      if (after===null) list.splice(index,1)
      else if (index<0) list.push(after)
      else list[index]=after
      writes.push(op)
    }
    if (!validBackup(merged)) throw financeConflict()
    for(const {k,id,after} of writes) view.write(k,after,id,merged)
    const result=cloudView(budget,{state:view.fs}).data
    if (!validBackup(result)) throw financeConflict()
    const record=(data,k,id)=>data[k].find(r=>r.id===id)??null
    for(const {k,id} of conflicts)
      if (!sameCloud(record(result,k,id),record(view.data,k,id))) throw financeConflict()
    if (writes.length > conflicts.length) {
      if(area==='budget') await writeFinanceState(supabaseAdmin,b,{store:budget.store,categories:budget.categories,recurring:budget.recurring})
      else await writeFinanceState(supabaseAdmin,f,{[f.field]:view.fs})
    }
    return NextResponse.json({ok:true,ack:changes.map(({k,id})=>({k,id,value:record(result,k,id)}))})
  } catch(e) {
    return NextResponse.json({error:'Could not apply changes'}, {status:e.status||400})
  }
}
