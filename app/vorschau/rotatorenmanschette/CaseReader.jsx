import { useState } from 'react'
import { comparisonStack } from './cases'
import s from './pilot.module.css'

const limit = (n, min, max) => Math.min(max, Math.max(min, n))
function Position({ point, solution }) {
  return <span aria-hidden="true" className={solution ? s.target : s.marker} style={{left: point.x + '%', top: point.y + '%'}} />
}

function ImageStation({ item, record, update }) {
  const index = record.frame || 0
  const frame = item.frames[index]
  const [ratio, setRatio] = useState(1)
  const solutionVisible = record.revealed && record.overlay !== false
  const point = record.marks?.[index]
  const credit = frame.source || item.source
  function place(x, y) {
    update({marks: {...record.marks, [index]: {x: limit(x, 0, 100), y: limit(y, 0, 100)}}})
  }
  function keyMove(e) {
    const dir = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0]}[e.key]
    if (dir) {
      e.preventDefault()
      const step = e.shiftKey ? 5 : 1
      place((point?.x ?? 50) + dir[0]*step, (point?.y ?? 50) + dir[1]*step)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (!point) place(50, 50)
    }
  }
  const series = [...new Set(item.frames.map(f => f.series))]
  const sameSeries = item.frames.map((f,i) => f.series === frame.series ? i : -1).filter(i => i !== -1)
  const localIndex = sameSeries.indexOf(index)
  function selectFrame(frameIndex) {
    update({frame:frameIndex, lastFrames: {...record.lastFrames,[item.frames[0].series]:record.lastFrames?.[item.frames[0].series] ?? 0,[item.frames[frameIndex].series]:frameIndex}})
  }
  return <section className={s.imaging} aria-label="MRT-Bildbetrachter" data-no-zoom>
    <div className={s.viewerHead}><span><i /> Patienten-MRT</span><span>{index+1} / {item.frames.length}</span></div>
    {series.length > 1 && <div className={s.series} aria-label="Bildserie auswählen">{series.map(name => <button key={name} aria-pressed={frame.series === name} onClick={() => selectFrame(record.lastFrames?.[name] ?? item.frames.findIndex(f => f.series === name))}>{name}</button>)}</div>}
    <div className={s.screen}>
      <div className={s.film} style={{'--ratio':ratio}}>
        <img src={frame.src} alt={frame.alt} onLoad={e=>setRatio(e.currentTarget.naturalWidth/e.currentTarget.naturalHeight)} draggable={false}/>
        {frame.point && <button className={s.pick} aria-label="Bildposition markieren. Mit Eingabe beginnen und mit den Pfeiltasten verschieben." onKeyDown={keyMove} onClick={e=>{
          if (!e.detail) { if (!point) place(50,50); return }
          const rect=e.currentTarget.getBoundingClientRect()
          place(100*(e.clientX-rect.left)/rect.width,100*(e.clientY-rect.top)/rect.height)
        }} />}
        {point && <Position point={point}/>}
        {frame.point && solutionVisible && <Position point={frame.point} solution/>}
      </div>
    </div>
    <div className={s.viewerFoot}>
      <div><strong>{frame.label}</strong><small>{frame.series}{frame.slice ? ' · ' + frame.slice : ''}</small></div>
      {sameSeries.length > 1 && <div className={s.sliceNav}>
        <button aria-label="Vorheriges Bild der Serie" disabled={localIndex===0} onClick={()=>selectFrame(sameSeries[localIndex-1])}>‹</button>
        <span>{localIndex+1}/{sameSeries.length}</span>
        <button aria-label="Nächstes Bild der Serie" disabled={localIndex===sameSeries.length-1} onClick={()=>selectFrame(sameSeries[localIndex+1])}>›</button>
      </div>}
    </div>
    {frame.point && <div className={s.markTools}>
      <span>{point ? 'Eigene Markierung gesetzt' : 'Zielpunkt direkt im Bild markieren'}</span>
      {record.revealed && <button aria-pressed={solutionVisible} onClick={()=>update({overlay:!solutionVisible})}>{solutionVisible ? 'Referenz ausblenden' : 'Referenz einblenden'}</button>}
      {solutionVisible && <strong>◎ {frame.point.label}</strong>}
    </div>}
    <details className={s.credit}><summary>Bildnachweis</summary><p>{credit?.credit} {credit?.url && <a href={credit.url} target="_blank" rel="noreferrer">Originalquelle ↗</a>} {credit?.licenseUrl ? <a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license} ↗</a> : credit?.license}</p></details>
  </section>
}

