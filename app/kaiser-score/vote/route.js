/* RadYar conference poll. Use the existing room so a previously printed QR still works.
   No Clerk, no patient records, no credentials in the page or request URL. */
export const dynamic = 'force-dynamic'
const endpoint = 'https://mri-case-vote.dr-med-hamed-zia.chatgpt.site/api/poll'
const cases = [
  [11,12,13,'Would you biopsy this mass with washout?', 'No spiculation · Washout · Homogeneous enhancement', 4, 'Intraductal papilloma', 'Washout alone did not determine the score. Uniform enhancement led to the lower branch.'],
  [15,16,17,'Would you biopsy this T2-bright mass?', 'No spiculation · Washout · Heterogeneous enhancement', 8, 'Triple-negative invasive ductal carcinoma', 'Heterogeneous enhancement changed the score despite the circumscribed margin.'],
  [20,21,22,'Would you biopsy this finding after lactation?', 'No spiculation · Persistent enhancement · Irregular margin', 3, 'Chronic periductal mastitis', 'An irregular margin does not establish spiculation. The clinical history also mattered.'],
  [24,25,26,'Would you biopsy this finding on surveillance MRI?', 'Spiculation · Persistent enhancement', 6, 'Recurrent invasive ductal carcinoma', 'Persistent enhancement did not rule out recurrence. Definite spiculation led to a score of 6.'],
  [27,28,29,'Would you biopsy this mass? Give your first impression, then vote again after the delayed images.', 'No spiculation · Washout · Heterogeneous enhancement', 8, 'Invasive lobular carcinoma (luminal type)', 'The mass looked fairly well defined. Washout with heterogeneous enhancement led to a score of 8. The comparison fibroadenoma showed persistent enhancement and scored 1.']
]
const headers={'Cache-Control':'private, no-store', 'X-Robots-Tag':'noindex, noarchive', 'Referrer-Policy':'no-referrer', 'X-Content-Type-Options':'nosniff'}
function json(data,status=200){return Response.json(data,{headers,status})}
async function poll(request) {
  const write=request.method==='POST'
  const host=request.headers.get('x-presenter')
  const h={}
  if(host)h['x-presenter']=host
  let body
  if(write){
    if(request.headers.get('sec-fetch-site')==='cross-site'||!request.headers.get('content-type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>1024)return json({},400)
    const input=await request.json().catch(()=>null)
    if(!input||!['next','reset','vote'].includes(input.action)||!Number.isInteger(input.step)||typeof input.room!=='string'||input.room.length>60)return json({},400)
    const {action,room,step,voter,choice}=input
    if(!host&&action!=='vote')return json({},403)
    body=JSON.stringify({action,room,step,voter,choice})
    if(body.length>1024)return json({},400)
    h['content-type']='application/json'
  }
  try{
    const upstream=await fetch(endpoint,{method:request.method,body,headers:h,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)})
    const s=await upstream.json()
    if(write||!upstream.ok)return json(s,upstream.status)
    if(!Number.isInteger(s.step)||s.step<0||s.step>20)return json({},502)
    const trial=Number(new URL(request.url).searchParams.get('trial'))
    if(host&&Number.isInteger(trial)&&trial>0&&trial<=20){
      return json(withCase({room:'demo',step:trial,count:0,bars:[[0,0],[0,0]]},true))
    }
    return json(withCase(s,!!host))
  }catch{return json({},503)}
}
function withCase(s,host){
  if(!s.step)return s
  const i=Math.floor((s.step-1)/4),phase=(s.step-1)%4+1
  const [first,again,last,question,path,score,outcome,lesson]=cases[i]
  return {...s,question,...(host?{slide:[first,first,again,last][phase-1]}:{}),
    ...(phase>=3?{path,score}:{}),...(phase===4?{outcome,lesson}:{})}
}
export async function GET(request){
  if(new URL(request.url).searchParams.has('state'))return poll(request)
  return new Response(html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}})
}
export async function POST(request){return poll(request)}

