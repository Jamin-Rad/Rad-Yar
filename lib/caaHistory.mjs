// Each stack contains operations that can be reversed with undoRequest.
// A restored row receives a new database id; older steps must follow it.
export const emptyHistory = {undo:[], redo:[]}

function replaceRow(history, id, row) {
  function update(stack) {
    return stack.flatMap(step=>{
      if (step.items) {
        const items=step.items.flatMap(item=>item.id!==id?[item]:row?[{...item,id:row.id,revision:row.revision}]:[])
        return items.length?[{...step,items}]:[]
      }
      if (step.mark.id!==id) return [step]
      if (!row) return []
      const {pending, ...mark} = step.mark
      return [{...step,mark:{...mark,id:row.id,revision:row.revision}}]
    })
  }
  return {undo:update(history.undo),redo:update(history.redo)}
}

export function historyReducer(history, event) {
  if (event.type==='record') return {undo:[...history.undo.slice(-49),event.step],redo:[]}
  if (event.type==='resolve') return replaceRow(history,event.id,event.row)
  if (event.type==='clear') return emptyHistory
  const from = event.type
  const to = from==='undo' ? 'redo' : 'undo'
  const {kind,mark,items} = history[from].at(-1)
  if (items) {
    const inverse={kind:kind==='erase'?'restore':'erase',items}
    return {[from]:history[from].slice(0,-1),[to]:[...history[to],inverse]}
  }
  const {row} = event
  const inverse = {kind:kind==='add'?'delete':kind==='delete'?'add':kind,mark:row}
  if (kind==='edit' || kind==='move') inverse.before = mark
  const remaining = replaceRow(history, mark.id, row)
  return {[from]:remaining[from].slice(0,-1),[to]:[...remaining[to],inverse]}
}