export default function CaseReader({item,index,record,update}) {
  const [comparison,setComparison] = useState({})
  const report = index === 3
  const marked = Object.keys(record.marks || {}).length > 0
  const needsMark = item.frames.some(frame => frame.point)
  const comparisonPlane = item.frames[1]?.series
  const hasComparison = record.lastFrames?.[comparisonPlane] != null
  const guided = index === 1
  const markedFrame = item.frames.findIndex(frame => frame.point)
  const canReveal = report ? Boolean(record.finding?.trim() && record.conclusion?.trim()) :
    record.answer != null && (index !== 0 || marked) && (index !== 2 || hasComparison) && (!guided || (record.marks?.[markedFrame] && hasComparison))
  return <>
    <div className={s.caseHeader}><div><span className={s.kicker}>Station {String(index+1).padStart(2,'0')} / 04</span><h2>{item.title}</h2></div><p>{item.history}</p></div>
    <div className={s.desk}><ImageStation item={item} record={record} update={update}/>
      <div className={s.consult}>
        <span className={s.kicker}>{report ? 'Befunddiktat' : 'Leseauftrag'}</span>
        <h3>{item.task}</h3>
        {guided && <ol className={s.guidedTodo}>
          {needsMark && <li>{record.marks?.[markedFrame] ? '✓ ' : ''}Markiere die Zielregion in der Serie „{item.frames[markedFrame].series}“.</li>}
          <li>{hasComparison ? '✓ ' : ''}Prüfe die Ausdehnung im Bild „{comparisonPlane}“.</li>
        </ol>}
        {index===2 && !hasComparison && <p className={s.compareHint}>Öffne zum Vergleich auch die T2-Aufnahme mit langer Echozeit.</p>}
        {report ? <div className={s.fields}>
          <label>Befund<textarea rows={4} placeholder="Ort, Signal und Faserverlauf …" value={record.finding || ''} onChange={e=>update({finding:e.target.value,revealed:false})}/></label>
          <label>Beurteilung<textarea rows={2} placeholder="Diagnostische Einordnung in einem Satz …" value={record.conclusion || ''} onChange={e=>update({conclusion:e.target.value,revealed:false})}/></label>
        </div> : <fieldset className={s.answers}><legend className={s.sr}>Deine Einschätzung</legend>
          {item.choices.map((choice,i) => <label key={choice.text} className={s.choice}>
            <input type="radio" name={'answer-'+item.id} checked={record.answer === i} onChange={()=>update({answer:i,revealed:false,overlay:true})}/><span>{choice.text}</span>
          </label>)}
        </fieldset>}
        <button className={s.primary} disabled={!canReveal || record.revealed} onClick={()=>update({revealed:true,overlay:true})}>{record.revealed ? 'Auflösung geöffnet' : report ? 'Mit Musterbericht vergleichen' : 'Antwort prüfen'} <span aria-hidden="true">→</span></button>
        {!guided && !record.revealed && needsMark && !marked && <p className={s.hint}>Setze zum Vergleich eine eigene Markierung auf dem markierbaren Bild.</p>}
        {index===0 && <p className={s.hint}><a href="#footprint-atlas" onClick={()=>{const atlas=document.getElementById('footprint-atlas');if(atlas) atlas.open=true}}>Am 3D-Modell orientieren ↓</a></p>}
        {record.revealed && <div className={s.feedback} aria-live="polite">
          <strong>{report ? 'Bericht im Vergleich' : (record.answer===item.correct ? 'Richtig eingeordnet' : 'Prüfe den Bildbeleg')}</strong>
          {!report && <p>{item.choices[record.answer].feedback}</p>}
          {!report && record.answer!==item.correct && <p><b>Passende Antwort</b> · {item.choices[item.correct].text}</p>}
          {needsMark && <p>Die türkisfarbene Referenzmarkierung zeigt die Zielregion. Deine eigene Markierung erscheint als gelbes Kreuz.</p>}
        </div>}
      </div>
    </div>
    {record.revealed && <section className={s.report}>
      <span className={s.kicker}>{report?'Selbstkorrektur':'Auflösung'}</span><h3>Befund und Beurteilung</h3>
      <div className={s.reportCols}>{report && <div><h4>Dein Befund</h4><p className={s.draft}>{record.finding}</p></div>}<div><h4>{report?'Musterbefund':'Befund'}</h4><p>{item.befund}</p></div>{report && <div><h4>Deine Beurteilung</h4><p className={s.draft}>{record.conclusion}</p></div>}<div><h4>{report?'Musterbeurteilung':'Beurteilung'}</h4><p>{item.beurteilung}</p></div></div>
      <p className={s.caveat}><strong>Aussagegrenze</strong> {item.limit}</p>
      {item.criteria?.length>0 && <div className={s.checklist}><h4>{report?'Im eigenen Bericht enthalten?':'Am Bild nachvollziehen'}</h4>{item.criteria.map((text,i)=><label key={text}><input type="checkbox" checked={!!record.checks?.[i]} onChange={e=>update({checks:{...record.checks,[i]:e.target.checked}})}/>{text}</label>)}</div>}
      {item.reference && <p><a href={item.reference.url} target="_blank" rel="noreferrer">{item.reference.credit} ↗</a></p>}
      {index===0 && <p>Scrolle im verlinkten Radiopaedia-Fall von ventral nach dorsal. Verfolge den Supraspinatus vom Rand des Rotatorenintervalls bis zum Übergang in den Infraspinatus.</p>}
      {guided && comparisonStack && <details className={s.stack}><summary>{comparisonStack.title}</summary><p>{comparisonStack.description}</p><ImageStation item={comparisonStack} record={comparison} update={value=>setComparison(prev=>({...prev,...value}))}/></details>}
    </section>}
  </>
}