const html=String.raw`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>RadYar · Breast MRI Live</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#191947;background:#f8f8fc;font:16px/1.48 system-ui,-apple-system,sans-serif;border-top:5px solid #c2145d}
main{width:min(100%,630px);margin:auto;padding:18px 22px 40px}header,.row{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{margin-bottom:26px;padding-bottom:15px;border-bottom:1px solid #dbdbea;font-size:15px}header b{font-size:21px;letter-spacing:-.7px}b em{color:#bd0957;font-style:normal}small,.muted{color:#60647b;font-size:14px}h1{font-size:clamp(24px,5vw,33px);line-height:1.19;letter-spacing:-.7px;margin:12px 0 16px}h2{font-size:21px;line-height:1.28;margin:10px 0}p{margin:10px 0 18px}button{cursor:pointer;touch-action:manipulation;font:inherit;color:inherit;width:100%;border:1px solid #cbcce0;border-radius:12px;background:white;padding:13px;font-weight:650}button:focus-visible,a:focus-visible{outline:3px solid #176a9b;outline-offset:3px}button:disabled{opacity:.55;cursor:default}
.primary{color:#fff;background:#b70851;border:0;margin:6px 0 10px;min-height:54px}.opt{display:block;text-align:left;padding:15px 19px;margin:12px 0;font-size:19px}.opt small{display:block;font-weight:450;margin-top:3px}button[aria-pressed=true]{border-color:#ad0048;color:#9e0243;background:#fff2f8;box-shadow:0 0 0 1px #ad0048}
.tag{color:#b40051;font-size:14px;font-weight:750}.panel{padding:18px;background:white;border:1px solid #e1e2ee;border-radius:14px;margin:16px 0}
.fa{direction:rtl;text-align:right;font-family:Tahoma,Arial,sans-serif;line-height:1.8}.fa h1,.fa h2{letter-spacing:0;line-height:1.6}.fa button{font-size:17px}.fa b{color:#b40051}.tools{margin:22px 0 0}.tools button{background:transparent;font-size:14px;min-height:45px;padding:8px}.stage{color:#087268;font-weight:700;font-size:14px}.branch{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 16px}.branch button{width:auto;flex:1 1 77px;padding:10px 6px;font-size:14px}#err{color:#a30039}#err:empty{display:none}.trial{background:#fff0d3;color:#83430a;padding:8px 12px;border-radius:8px}
.track{background:#eeeef6;border-radius:5px;height:12px;margin:7px 0 15px;overflow:hidden}.track div{background:#363979;height:100%}.track .after{background:#c2145d}table{width:100%;text-align:left;font-variant-numeric:tabular-nums}th,td{padding:6px}details{margin-top:16px}summary{cursor:pointer;color:#4e4e71}a{color:#a50349}#ctl .primary{position:sticky;bottom:10px}#state{min-height:22px}#foot{border-top:1px solid #ddddee;margin-top:28px;padding-top:14px}.outcome{border-left:4px solid #008477}strong{font-weight:700}
</style></head>
<body><main><header><b>Rad<em>Yar</em></b><span>Breast MRI · Live vote</span></header>
<div id="state" class="stage" role="status">Connecting…</div>
<p id="err" role="alert"></p><div id="ctl" class="fa" lang="fa"></div><section id="screen" aria-live="polite"></section>
<div id="foot" class="muted">Keep this tab open. Questions and results appear automatically. No sign-in required.</div>
<noscript>Enable JavaScript to join the live poll.</noscript></main>
<script>
(function(){
'use strict'
const $=id=>document.getElementById(id)
const base=location.pathname, opts=['BI-RADS 2–3','BI-RADS 4–5'], details=['Benign or probably benign · No immediate biopsy','Suspicious or highly suggestive · Recommend biopsy']
let key=new URLSearchParams(location.hash.slice(1)).get('present')
const isAdmin=!!key||new URLSearchParams(location.search).has('presenter')
function get(k,session){try{return (session?sessionStorage:localStorage).getItem(k)}catch{return null}}
function put(k,v,session){try{(session?sessionStorage:localStorage).setItem(k,v)}catch{}}
if(key){put('rad.poll.key',key,true);history.replaceState(null,'',base+'?presenter')}
if(isAdmin&&!key)key=get('rad.poll.key',true)
const voter=get('rad.poll.id')||crypto.randomUUID()
put('rad.poll.id',voter)
let s=null,id='',phase=0,n=0,sent=-1,choice=-1,trail=[],busy=false,trial=0,stamp=0,connected=false,paused=false
const btn=(a,t,c='')=>'<button type="button" class="'+c+'" data-go="'+a+'">'+t+'</button>'
const fa=x=>String(x).replace(/[0-9]/g,k=>'۰۱۲۳۴۵۶۷۸۹'[+k])
const labels=['Waiting for speaker','First vote','Kaiser review','Second vote','Results']
const next=['شروع رأی‌گیری کیس ۱','بستن رأی اول و نمایش درخت','باز کردن رأی دوم','نمایش پاسخ و نتایج']
function panel(){
 if(!key)return
 let action=phase===4?(n===5?'پایان':'شروع کیس '+fa(n+1)):next[phase]
 const tips=['اسلاید ۱۱ را نشان بده. حضار یک بار کد را اسکن کنند و در همان صفحه بمانند. وقتی آماده‌ای، شروع را بزن.','برای ثبت رأی صبر کن. سپس رأی اول را ببند.','مسیر درخت را با حضار مرور کن. سپس اسلاید '+fa([12,16,21,25,28][n-1])+' را نشان بده و رأی دوم را باز کن.','بعد از ثبت رأی دوم، پاسخ و مقایسهٔ دو دور را نشان بده.','پاسخ روی گوشی‌ها دیده می‌شود. '+(n<5?'در اسلاید '+fa([11,15,20,24,27][n])+' کیس بعدی را شروع کن.':'هر پنج کیس تمام شد. جدول مقایسه را پایین صفحه ببین.')]
 $('ctl').innerHTML=(trial?'<div class="trial">تمرین خصوصی · حضار هیچ تغییری نمی‌بینند.</div>':'')+'<h2>'+(s.step?'کیس '+fa(n)+' از ۵ · اسلاید '+fa(s.slide):'کنترل خصوصی سخنران')+'</h2><p>'+tips[phase]+'</p>'+
 ((phase===1||phase===3)&&!trial?'<b id="count">'+fa(s.count||0)+' رأی ثبت شده</b>':'')+
 (s.step<20?btn('next',action,'primary'):'')+
 '<div class="row tools">'+(trial?btn('leave','خروج از تمرین'):btn('try','تمرین خصوصی بدون ثبت رأی'))+'</div>'+
 (!trial&&s.step?'<details><summary>تنظیمات جلسه</summary>'+btn('reset','پاک کردن همهٔ آرا و شروع از ابتدا')+'</details>':'')+
 '<p class="muted">نمایش روی گوشی حضار</p>'
 $('foot').textContent='پنل خصوصی را روی پرده نشان نده. تعویض اسلاید به‌تنهایی نظرسنجی را جلو نمی‌برد.'
 $('foot').dir='rtl'
}
function review(){
 const [r,k,t]=trail
 const options=[['Absent','Present'],['Persistent','Plateau','Washout'],r===0?(k===2?['Homogeneous or centrifugal','Heterogeneous, rim or centripetal']:['Circumscribed','Non-circumscribed']):k===0?[]:['Absent','Present']]
 const titles=['Spiculation','Delayed enhancement',r===0?(k===2?'Internal enhancement':'Margin'):'Perifocal edema']
 const score=r===0?[[1,3],[2,5],[4,8]][k]?.[t]:r===1&&k===0?6:[[6],[7,10],[9,11]][k]?.[t]
 let out='<h1>Follow the Kaiser tree</h1>'
 options.forEach((list,i)=>{if(i<=trail.length&&list.length)out+='<strong>'+titles[i]+'</strong><div class="branch">'+list.map((v,j)=>'<button data-go="tree'+i+j+'" aria-pressed="'+(trail[i]===j)+'">'+v+'</button>').join('')+'</div>'})
 return out+(score?'<div class="panel">Your path gives <strong>Kaiser Score '+score+'</strong>. Consider the full clinical picture before assigning BI-RADS.</div>':'')+'<small>Try the branches while the speaker reviews the images. Round two will open automatically.</small>'
}
function results(){
 let html='<div class="panel outcome"><div class="stage">Pathology</div><h1>'+s.outcome+'</h1><b>Kaiser Score '+s.score+'</b><p>'+s.lesson+'</p></div>'
 if(trial)return html+'<p class="muted">The live session will also show the before and after vote totals.</p>'
 html+='<h2>Votes for biopsy</h2>'
 s.bars.forEach(([a,b],i)=>{const total=a+b,p=total?Math.round(100*b/total):0
 html+='<div class="row"><span>'+(i?'After':'Before')+' review</span><strong>'+(total?p+'% ('+b+'/'+total+')':'No votes')+'</strong></div><div class="track"><div class="'+(i?'after':'')+'" style="width:'+p+'%"></div></div>'})
 if(s.paired)html+='<p>'+s.changed+' of '+s.paired+' participants who voted twice changed their answer.</p>'
 if(s.history){const cell=k=>{const h=s.history.find(v=>v.step===k);return h?h.biopsy+' / '+h.total:'—'}
 html+='<details '+(n===5?'open':'')+'><summary>Biopsy votes by case</summary><table><tr><th>Case</th><th>Before</th><th>After</th></tr>'+Array.from({length:n},(_,i)=>'<tr><td>'+(i+1)+'</td><td>'+cell(4*i+1)+'</td><td>'+cell(4*i+3)+'</td></tr>').join('')+'</table></details>'}
 if(n===5)html+='<p>Thank you for taking part. <a href="/kaiser-score?lang=en">Open the RadYar guide</a></p>'
 return html
}
function draw(){
 panel()
 let html=''
 if(!phase)html='<h1>You’re connected</h1><p>The first question will appear here when the speaker opens voting.</p><div class="panel"><strong>Five cases, two votes each</strong><p>Vote once on first impressions. Explore the Kaiser tree, vote again, then see the pathology and group results.</p><b>No need to scan again.</b></div>'
 else if(phase===2)html=review()
 else if(phase===4)html=results()
 else if(sent>=0)html='<h1>Vote recorded</h1><p><strong>'+opts[sent]+'</strong></p><p>'+(phase===1?'Up next, the Kaiser tree and second vote.':'Up next, pathology and the group results.')+'</p>'
 else html='<h1>'+s.question+'</h1>'+(phase===3?'<div class="panel"><b>Kaiser Score '+s.score+'</b><br>'+s.path+'</div>':'<p>Use the findings shown on the presentation screen.</p>')+
 opts.map((a,i)=>'<button class="opt" data-go="pick'+i+'" aria-pressed="'+(i===choice)+'" '+(key&&!trial?'disabled':'')+'>'+a+'<small>'+details[i]+'</small></button>').join('')+
 (key&&!trial?'':btn('vote',trial?'Practice vote':'Submit vote','primary'))+'<small>BI-RADS 3 requires short-interval follow-up.</small>'
 $('screen').innerHTML=html;lock()
}
function lock(){
 document.querySelectorAll('button[data-go]').forEach(b=>{let a=b.dataset.go;b.disabled=busy||(!connected&&a!=='leave')||(a==='vote'&&choice<0)||(!!key&&!trial&&a.startsWith('pick'))})
}
function invalid(){paused=true;$('state').textContent='';$('ctl').textContent='برای کنترل جلسه، لینک خصوصی فایل راهنما را دوباره باز کن.';$('screen').innerHTML='';$('foot').textContent=''}
async function sync(action,requested=trial){
 if(paused)return
 const mark=++stamp, writing=!!action
 if(writing){busy=true;lock()}
 let note=''
 try{
 const headers=key?{'x-presenter':key}:{}
 if(writing){
   const resp=await fetch(base,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({action,room:s.room,step:s.step,choice,voter}),signal:AbortSignal.timeout(12000)})
   if(resp.status===403&&key)return invalid()
   if(!resp.ok){if(resp.status!==409)throw Error();note='Voting has moved to the next step.'}
   else if(action==='vote'){sent=(await resp.json()).choice;put(id,String(sent));draw()}
 }
 const response=await fetch(base+'?state=1'+(requested?'&trial='+requested:''),{headers,cache:'no-store',signal:AbortSignal.timeout(11500)})
 if(response.status===403&&key)return invalid()
 if(!response.ok)throw Error()
 const data=await response.json()
 if(mark!==stamp)return
 connected=true;$('err').textContent=note
 s=data;trial=requested
 n=Math.ceil(s.step/4);phase=s.step?(s.step-1)%4+1:0
 $('state').textContent=(trial?'Practice · ':'')+(n?'Case '+n+' of 5 · ':'')+labels[phase]
 const nextID='rad.vote.'+s.room+'.'+s.step
 if(nextID!==id){id=nextID;choice=-1;trail=[];sent=trial?-1:Number(get(id)??'-1');draw();window.scrollTo(0,0)}
 else if($('count'))$('count').textContent=fa(s.count||0)+' رأی ثبت شده'
 }catch{if(mark===stamp){connected=false;$('err').textContent=key?'ارتباط قطع شد. در حال اتصال دوباره…':'Reconnecting… Keep this tab open.'}}
 finally{if(writing)busy=false;lock()}
}
document.addEventListener('click',async event=>{
 const button=event.target.closest('button[data-go]')
 if(!button||button.disabled||busy)return
 const a=button.dataset.go
 if(a.startsWith('pick')){choice=+a.slice(-1);document.querySelectorAll('.opt').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===choice)));lock();return}
 if(a.startsWith('tree')){trail=[...trail.slice(0,+a[4]),+a[5]];$('screen').innerHTML=review();return}
 if(a==='try'||a==='leave'||(trial&&a==='next')){busy=true;lock();try{await sync(null,a==='leave'?0:a==='try'?1:trial+1)}finally{busy=false;lock()}return}
 if(trial){if(a==='vote'){sent=choice;draw()}return}
 if(a==='reset'&&!confirm('همهٔ آرای پنج کیس حذف شوند؟ این کار برگشت‌پذیر نیست.'))return
 await sync(a)
})
async function tick(){if(!busy&&!document.hidden&&!paused&&(!trial||!connected))await sync();if(!paused)setTimeout(tick,(key?1800:2600)+Math.random()*350)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy)sync()})
if(isAdmin&&!key)invalid();else tick()
})()
</script></body></html>`
