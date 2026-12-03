import { useState } from 'react'
import { cards, questions } from './teaching'
import s from './pilot.module.css'

function Quiz() {
  const [index, setIndex] = useState(0)
  const [pick, choose] = useState(null)
  const [answers, setAnswers] = useState({})
  const question = questions[index]
  const result = answers[index]
  const score = questions.filter((q,i) => answers[i] === q.correct).length
  if (!question) return <section className={s.practice}>
    <span className={s.kicker}>MCQ · Auswertung</span><h2>{score} von {questions.length} richtig</h2>
    <ol className={s.results}>{questions.map((q,i) => <li key={q.stem}><strong>{answers[i]===q.correct ? 'Richtig' : 'Wiederholen'}</strong><p>{q.stem}</p><b>{q.options[q.correct].label}</b><p>{q.options[q.correct].why}</p></li>)}</ol>
    <button className={s.primary} onClick={()=>{setAnswers({});choose(null);setIndex(0)}}>Erneut üben</button>
  </section>
  return <section className={s.practice}>
    <span className={s.kicker}>MCQ · Transferfrage {index+1} / {questions.length}</span>
    <h2>{question.stem}</h2>
    <fieldset className={s.answers}><legend className={s.sr}>Eine Antwort wählen</legend>
      {question.options.map((option,i) => <label className={s.choice} key={option.label}><input type="radio" name="transferquiz" disabled={result!=null} checked={pick===i} onChange={()=>choose(i)}/><span>{option.label}</span></label>)}
    </fieldset>
    {result==null ? <button className={s.primary} disabled={pick==null} onClick={()=>setAnswers({...answers,[index]:pick})}>Auswerten</button> :
      <div className={s.feedback} aria-live="polite"><strong>{result===question.correct?'Richtig':'Prüfe die Begründung'}</strong>
        <p>{question.options[result].why}</p>
        {result!==question.correct && <p><b>{question.options[question.correct].label}</b><br/>{question.options[question.correct].why}</p>}
        <details><summary>Alle Optionen besprechen</summary><ul>{question.options.map((o,i)=><li key={o.label}><b>{String.fromCharCode(65+i)} · {o.label}</b><p>{o.why}</p></li>)}</ul></details>
        <button className={s.primary} onClick={()=>{setIndex(index+1);choose(null)}}>{index===questions.length-1?'Ergebnis ansehen':'Nächste Frage'} →</button>
      </div>}
  </section>
}

function Deck() {
  const [queue,setQueue]=useState(()=>cards.map((_,i)=>i))
  const [open,setOpen]=useState(false)
  const current=cards[queue[0]]
  const known=cards.length-queue.length
  const next = (repeat) => {setQueue(repeat ? [...queue.slice(1),queue[0]] : queue.slice(1));setOpen(false)}
  return <section className={s.practice}>
    <span className={s.kicker}>Karteikarten · {known} / {cards.length} beherrscht</span>
    {current ? <><h2>{current.front}</h2>{open ? <div className={s.feedback}><strong>Antwort</strong><p>{current.back}</p><div className={s.actions}><button className={s.outline} onClick={()=>next(true)}>Noch einmal</button><button className={s.primary} onClick={()=>next(false)}>Gewusst ✓</button></div></div> :
      <button className={s.primary} onClick={()=>setOpen(true)}>Antwort aufdecken</button>}</> :
      <><h2>Alle Karten wiederholt.</h2><button className={s.primary} onClick={()=>{setQueue(cards.map((_,i)=>i));setOpen(false)}}>Stapel neu starten</button></>}
  </section>
}

export default function Practice({mode}) {
  return <><div hidden={mode!=='quiz'}><Quiz/></div><div hidden={mode!=='deck'}><Deck/></div></>
}
