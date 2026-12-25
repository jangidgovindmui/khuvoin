import {renderAnalytics} from './admin-analytics-view.mjs';
import { accountRequest, accountServiceAvailable } from '../account/edu-account-access.mjs';
const $=id=>document.getElementById(id);
const elem=(tag,label='',cls='')=>Object.assign(document.createElement(tag),{textContent:label,className:cls});
const actions=(...children)=>{ const d=elem('div','','actions');d.append(...children);return d; };
const display=v=>v==null||v===''?'Not recorded':String(v);
const date=v=>v&&Number.isFinite(new Date(v).getTime())?new Date(v).toLocaleString('en-IN'):'Not recorded';
const json=(method,body)=>({method,headers:{'Content-Type':'application/json'},...(body!==undefined?{body:JSON.stringify(body)}:{})});
const titles={'webpage-reviews':['Webpage Reviews','Choose which reviews visitors see first. Everyone’s rating still counts.'],reviews:['Reviews','App reviews go public immediately. Only admins can look up the reviewer’s account.'],overview:['Dashboard','Track registrations, installs, sessions and your most-read materials.'],users:['Users','Manage registered accounts and review saved student details.'],notices:['Notice Board','Manage announcements shown below the ad placement.'],ads:['Ads Manager','Manage image and video placements on the student dashboard.'],free:['Free Materials','Upload or edit free notes, books, syllabi and previous year papers.'],paid:['Paid Materials','Review catalogue listings and set prices. This does not enable checkout.'],cards:['Cards','Set cover images on the student dashboard and catalogue.']};
const entities={
 notices:{singular:'notice',fields:[['Title','title','text',true],['Notice text','text','textarea',true]]},
 ads:{singular:'ad',fields:[['Title','title','text',true],['Media type','mediaType',['image','video'],true],['Media URL','mediaUrl','url',true],['Destination URL (optional)','linkUrl','url'],['Image description','alt','text'],['Starts at (optional)','startsAt','datetime-local'],['Ends at (optional)','endsAt','datetime-local']]},
 cards:{singular:'card cover',fields:[['Card key','key','text',true],['Cover image URL','imageUrl','url',true]]}
};
const placement=[
 ['Catalogue section','kind',['university','board','exam','book'],true],['University','university','text'],
 ['Board','board','text'],['Exam','exam','text'],['Course','course','text'],['Class','grade','number'],
 ['Semester','semester','number'],['Year','year','number'],['Exam stage','stage','text'],
 ['Subject','subject','text'],['Unit','unit','text'],
 ['Type','materialType',['notes','book','syllabus','pyq','practicals','assignment','important-topics'],true],
 ['Material cover URL','imageUrl','url']
];
const profileLabels={displayName:'Name',mobile:'Mobile',kind:'Learning path',board:'Board',university:'University',institution:'School / College',grade:'Class',course:'Course',semester:'Semester',year:'Year',exam:'Government exam',district:'District',state:'State',age:'Age',gender:'Gender'};
function safeUrl(v, origins=null){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&(!origins||origins.includes(u.origin))?u.href:''}catch{return ''}}
function button(label,fn,cls=''){const b=elem('button',label,cls);b.type='button';b.addEventListener('click',()=>fn(b));return b}
function inputField([label,key,type,required],value){
 const wrap=elem('label',label);
 const field=elem(Array.isArray(type)?'select':type==='textarea'?'textarea':'input');
 field.name=key;field.required=!!required;
 if(Array.isArray(type)){
  for(const v of type){const o=elem('option',v);o.value=v;field.append(o)}
 }else if(type!=='textarea')field.type=type;
 if(type==='number')field.min='0';
 if(type==='textarea')field.rows=4;
 if(type==='datetime-local'&&value){const t=new Date(value);value=new Date(t.getTime()-t.getTimezoneOffset()*60000).toISOString().slice(0,16)}
 field.value=value??(Array.isArray(type)?type[0]:'');
 wrap.append(field);return wrap;
}
function formFields(f,spec,data){
 const grid=elem('div','','field-grid');
 for(const row of spec)grid.append(inputField(row,data[row[1]]));
 f.append(grid);
}
function values(f,spec){
 const d=new FormData(f);
 return Object.fromEntries(spec.map(([,k,t])=>{
  const v=String(d.get(k)??'').trim();
  return [k,t==='number'?(v===''?null:Number(v)):t==='datetime-local'?(v===''?null:new Date(v).getTime()):v];
 }));
}
export function makeConsole({api,auth,status,task,reauthenticate,onMaterials}){
 const area=$('extension'),modal=$('admin-modal'),body=$('admin-modal-body');
 let current=null,index=0,days=7;
 const show=(name)=>{
  if(!titles[name])return;
  close();current=name;const mark=++index;area.replaceChildren();
  for(const tab of document.querySelectorAll('[data-admin-view]'))tab.setAttribute('aria-pressed',String(tab.dataset.adminView===name));
  const [title,note]=titles[name];$('admin-title').textContent=title;$('admin-subtitle').textContent=note;
  $('catalog').hidden=!['free','paid'].includes(name);
  if(name==='free'||name==='paid'){onMaterials(name);return}
  const pending=elem('p','Loading…','panel'); pending.setAttribute('role','status'); area.append(pending);
  const showError=e=>{if(index!==mark)return;area.replaceChildren(elem('p',e.message||'This section could not load.','panel'))};
  const work=name==='overview'?overview(mark):name==='users'?users(mark):name==='reviews'?reviews(mark):name==='webpage-reviews'?webpageReviews(mark):entityList(name,mark);
  Promise.resolve(work).catch(showError);
 };
 const close=()=>{if(modal.open)modal.close();body.replaceChildren()};
 modal.addEventListener('close',()=>{if(!modal.open)body.replaceChildren()});
 function dialog(title,caption,children){
  close();const h=elem('h2',title);h.id='admin-modal-title';body.append(h);
  if(caption)body.append(elem('p',caption,'modal-info'));
  body.append(...children);
  if(!modal.open)modal.showModal();
 }
 function apply(f,label,fn,cls='primary'){
  const save=elem('button',label,cls);save.type='submit';
  const err=elem('p','','modal-info');err.setAttribute('role','status');
  const d=elem('div','','modal-actions');d.append(button('Cancel',close),save);f.append(d,err);
  f.onsubmit=async e=>{
   e.preventDefault();save.disabled=true;err.textContent='';
   try{await fn();close()}catch(error){err.textContent=error.message||'Could not save. Try again.'}
   finally{save.disabled=false}
  };
 }
 async function overview(mark){
  const range=elem('div','','panel admin-tools');
  const selector=inputField(['Reporting period','reportRange',['Last 7 days','Last 30 days']], 'Last '+days+' days');
  selector.querySelector('select').addEventListener('change',e=>{days=e.target.value.includes('30')?30:7;show('overview')});
  range.append(selector,elem('small','Figures are based on observed activity, not historic estimates.'));
  const charts=elem('section');
  const data=await api('analytics?days='+days);
  if(mark!==index)return;
  renderAnalytics(charts,data);
  area.replaceChildren(range,charts);
 }
 async function entityList(kind,mark){
  const d=await api('content/'+kind+'?limit=100');
  if(mark!==index)return;
  const container=elem('section','','panel'),desc=entities[kind];
  const top=actions(elem('h2',titles[kind][0]),button('Add '+desc.singular,()=>editEntity(kind), 'primary'));
  if(kind==='cards')top.append(button('Manage uploads',b=>void task(()=>uploads(),b)));
  container.append(top);
  const list=elem('div','','entity-list');container.append(list);
  const paint=data=>{
   for(const item of data.items??[]){
    const row=elem('article','','entity');
    row.append(elem('h3',item.title||item.key),elem('small',item.published?'Published':'Draft'));
    if(kind==='notices')row.append(elem('p',item.text||''));
    else{
     const figure=elem('figure'),source=safeUrl(item.mediaUrl||item.imageUrl);
     if(source){const a=elem('a','Open '+(item.mediaType==='video'?'video':'image'),'subtle mini');a.href=source;a.target='_blank';a.rel='noopener noreferrer';figure.append(a);row.append(figure)}
    }
    const remove=()=>askRemove(item.title||item.key,async()=>{await api('content/'+kind+'/'+encodeURIComponent(item.id),{method:'DELETE'});show(kind);});
    row.append(actions(button('Edit',()=>editEntity(kind,item),'mini'),button('Delete',remove,'mini danger')));
    list.append(row);
   }
  };
  if(!d.items?.length)list.append(elem('p','Nothing added yet.'));
  paint(d);
  if(d.nextOffset!=null){
   let next=d.nextOffset;
   container.append(button('Load more',b=>void task(async()=>{
    const more=await api('content/'+kind+'?limit=100&offset='+next);
    if(mark!==index)return;paint(more);next=more.nextOffset;b.hidden=next==null;
   },b)));
  }
  area.replaceChildren(container);
 }
 async function uploads(offset=0){
  const d=await api('content/media?limit=20&offset='+offset);
  if(current!=='cards')return;
  const list=elem('div','','entity-list');
  for(const item of d.items??[]){
   const row=elem('article','','entity');
   row.append(elem('h3',String(item.mime||'Image')+' · '+Math.ceil((item.bytes||0)/1024)+' KB'),
    elem('p',item.uploadedAt?date(item.uploadedAt):'Upload date unavailable'),
    actions(button('Delete if unused',()=>askRemove('uploaded image',async()=>{
     await api('content/media/'+encodeURIComponent(item.id),{method:'DELETE'});
     status('Unused image removed.');show('cards');
    },'Images still attached to an ad, card or material cannot be removed.'),'mini danger')));
   list.append(row);
  }
  if(!list.childElementCount)list.append(elem('p','No uploads on this page.'));
  const buttons=actions(button('Close',close));
  if(d.nextOffset!=null)buttons.append(button('More',b=>void task(()=>uploads(d.nextOffset),b)));
  dialog('Uploaded images','Remove unused images to free storage.',[list,buttons]);
 }
 function publishedFields(f,item){
  formFields(f,[['Display order','sort','number']],{sort:item.sort??0});
  const label=elem('label','Published on the app'),check=elem('input');check.type='checkbox';check.name='published';check.checked=!!item.published;label.append(check);f.append(label);
 }
 function imageUpload(f,{assetId,urlKey,assetKey}){
  const area=elem('div','','media-upload');
  const picker=elem('input');picker.type='file';picker.accept='image/jpeg,image/png,image/webp';
  const label=elem('label','Upload image · JPEG, PNG or WebP · up to 256 KB');label.append(picker);
  const clear=elem('label','Remove uploaded image'),check=elem('input');check.type='checkbox';clear.append(check);clear.hidden=!assetId;
  area.append(label,clear);
  if(assetId)area.append(elem('small','An uploaded image is attached. Upload a new image to replace it.'));
  const url=f.elements[urlKey];
  const sync=()=>{if(url){url.required=false;if(picker.files.length)check.checked=false}};
  picker.addEventListener('change',sync);sync();f.append(area);
  return {area,async values(draft){
   const file=picker.files[0];
   if(file){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size<1||file.size>256*1024)
     throw Error('Choose a JPEG, PNG or WebP image no larger than 256 KB.');
    const uploaded=await api('content/media',{method:'POST',headers:{'Content-Type':file.type},body:file});
    if(!uploaded.item?.id)throw Error('The image upload could not be confirmed.');
    draft[assetKey]=uploaded.item.id;
    draft[urlKey]='';
   }else if(check.checked||draft[urlKey])draft[assetKey]=null;
   else if(assetId)draft[assetKey]=assetId;
   return draft;
  }};
 }
 function editEntity(kind,item={}){
  const {singular,fields}=entities[kind],f=elem('form');
  formFields(f,fields,item);
  const art=kind==='ads'?imageUpload(f,{assetId:item.mediaAssetId,urlKey:'mediaUrl',assetKey:'mediaAssetId'}):kind==='cards'?imageUpload(f,{assetId:item.imageAssetId,urlKey:'imageUrl',assetKey:'imageAssetId'}):null;
  if(kind==='ads'){
   const toggle=()=>{const video=f.elements.mediaType.value==='video';art.area.hidden=video;f.elements.mediaUrl.required=video;};
   f.elements.mediaType.onchange=toggle;toggle();
  }
  publishedFields(f,item);
  if(kind==='cards')f.prepend(elem('p','Examples: other:universities, other:boards, other:exams, other:books or the exact key shown on the catalogue card.'));
  apply(f,'Save '+singular,async()=>{
   let draft={...values(f,fields),sort:Number(f.elements.sort.value)||0,published:f.elements.published.checked};
   if(kind==='ads'&&draft.mediaType==='video')draft.mediaAssetId=null;
   else if(art)draft=await art.values(draft);
   if(kind==='ads'&&!draft.mediaAssetId&&!draft.mediaUrl)throw Error('Add an image or a direct media URL.');
   if(kind==='cards'&&!draft.imageAssetId&&!draft.imageUrl)throw Error('Add a cover image or delete this cover to restore the default.');
   await api('content/'+kind+(item.id?'/'+encodeURIComponent(item.id):''),json(item.id?'PATCH':'POST',draft));
   show(kind);status('Saved '+singular+'.');
  });
  dialog((item.id?'Edit ':'New ')+singular,kind==='ads'?'Use a direct HTTPS image or MP4 URL. Check rights before publishing.':'Unsaved changes will not appear in the app.',[f]);
 }
 function askRemove(label,fn,description='This removes it from the app.'){
  const f=elem('form');
  apply(f,'Delete',fn,'danger');
  dialog('Delete '+label+'?',description,[f]);
 }
 async function material(item,refresh){
  try{
   const {item:data}=await api('content/catalog/'+encodeURIComponent(item.id));
   const valuesNow=data.placement||{semester:item.semester,materialType:item.material_type||item.kind};
   const f=elem('form');formFields(f,placement,valuesNow);
   const art=imageUpload(f,{assetId:valuesNow.imageAssetId,urlKey:'imageUrl',assetKey:'imageAssetId'});
   publishedFields(f,valuesNow);
   if(data.placement)f.append(button('Remove app listing',()=>askRemove(data.title,async()=>{
    await api('content/catalog/'+encodeURIComponent(item.id),{method:'DELETE'});refresh();
   },'The private PDF will remain in the admin catalogue.'),'danger'));
   apply(f,'Save listing',async()=>{
    const draft=await art.values(values(f,placement));
    const save={...draft,access:item.price_paise>0?'paid':'free',sort:Number(f.elements.sort.value)||0,published:f.elements.published.checked};
    await api('content/catalog/'+encodeURIComponent(item.id),json('PATCH',save));
    refresh();status('Material listing saved.');
   });
   dialog('App listing',data.title+' · '+data.status,[f]);
  }catch(e){status(e.message||'Listing service unavailable.')}
 }
 const userApi=(uid,suffix='',options)=>accountRequest(auth.currentUser,'/admin/users/'+encodeURIComponent(uid)+suffix,options);
 async function users(mark){
  if(!accountServiceAvailable)throw Error('User management is not connected to Firebase Admin yet. No account records or actions are available here.');
  const headers=['Registered email','Registration device','Current session devices','Registered','Status','Actions'];
  const section=elem('section','','panel container-table'),table=elem('table','','admin-table'),head=elem('thead'),row=elem('tr');
  for(const h of headers)row.append(elem('th',h));head.append(row);
  const listing=elem('tbody');table.append(head,listing);section.append(elem('h2','Registered accounts'),elem('p','Open Full details beside an account to see its saved student profile.','muted'),table);
  const load=button('Load more',b=>void task(()=>pull(next),b));section.append(load);
  let next=null;
  async function pull(cursor){
   const d=await accountRequest(auth.currentUser,'/admin/users'+(cursor?'?cursor='+encodeURIComponent(cursor):''));
   if(mark!==index)return;
   next=d.next??null; load.hidden=!next;
   if(!cursor)listing.replaceChildren();
   for(const u of d.users??[]){
    const line=elem('tr'),tds=[display(u.email),display(u.registrationDevice),u.currentSessions?.length?u.currentSessions.map(s=>display(s.device)).join(', '):'No recent session',date(u.registeredAt),display(u.status)];
    tds.forEach((v,i)=>{const td=elem('td',v);td.dataset.label=headers[i];line.append(td)});
    const action=elem('td');
    action.append(actions(
     button('Full details',()=>void userDetails(u.uid,u.email),'mini primary'),
     button(u.status==='blocked'?'Unblock':'Temp block',()=>blockUser(u),'mini'),
     button('Sign out sessions',()=>revokeUser(u),'mini'),
     button('Delete user',()=>deleteUser(u),'mini danger')
    ));
    line.append(action);listing.append(line);
   }
  }
  await pull();
  if(mark===index)area.replaceChildren(section);
 }
 async function userDetails(uid,email){
  const mark=index, actor=auth.currentUser;
  const pending=elem('p','Loading saved profile…','muted');
  pending.setAttribute('role','status');
  dialog('Account details',display(email),[pending,actions(button('Close',close))]);
  const stillOpen=()=>mark===index&&auth.currentUser===actor&&modal.open&&body.contains(pending);
  try{
   const {user:u}=await userApi(uid,'',{signal:AbortSignal.timeout(10000)});
   if(!stillOpen())return;
   if(!u||u.uid!==uid)throw Error('This account’s profile could not be loaded.');
   const d=elem('dl','','detail-grid'),photo=safeUrl(u.photoUrl,['https://lh3.googleusercontent.com','https://lh4.googleusercontent.com','https://lh5.googleusercontent.com','https://lh6.googleusercontent.com']);
   const children=[];
   if(photo){const img=elem('img','','profile-pic');img.src=photo;img.referrerPolicy='no-referrer';img.alt='Account photo';children.push(img)}
   const profileMessage={saved:'Saved student profile',legacy:'Older student profile. Only fields saved at the time are available.','not-saved':'This account has not saved a student profile yet.'}[u.profileStatus]||'Student profile';
   children.push(elem('p',profileMessage,'muted'));
   for(const [k,label] of Object.entries(profileLabels)){
    const v=u.profile?.[k]??u[k];
    d.append(elem('dt',label),elem('dd',v===null||v===undefined||v===''||v===0?'Not provided':String(v)));
   }
   children.push(d,actions(...((u.profileStatus==='saved'||(!u.profileStatus&&u.profile))?[button('Edit profile',()=>editUser(u),'primary')]:[]),button('Close',close)));
   dialog(u.displayName||'Account details',u.email||'Email not recorded',children);
  }catch{
   if(stillOpen())dialog('Account details',display(email),[
    elem('p','Saved profile could not be loaded. Try again.','muted'),
    actions(button('Retry',()=>void userDetails(uid,email),'primary'),button('Close',close))
   ]);
  }
 }
 async function webpageReviews(mark){
  const key='reviews/webpage';
  const data=await api(key+'?page=1');
  if(index!==mark)return;
  const root=elem('section','','panel wr-panel');
  const byId=rows=>rows.map(({id,revision})=>({id,revision}));
  let selected=data.selected.slice(),previous=byId(selected),page=1,more=data.more,waiting=false;
  const rows=data.rows.slice(),top=elem('div','','wr-top'),pool=elem('div','','wr-pool');
  const heading=elem('div','','wr-title'),count=elem('span','','wr-count'),note=elem('p','','wr-notice');
  note.setAttribute('role','status');
  const apply=button('Save order',async()=>{
   if(waiting)return;
   waiting=true;note.textContent='Saving…';paint();
   try{
    await api(key,json('POST',{previous,items:byId(selected)}));
    if(index!==mark)return;
    previous=byId(selected);note.textContent='Saved. The website now uses this order.';
   }catch(e){note.textContent=e.message||'Unable to save. Try again.'}
   finally{waiting=false;if(mark===index)paint()}
  },'primary');
  heading.append(elem('h2','Shown first'),count,apply);
  const load=button('Load more reviews',async()=>{
   if(waiting||!more)return;
   waiting=true;paint();
   try{
    const result=await api(key+'?page='+(page+1));
    if(mark!==index)return;
    for(const item of result.rows)if(!rows.some(x=>x.id===item.id))rows.push(item);
    page++;more=result.more;
   }catch(e){note.textContent=e.message||'Could not load more reviews.'}
   finally{waiting=false;if(mark===index)paint()}
  });
  function card(item){
   const wrap=elem('article','','wr-card');
   const content=elem('div','','wr-content'),meta=elem('div','','wr-meta');
   const stars=elem('strong','★'.repeat(item.stars)+'☆'.repeat(5-item.stars));
   stars.setAttribute('aria-label',item.stars+' out of 5');
   meta.append(stars,elem('span',date(item.updated)));
   const copy=elem('p',item.body);copy.dir='auto';
   content.append(meta,copy);wrap.append(content);
   return wrap;
  }
  function changed(message){
   note.textContent=message+' Save order to update the website.';
   paint();
  }
  function move(i,delta){
   const j=i+delta;
   if(waiting||j<0||j>=selected.length)return;
   [selected[i],selected[j]]=[selected[j],selected[i]];
   changed('Moved to position '+(j+1)+'.');
   const controls=top.children[j].querySelectorAll('button');
   (controls[delta<0?0:1].disabled?controls[delta<0?1:0]:controls[delta<0?0:1]).focus({preventScroll:true});
  }
  function paint(){
   count.textContent=selected.length+' / 5';
   apply.disabled=waiting||JSON.stringify(previous)===JSON.stringify(byId(selected));
   top.replaceChildren();pool.replaceChildren();
   if(!selected.length)top.append(elem('p','No reviews selected. All public reviews are available under View more.','muted'));
   selected.forEach((item,i)=>{
    const row=card(item);
    row.prepend(elem('span',String(i+1),'wr-rank'));
    const up=button('↑',()=>move(i,-1),'wr-arrow'),down=button('↓',()=>move(i,1),'wr-arrow');
    for(const [b,action] of [[up,'up'],[down,'down']]){
     b.setAttribute('aria-label','Move review '+(i+1)+' '+action);b.title='Move '+action;
    }
    up.disabled=waiting||!i;down.disabled=waiting||i===selected.length-1;
    const hide=button('Move to View more',()=>{
     selected.splice(i,1);
     if(!rows.some(x=>x.id===item.id))rows.unshift(item);
     changed('Moved out of the first list.');
    },'wr-hide');
    hide.disabled=waiting;
    row.append(actions(up,down,hide));top.append(row);
   });
   for(const item of rows){
    if(selected.some(x=>x.id===item.id))continue;
    const row=card(item);
    const add=button('Show first',()=>{
     if(waiting||selected.length>=5)return;
     selected.push(item);changed('Added at position '+selected.length+'.');
    });
    add.disabled=waiting||selected.length>=5;
    if(selected.length>=5)add.title='Move a selected review to View more to make room.';
    row.append(add);pool.append(row);
   }
   if(!pool.children.length)pool.append(elem('p',more?'Load more to see the remaining reviews.':'No other reviews.','muted'));
   load.hidden=!more;load.disabled=waiting;
  }
  root.append(heading,elem('p','Choose up to five reviews. Use the arrows to put them in order. The rest stay public under View more.','muted'),note,top,elem('h2','View more'),pool,load);
  paint();area.replaceChildren(root);
 }
 async function reviews(mark,state='approved',page=1){
  const data=await api('reviews?state='+state+'&page='+page);
  if(mark!==index)return;
  const refresh=(next,n)=>{const ticket=++index;void task(()=>reviews(ticket,next,n))};
  const root=elem('section','','panel'),bar=actions();
  for(const [key,caption] of [['approved','Published reviews'],['ratings','Ratings only']]){
   const b=button(caption,()=>refresh(key,1),state===key?'primary':'');b.setAttribute('aria-pressed',String(state===key));bar.append(b);
  }
  bar.append(button('Refresh',()=>refresh(state,page)));
  root.append(bar);
  if(!data.rows.length)root.append(elem('p',state==='approved'?'No published reviews on this page.':'No ratings on this page.'));
  for(const row of data.rows){
   const card=elem('article','','panel'),copy=elem('p',row.body);
   copy.dir='auto';copy.style.overflowWrap='anywhere';copy.style.whiteSpace='pre-wrap';
   const decide=(action,b)=>void task(async()=>{
    const keep=action==='removeText';
    if(!confirm(keep?'Delete the public review text and keep its star rating?':'Permanently delete this rating and any review? The public average will change if needed.'))return;
    await api('reviews',json('POST',{id:row.id,revision:row.revision,action}));
    if(mark!==index)return;
    status(keep?'Review deleted. Rating kept.':'Rating and review deleted.');
    refresh(state,!data.more&&data.rows.length===1?Math.max(1,page-1):page);
   },b);
   const controls=actions();
   if(row.authorUid)controls.append(button('View author',()=>void userDetails(row.authorUid,'Registered user'),'mini primary'));
   if(row.body)controls.append(button('Delete review only',b=>decide('removeText',b),'mini danger'));
   controls.append(button(row.body?'Delete rating & review':'Delete rating',b=>decide('delete',b),'mini danger'));
   card.append(elem('strong',row.stars+' / 5 · '+date(row.updated)),elem('p',row.authorUid?'Registered user':'Guest · no account linked','muted'));
   if(row.body)card.append(copy);
   card.append(controls);root.append(card);
  }
  if(page>1)root.append(button('Previous',()=>refresh(state,page-1)));
  if(data.more)root.append(button('Next',()=>refresh(state,page+1)));
  area.replaceChildren(root);
 }
 function editUser(u){
  const f=elem('form');
  const spec=Object.entries(profileLabels).filter(([k])=>!['age','gender'].includes(k)).map(([k,label])=>[label,k,['grade','semester','year'].includes(k)?'number':'text']);
  formFields(f,spec,u.profile);
  apply(f,'Save profile',async()=>{
   const diff=Object.fromEntries(Object.entries(values(f,spec)).filter(([k,v])=>v!==(u.profile[k]??(typeof v==='string'?'':null))));
   for(const k of ['grade','semester','year'])if(diff[k]===null)diff[k]=0;
   if(Object.keys(diff).length){await userApi(u.uid,'',json('PATCH',diff));show('users');status('Profile updated.')}
  });
  dialog('Edit student profile','Account email and identity are not changed here.',[f]);
 }
 function blockUser(u){
  const f=elem('form');const blocked=u.status==='blocked';
  const spec=[['Block for (minutes)','minutes','number',true]];
  if(!blocked){formFields(f,spec,{minutes:60});f.elements.minutes.min='5';f.elements.minutes.max='43200';}
  apply(f,blocked?'Unblock':'Block temporarily',async()=>{
   await userApi(u.uid,'/block',json('POST',{minutes:blocked?0:Number(f.elements.minutes.value)}));show('users');status('Account access updated.');
  });
  dialog(blocked?'Restore account access?':'Temporarily block user?',u.email||u.uid,[f]);
 }
 function revokeUser(u){
  const f=elem('form');apply(f,'Sign out all sessions',async()=>{
   await userApi(u.uid,'/revoke',{method:'POST'});show('users');status('Sessions revoked.');
  },'danger');
  dialog('Sign out all sessions?',(u.email||u.uid)+' will need to sign in again.',[f]);
 }
 function deleteUser(u){
  const f=elem('form'),spec=[['Type the registered email to confirm','confirmation','text',true]];
  formFields(f,spec,{});
  apply(f,'Delete account',async()=>{
   if(!u.email||String(f.elements.confirmation.value).trim()!==u.email)throw Error('The registered email must match exactly.');
   const token=await auth.currentUser?.getIdTokenResult();
   if(!token||!(Date.now()-Date.parse(token.authTime)<4.5*60_000))await reauthenticate();
   await userApi(u.uid,'',json('DELETE',{confirmUid:u.uid}));show('users');status('Account deleted.');
  },'danger');
  dialog('Permanently delete this account?',(u.email||u.uid)+' · Owner access and a recent sign-in are required.',[f]);
 }
 for(const b of document.querySelectorAll('[data-admin-view]'))b.onclick=()=>show(b.dataset.adminView);
 return {start:()=>show('overview'),clear:()=>{current=null;index++;close();area.replaceChildren();$('catalog').hidden=true;$('admin-title').textContent='Admin Console';$('admin-subtitle').textContent='Sign in to manage M EDUWORLD.';},material};
}
