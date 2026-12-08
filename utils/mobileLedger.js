// Mobile ledger projection used by the authenticated delta writer.
const CATEGORY_SEED = [
 ['خواربار','basket','Aldi|Lidl|Bonus|Edeka / Rewe / Netto|DM|فروشگاه ترکی'],
 ['خانه','home','اجاره|وام|برق|اینترنت|نتفلیکس|آکواریوم|لوازم خانه|امور اداری'],
 ['رستوران','cup','کافه و نانوایی|غذا|بیمارستان'],
 ['خودرو و رفت‌وآمد','car','سوخت|شارژ خودرو|پارکینگ|کارواش|تعمیرات|لیزینگ|بلیت اتوبوس|ADAC|جریمه'],
 ['پوشاک','bag','سوپرمارکت|Takko|Ernstings Family|Deichmann'],
 ['گردش','trip','اقامت|رفت‌وآمد|غذا|بلیت'],
 ['یامین','user','حساب|Gothaer|پوشاک|سیم‌کارت|آرایشگاه|دارو|بیمه|سایر'],
 ['فاطمه','user','آیفون|هدیه|پوشاک|دارو|لوازم آرایشی'],
 ['مبین','user','مدرسه|پول توجیبی|اتوبوس|پوشاک|سیم‌کارت|لوازم مدرسه|اسباب‌بازی|سایر'],
 ['مبینا','user','مهدکودک|پوشاک|اسباب‌بازی|مدرسه|ورزش'],
 ['والدین من','people','داروخانه و بیمه|بلیت هواپیما|سایر'],
 ['حسین','gift','هدیه'],['والدین فاطمه','gift','داروخانه|هدیه'],['محسن','gift','هدیه'],['نذری','gift','مسجد|ایران'],
 ['درآمد','wallet','حقوق|کمک‌هزینه فرزند|سایر درآمدها']
];

