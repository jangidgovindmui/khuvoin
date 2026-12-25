export const primaryNavigation=Object.freeze([
 ['Classroom','#classroom','classroom'],['Dashboard','#dashboard','dashboard'],
 ['Library','#library','library'],['Purchased','#purchased','purchased'],['Profile','#profile','profile']
]);
export const menuNavigation=Object.freeze([
 ['Switch Classroom',null,'switch-classroom'],
 ['Subscriptions','#subscriptions','subscriptions'],
 ['Downloads','#downloads','downloads'],
 ['Personalize',null,'personalization'],
 ['Share',null,'share'],
 ['Purchase History','#purchase-history','purchase-history'],
 ['Rate M Eduworld',null,'rate'],
 ['Help & Feedback',null,'help'],
 ['Terms and Conditions',null,'terms'],
 ['About App',null,'about'],
 ['Become Partner','#become-partner','become-partner']
]);
export const dashboardPanels=Object.freeze({
 results:{title:'Result Centre',subtitle:'Find results and older result archives from official exam sources.',label:'Results',icon:'results'},
 'exam-forms':{title:'Exam Form Centre',subtitle:'Find official application portals and currently listed forms.',label:'Exam Forms',icon:'exam-forms'},
 'answer-keys':{title:'Answer Key Centre',subtitle:'Find official answer-key releases and provider notices.',label:'Answer Keys',icon:'answer-keys'},
 career:{title:'Explore Career Opportunities',subtitle:'Explore next steps based on your qualification.',label:'Career Opportunities',icon:'career'},
 'study-path':{title:'Explore Your Study Path',subtitle:'Compare study routes, prerequisites and what you can do next.',label:'Explore Your Study Path',icon:'study-path'}
});
export const isDashboardPanel=route=>Object.hasOwn(dashboardPanels,route);
export const isMenuPage=route=>['subscriptions','become-partner','downloads','purchase-history'].includes(route);
export function routeFor(hash){
 const route=String(hash||'').slice(1).split('?')[0];
 return primaryNavigation.some(row=>row[2]===route)||(route==='study'||route==='gaming-room')||isMenuPage(route)||isDashboardPanel(route)?route:'classroom';
}

const confirmedStates=new Set(['paid','captured','refunded','partially_refunded']);
const timestamp=value=>{
 const time=typeof value==='number'&&Number.isSafeInteger(value)?value:typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value)?Date.parse(value):NaN;
 return Number.isFinite(time)&&time>0&&time<=8.64e15?time:null;
};
const cleanText=value=>typeof value==='string'?value.trim().slice(0,240):'';
export function purchaseRecords(payload,now=Date.now()){
 // No trusted feed is connected today. Only accept data from authenticated order and entitlement records.
 if(!Array.isArray(payload))return null;
 const rows=[];
 for(const r of payload){
  if(!r||!confirmedStates.has(r.status))continue;
  const title=cleanText(r.title),id=cleanText(r.id);if(!title||!id)continue;
  const bought=timestamp(r.purchasedAt),until=timestamp(r.expiresAt),starts=timestamp(r.startsAt);
  const active=r.accessStatus==='active'&&r.status!=='refunded'&&(r.startsAt==null||(starts!==null&&starts<=now))
   &&(until!==null?until>now:r.expiresAt==null&&r.accessTerm==='lifetime');
  const amount=Number.isSafeInteger(r.amountPaidMinor)&&r.amountPaidMinor>=0&&r.currency==='INR'
   ?new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(r.amountPaidMinor/100):'Not recorded';
  const duration=Number.isSafeInteger(r.durationDays)&&r.durationDays>0
   ?r.durationDays+' '+(r.durationDays===1?'day':'days'):r.accessTerm==='lifetime'?'Lifetime':'Not recorded';
  let materialHref='';
  if(active&&typeof r.materialHref==='string'&&/^#(?:library|classroom)\?[^\s]+$/.test(r.materialHref))materialHref=r.materialHref;
  rows.push({id,title,bought,until,active,amount,duration,materialHref});
 }
 rows.sort((a,b)=>(b.bought||0)-(a.bought||0));
 const seen=new Set();return rows.filter(row=>!seen.has(row.id)&&seen.add(row.id));
}
const formatDay=value=>value===null?'Not recorded':new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeZone:'Asia/Kolkata'}).format(value);
export function mountPurchased(main,elem,{history=false,records=null,now=Date.now(),receiptIcon}={}){
 const page=elem('section','','folio-purchased'+(history?' folio-purchase-history':''));
 const hero=elem('header','','hero brand-card purchased-hero');
 const corner=elem('span','','maruty-corner'),brand=elem('img');
 brand.src='./maruty-account-mark.png';brand.alt='MARUTY';brand.width=56;brand.height=56;corner.append(brand);
 const heading=elem('h1',history?'Purchase History':'Purchased');if(history)heading.tabIndex=-1;
 hero.append(corner,heading,elem('p',history?'Review past purchases, prices and access periods.':'Study materials you can currently access.'));
 page.append(hero);
 const rows=purchaseRecords(records,now),shown=history?rows:rows?.filter(row=>row.active);
 if(!shown?.length){
  const empty=elem('section','','box purchased-empty');
  const title=rows===null?(history?'Purchase history isn’t available yet':'Purchased access isn’t available yet'):(history?'No confirmed purchases yet':'No active purchases');
  const message=rows===null?'This app does not currently display verified account purchases. Free study materials are available in Classroom and Library.'
   :(history?'Confirmed orders will appear here with their original price and access period.':'Only purchased materials with current access appear here. Past orders are in Menu → Purchase History.');
  if(history){
   const symbol=elem('div','','purchase-history-empty-icon'),copy=elem('div');
   symbol.setAttribute('aria-hidden','true');if(receiptIcon)symbol.append(receiptIcon());
   copy.append(elem('h2','No receipts to display'),elem('p',rows===null?'Verified purchase records aren’t connected yet. Receipts will appear here when they’re available.':'Your confirmed purchases will appear here with their date, price and access period.'));
   empty.append(symbol,copy);
  }else empty.append(elem('h2',title),elem('p',message));
  page.append(empty);
 }else{
  const list=elem('ul','','purchase-records');list.setAttribute('aria-label',history?'Confirmed orders':'Materials with active access');
  for(const row of shown){
   const card=elem('li','','box purchase-record'),details=elem('dl','','purchase-details');card.append(elem('h2',row.title));
   const expiry=row.duration==='Lifetime'&&row.until===null?'No expiry':formatDay(row.until);
   const fields=history?[['Purchased on',formatDay(row.bought)],['Amount paid',row.amount],['Access period',row.duration],['Access ends',expiry]]:[['Access ends',expiry]];
   for(const [label,value] of fields){const field=elem('div');field.append(elem('dt',label),elem('dd',value));details.append(field);}
   card.append(details);
   if(row.materialHref&&!history){const open=elem('a','View material','btn');open.href=row.materialHref;card.append(open);}
   list.append(card);
  }
  page.append(list);
 }
 main.append(page);
}
