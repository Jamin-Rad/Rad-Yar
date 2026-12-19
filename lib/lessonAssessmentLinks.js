import registry from '../data/assessmentQuality/routeLinks.json'

const flashcardsLabel='Flashcards'
const labels={de:{mcq:'Wissen prüfen'},en:{mcq:'Test your knowledge'},fa:{mcq:'دانش خود را بسنجید'}}

// Only explicitly authored route-to-topic mappings may create a missing link.
// Keep authored handlers and destinations, with a single product name in every lesson header.
export function lessonAssessmentActions(route,lang='de',actions={}) {
 const mapping=registry.routes[route],copy=labels[lang]||labels.de
 const result={...actions}
 if(result.flashcards)result.flashcards={...result.flashcards,label:flashcardsLabel}
 if(mapping?.questionCount && !result.mcq){
  const params=new URLSearchParams({fach:mapping.subject,n:String(mapping.questionCount),themen:mapping.topicIds.join(','),from:`${route}?lang=${lang}`,lang})
  result.mcq={label:copy.mcq,href:`/ueben/quiz?${params}`}
 }
 if(mapping?.cardTopic && !result.flashcards){
  const params=new URLSearchParams({from:`${route}?lang=${lang}`,lang})
  result.flashcards={label:flashcardsLabel,href:`/flashcards/${mapping.cardTopic}?${params}`}
 }
 if(result.mcq?.href?.startsWith('/ueben/quiz?')){
  const url=new URL(result.mcq.href,'https://rad-yar.com')
  const ids=(url.searchParams.get('themen')||'').split(',').filter(Boolean)
  const sameMappedTopics=mapping && ids.length===mapping.topicIds.length && ids.every(id=>mapping.topicIds.includes(id))
  const available=sameMappedTopics?mapping.questionCount:ids.length===1?registry.counts[ids[0]]:null
  if(available){
   const requested=Number(url.searchParams.get('n')||10)
   url.searchParams.set('n',String(sameMappedTopics?available:Math.min(requested,available)))
   result.mcq={...result.mcq,href:url.pathname+url.search+url.hash}
  }
 }
 // Custom lesson actions also need the current language and a return target.
 // This does not create links for unmapped lessons or replace explicit targets.
 const locale=['de','en','fa'].includes(lang)?lang:'de'
 for(const key of ['mcq','flashcards']){
  const action=result[key]
  if(typeof action?.href!=='string'||!action.href.startsWith('/')||action.href.startsWith('//'))continue
  const url=new URL(action.href,'https://rad-yar.com')
  if(key==='mcq'?url.pathname!=='/ueben/quiz':!url.pathname.startsWith('/flashcards/'))continue
  url.searchParams.set('lang',locale)
  if(!url.searchParams.get('from')&&typeof route==='string'&&route.startsWith('/'))url.searchParams.set('from',`${route}?lang=${locale}`)
  result[key]={...action,href:url.pathname+url.search+url.hash}
 }
 return result
}