const localDate=s=>new Date(s+'T12:00:00');
const newId=()=>crypto.randomUUID();
const monthLabel=m=>new Intl.DateTimeFormat('fa-IR-u-ca-gregory',{month:'long',year:'numeric'}).format(localDate(m+'-01'));
const collections=['categories','friends','trips','entries','fixed','budgets','friendRows','travelRows'];
const seedNames=['Lebensmittel','Zu Hause','Restaurant','Auto','Kleidung','Ausflug','Jamin','Fatima','Mobin','Mobina','Meine Eltern','Hossein','Fatima Eltern','Mohsen','Nazri','Einkommen'];
const friendIds=['zia','ebrahimi','mansour','amirmohammad'];
const travelNames={stay:'اقامت',transport:'رفت‌وآمد',food:'غذا',activities:'تفریح',other:'سایر'};
const personNames={account:'من',external:'من',Hossein:'حسین',Mohsen:'محسن',Maman:'مامان'};
const backKey=(obj,val)=>Object.keys(obj).find(k=>obj[k]===val)||val;
const cents=x=>Math.round(Number(x||0)*100);
const copyCloud=x=>JSON.parse(JSON.stringify(x));
function emptyCloud(){return Object.fromEntries([['version',1],...collections.map(k=>[k,[]])]);}
function stable(x){if(Array.isArray(x))return x.map(stable);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])]));return x;}
const sameCloud=(a,b)=>JSON.stringify(stable(a))===JSON.stringify(stable(b));
// Bind each projected record to its original container. An unrelated local edit never rewrites its fields.
function cloudView(budget,friends){
 const data=emptyCloud(), links=new Map(), store=budget.store, fs=friends.state||{}, meta=store.__jamino_mobile_v1||{};
 const tripBox=store.__vacations_v1||{trips:[]}, iran=store.__iran_special_trip_v1||{}, monthlyTrips=new Map(), monthlyRows=new Set();
 const bindings=(k,id)=>k+'|'+id;
 function bind(k,local,source=null,list=null){local.id=String(local.id);const key=bindings(k,local.id);if(links.has(key))throw Error('شناسهٔ تکراری در داده‌های سایت: '+k);data[k].push(local);links.set(key,{source,list});}
 const catMap=new Map();
 function catId(name,type){
  const label=name||'بدون دسته';const key=type+'|'+label;
  if(catMap.has(key))return catMap.get(key);
  const i=seedNames.indexOf(name),id=i>=0?'c'+i:'webcat:'+key;
  catMap.set(key,id);bind('categories',{id,type,name:label,subs:[],icon:CATEGORY_SEED[i]?.[1]||'folder'});return id;
 }
 for(const c of budget.categories){const i=seedNames.indexOf(c.name),id=String(c.jaminoId||(i>=0?'c'+i:c.id));catMap.set(c.type+'|'+c.name,id);bind('categories',{id,type:c.type,name:c.name,subs:(c.subs||[]).map(s=>s.name??s),icon:c.jaminoIcon||CATEGORY_SEED[i]?.[1]||'folder'},c,budget.categories);}
 for(const [month,md] of Object.entries(store).filter(([k])=>/^\d{4}-\d{2}$/.test(k))){
  if(Number(md.budget)>0)bind('budgets',{id:md.jaminoBudgetId||'budget:'+month,month,cat:'all',amount:cents(md.budget)},md);
  for(const e of md.entries||[]){
   if(e.type==='expense'&&(e.category==='Ausflug'||e.tags?.includes('Ausflug'))){
    const owner='monat-'+month,id=owner+'-'+e.id;
    if(!monthlyTrips.has(owner))monthlyTrips.set(owner,{id:owner,startDate:month+'-01',endDate:month+'-'+new Date(Number(month.slice(0,4)),Number(month.slice(5)),0).getDate(),titles:new Set()});
    const trip=monthlyTrips.get(owner);
    if(e.title&&!['Aufenthalt','Transport','Essen','Ticket'].includes(e.title))trip.titles.add(e.title);
    const words=[e.title,e.subtitle,...Object.values(e.catSubtitles||{})].join(' ').toLowerCase();
    const group=/aufenthalt|hotel|unterkunft|miete/.test(words)?'stay':/transport|flug|bahn|taxi|bus|tanken|parken|mietwagen/.test(words)?'transport':/essen|restaurant|lebensmittel|verpflegung|supermarkt/.test(words)?'food':/ticket|museum|freizeit|aktivität|ausflug/.test(words)?'activities':'other';
    monthlyRows.add(id);
    bind('travelRows',{cat:travelNames[group],sub:'',payer:e.paidByFatima?'فاطمه':'من',currency:'EUR',rate:0,rial:0,...e.jamino,id,owner,date:e.date||trip.startDate,title:e.title||e.subtitle||'هزینه سفر',kind:'expense',amount:cents(e.amount),original:e.jamino?.currency&&e.jamino.currency!=='EUR'?e.jamino.original:cents(e.amount)},e,md.entries);
    continue;
   }
   bind('entries',{id:e.id,date:e.date||month+'-01',title:e.title||e.category||'ثبت',amount:cents(e.amount),type:e.type,cat:catId(e.category,e.type),sub:e.catSubtitles?.[e.category]||'',tags:(e.tags||[]).join('، '),note:e.description||'',payer:e.type==='expense'?(e.paidByFatima?'فاطمه':'من'):''},e,md.entries);
  }
 }
 for(const r of budget.recurring){bind('fixed',{id:r.id,title:r.title,cat:catId(r.category,r.type||'expense'),sub:r.jaminoSub||'',end:r.jaminoEnd||'',changes:[{month:r.startMonth||'2000-01',amount:cents(r.amount)},...(r.amountChanges||[]).map(c=>({month:c.startMonth,amount:cents(c.amount)}))]},r,budget.recurring);}
 for(const b of meta.budgets||[])bind('budgets',{...b},b,meta.budgets);
 const defaults=['خانواده ضیا','خانواده ابراهیمی نسب','خانواده منصور مقدم','امیرمحمد ابراهیمی نسب'];
 for(const id of new Set([...friendIds,...Object.keys(fs),...(meta.friends||[]).map(f=>f.id)])){
  const f=(meta.friends||[]).find(f=>f.id===id);bind('friends',{id,name:f?.name||defaults[friendIds.indexOf(id)]||id},f,meta.friends);
  for(const r of fs[id]||[])bind('friendRows',{id:r.id,owner:id,date:r.date,title:r.note||'تراکنش',kind:r.kind==='settlement'?'settle':'expense',payer:r.payer,currency:r.currency==='eur'?'EUR':'IRR',amount:r.currency==='eur'?cents(r.amount):Number(r.amount),rate:r.rate||null},r,fs[id]);
 }
 const projectedTrips=new Map([...monthlyTrips].map(([id,t])=>[id,{...t,title:t.titles.size===1?[...t.titles][0]:'سفر '+monthLabel(t.startDate.slice(0,7))}]));
 for(const t of tripBox.trips)projectedTrips.set(t.id,{...projectedTrips.get(t.id),...t});
 for(const t of projectedTrips.values()){
  bind('trips',{id:t.id,name:t.title,destination:t.destination||t.title,start:t.startDate,end:t.endDate,iran:!!t.jaminoIran,opening:t.jaminoOpening||0,budget:t.jaminoBudget||0},tripBox.trips.find(x=>x.id===t.id),tripBox.trips);
  for(const r of t.expenses||[])bind('travelRows',{...r.jamino,id:r.id,owner:t.id,date:r.date,title:r.description||'هزینه سفر',kind:'expense',cat:travelNames[r.category]||r.category,sub:r.jamino?.sub||'',payer:r.jamino?.payer||'من',amount:cents(r.amount),original:r.jamino?.currency&&r.jamino.currency!=='EUR'?r.jamino.original:cents(r.amount),currency:r.jamino?.currency||'EUR',rate:r.jamino?.rate||0,rial:r.jamino?.rial||0},r,t.expenses);
 }
 for(const r of meta.travelRows||[])bind('travelRows',{...r},r,meta.travelRows);
 if(!meta.hideIranTrip){
  const t={id:'iran',name:'سفر ایران',destination:'ایران',start:'2026-07-31',end:'2026-08-23',budget:0,iran:true,opening:Number(iran.accountBalanceRial??2798510103),...meta.iranTrip};
  bind('trips',t,iran);
  if(!meta.noIranOpening)bind('travelRows',{id:'iran-opening-mohsen',owner:'iran',date:t.start,title:'ماندهٔ آغازین محسن',kind:'openingClaim',cat:'',sub:'',payer:'محسن',amount:0,original:375000000,currency:'IRR',rate:0,rial:375000000});
  for(const [field,kind] of [['expenses','expense'],['settlements','pay'],['exchanges','exchange']])for(const r of iran[field]||[]){
   const currency=kind==='exchange'||r.originalCurrency==='eur'?'EUR':r.originalCurrency==='rial'?'IRR':'IRT';
   const rate=Number(r.exchangeRateAtEntryToman||r.exchangeRateToman||(r.exchangeRateUnit==='toman'?r.exchangeRateAtEntry:0)||iran.exchangeRate||0);
   const rial=Number(r.amountRial||0);const amount=kind==='pay'?0:cents(r.euroAmount||r.amountEuroAtEntry||(currency==='EUR'?r.originalAmount:rate?rial/10/rate:0));
   const [cat='',sub='']=String(r.category||'').split(' › ');
   bind('travelRows',{id:r.id,owner:'iran',date:r.date||t.start,title:r.description||r.note||r.category||(kind==='exchange'?'تبدیل ارز':'تسویه'),kind:kind==='pay'?(r.direction==='receive'?'receive':'pay'):kind,cat,sub,payer:personNames[r.paidBy||r.person]||r.person||r.paidBy||'من',amount,original:currency==='EUR'?amount:currency==='IRR'?rial:Math.round(rial/10),currency,rate,rial},r,iran[field]);
  }
 }
 function write(k,r,id,merged){
  const binding=links.get(bindings(k,id))||{},old=binding.source;
  if(binding.list&&old)binding.list.splice(binding.list.indexOf(old),1);
  const extra=()=>store.__jamino_mobile_v1??=(meta);
  if(k==='budgets'&&old&&!binding.list){delete old.budget;delete old.jaminoBudgetId;}
  if(id==='iran-opening-mohsen'&&k==='travelRows')extra().noIranOpening=true;
  if(!r){if(k==='trips'&&id==='iran'){delete store.__iran_special_trip_v1;extra().hideIranTrip=true;}return;}
  const name=merged.categories.find(c=>c.id===r.cat)?.name||'';
  function put(list,values){list.push({...old,...values});}
  switch(k){
   case 'categories':put(budget.categories,{id:old?.id||id,jaminoId:id,name:r.name,type:r.type,jaminoIcon:r.icon,subs:r.subs.map(s=>old?.subs?.find(x=>x.name===s)||{id:newId(),name:s})});break;
   case 'entries':{const md=store[r.date.slice(0,7)]??={};put(md.entries??=[],{id,type:r.type,amount:r.amount/100,title:r.title,date:r.date,category:name,tags:[...new Set([name,...(r.tags||'').split(/[,،]/).map(x=>x.trim()).filter(Boolean)])],catSubtitles:{...old?.catSubtitles,[name]:r.sub||''},description:r.note||'',paidByFatima:r.payer==='فاطمه'});break;}
   case 'fixed':{const [c,...changes]=r.changes;put(budget.recurring,{id,title:r.title,type:old?.type||'expense',category:name,budgetKey:name,amount:c.amount/100,startMonth:c.month,amountChanges:changes.map(c=>({startMonth:c.month,amount:c.amount/100})),jaminoEnd:r.end,jaminoSub:r.sub});break;}
   case 'budgets':if(r.cat==='all'){const md=store[r.month]??={entries:[]};md.budget=r.amount/100;md.jaminoBudgetId=id;}else put(extra().budgets??=[],r);break;
   case 'friends':put(extra().friends??=[],r);break;
   case 'friendRows':{const eur=r.currency==='EUR';put(fs[r.owner]??=[],{id,payer:r.payer,date:r.date,note:r.title,kind:r.kind==='settle'?'settlement':'expense',amount:eur?r.amount/100:r.amount,currency:eur?'eur':'irr',rate:r.rate,euroValue:eur?r.amount/100:r.rate?r.amount/r.rate:null,createdAt:old?.createdAt||Date.now()});break;}
   case 'trips':if(id==='iran'){store.__iran_special_trip_v1=iran;extra().hideIranTrip=false;extra().iranTrip=r;iran.accountBalanceRial=r.opening;}else{store.__vacations_v1=tripBox;put(tripBox.trips,{id,title:r.name,destination:r.destination,startDate:r.start,endDate:r.end,jaminoBudget:r.budget,jaminoIran:r.iran,jaminoOpening:r.opening,expenses:old?.expenses||[]});}break;
   case 'travelRows':{
    if(monthlyRows.has(id)&&r.kind==='expense'&&r.owner==='monat-'+r.date.slice(0,7)){
     put(binding.list,{id:old.id,title:r.title,date:r.date,amount:r.amount/100,paidByFatima:r.payer==='فاطمه',jamino:r});break;
    }
    if(r.owner==='iran'&&!r.kind.startsWith('opening')){
     store.__iran_special_trip_v1=iran;
     const common={id,date:r.date,amountRial:r.rial};
     if(r.kind==='expense')put(iran.expenses??=[],{...common,category:[r.cat,r.sub].filter(Boolean).join(' › '),originalCurrency:r.currency==='EUR'?'eur':'toman',originalAmount:r.currency==='EUR'?r.amount/100:r.rial/10,amountEuroAtEntry:r.amount/100,exchangeRateAtEntryToman:r.rate,description:r.title,paidBy:backKey(personNames,r.payer)});
     else if(r.kind==='exchange')put(iran.exchanges??=[],{...common,euroAmount:r.amount/100,exchangeRateToman:r.rate});
     else put(iran.settlements??=[],{...common,person:backKey(personNames,r.payer),direction:r.kind,note:r.title,originalCurrency:'rial',originalAmount:r.rial});
    }else if(r.kind==='expense'&&r.owner!=='iran'){let t=tripBox.trips.find(t=>t.id===r.owner);if(!t){const trip=merged.trips.find(x=>x.id===r.owner);t={id:r.owner,title:trip.name,startDate:trip.start,endDate:trip.end,expenses:[]};store.__vacations_v1=tripBox;tripBox.trips.push(t);}t.expenses??=[];t.expenses.push({id,date:r.date,description:r.title,category:backKey(travelNames,r.cat),amount:r.amount/100,jamino:r});}
    else put(extra().travelRows??=[],r);break;
   }
  }
 }
 return {data,write,fs};
}

function validBackup(d){
 const isText=x=>typeof x==='string', integer=x=>Number.isSafeInteger(x)&&x>=0;
 const record=x=>x&&typeof x==='object'&&isText(x.id)&&x.id.length>0;
 const month=x=>isText(x)&&/^\d{4}-(0[1-9]|1[0-2])$/.test(x);
 const date=x=>isText(x)&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(localDate(x).valueOf())&&localDate(x).getDate()===Number(x.slice(-2));
 const list=(x,fn)=>Array.isArray(x)&&x.every(r=>record(r)&&fn(r))&&new Set(x.map(r=>r.id)).size===x.length;
 if(!d||d.version!==1||!list(d.categories,c=>isText(c.name)&&['income','expense'].includes(c.type)&&Array.isArray(c.subs)&&c.subs.every(isText))||!list(d.friends,f=>isText(f.name))||!list(d.trips,t=>isText(t.name)&&date(t.start)&&date(t.end)&&t.end>=t.start&&integer(t.opening)&&integer(t.budget)))return false;
 const cat=id=>d.categories.some(c=>c.id===id);
 return list(d.entries,r=>date(r.date)&&integer(r.amount)&&r.amount>0&&cat(r.cat)&&['income','expense'].includes(r.type)&&isText(r.title))
 &&list(d.fixed,r=>cat(r.cat)&&isText(r.title)&&Array.isArray(r.changes)&&r.changes.length&&r.changes.every(c=>month(c.month)&&integer(c.amount)&&c.amount>0)&&(!r.end||month(r.end)))
 &&list(d.budgets,r=>month(r.month)&&(r.cat==='all'||cat(r.cat))&&integer(r.amount))
 &&list(d.friendRows,r=>date(r.date)&&d.friends.some(f=>f.id===r.owner)&&['me','them'].includes(r.payer)&&['EUR','IRR'].includes(r.currency)&&integer(r.amount)&&r.amount>0&&isText(r.title)&&['expense','settle'].includes(r.kind))
 &&list(d.travelRows,r=>date(r.date)&&d.trips.some(t=>t.id===r.owner)&&['expense','exchange','receive','pay','openingClaim','openingDebt'].includes(r.kind)&&integer(r.amount)&&integer(r.rial)&&integer(r.original)&&['EUR','IRT','IRR'].includes(r.currency)&&integer(r.rate)&&isText(r.title)&&isText(r.payer));
}

export {collections,cloudView,sameCloud,validBackup};
