import {getContent,isUniRajBA,uniRajBASubjects,isUniRajBCA,uniRajBCASubjects,bcaSchemeNote,scoped} from './edu-content.mjs?v=bca-1';
import {
  artwork,catalogueHref,classFor,elem,external,image,keyFor,labels,legacyCompatible,legacyLink,
  link,missing,normal,periodFor,selection,strings,tile
} from './edu-directory.mjs';

const legacy=document.getElementById('subjects');
const personal=document.getElementById('profile-subjects');
const more=document.getElementById('edu-other-grid');
const adBox=document.getElementById('edu-ads');
const noticeBox=document.getElementById('edu-notices');
const intro=document.querySelector('.desk-intro>p');
const oldFilters=document.querySelector('nav.desk-shortcuts');
const currentAccess=new URLSearchParams(location.search).get('access');
let content=null, profile=window.eduProfile||null, chosen='',access=['free','paid'].includes(currentAccess)?currentAccess:'';

window.addEventListener('edu:profile',event=>{
  profile=event.detail || window.eduProfile || null;
  chosen=''; drawProfile();
});
for(const [kind,text] of Object.entries({university:'Browse courses and subjects',board:'Find your class materials',exam:'Prepare by exam and topic',book:'Explore published books'})) {
  more.append(tile(labels[kind],text,catalogueHref(kind),kind,''));
}
getContent().then(data=>{
  content=data;
  drawUpdates();
  const areas=[...more.children];
  [...Object.keys(labels)].forEach((kind,i)=>{
    const imageUrl=artwork(data,keyFor('area',kind));
    if(imageUrl){areas[i].prepend(image(imageUrl,'edu-art')); areas[i].classList.add('edu-has-art');}
  });
  drawProfile();
});
drawProfile();

function drawUpdates() {
  const slots=content.ads;
  if(slots.length) {
    adBox.hidden=false;
    const media=adBox.querySelector('.edu-media');
    const switcher=adBox.querySelector('.edu-media-switch');
    const output=switcher.querySelector('output');
    let active=0;
    function draw(){
      const current=slots[active];
      media.replaceChildren();
      const tile=current.mediaType==='video'?elem('video'):image(current.mediaUrl);
      if(current.mediaType==='image')tile.alt=current.alt||current.title;
      else { tile.src=current.mediaUrl;tile.controls=true;tile.preload='metadata';tile.playsInline=true;tile.setAttribute('aria-label',current.title); }
      media.append(tile);
      const foot=elem('p',current.linkUrl?'':current.title,'edu-subtitle');
      if(current.linkUrl)foot.append(external(current.title,current.linkUrl));
      media.append(foot);
      output.textContent=(active+1)+' of '+slots.length;
    }
    switcher.hidden=slots.length<2;
    adBox.querySelector('#edu-ad-prev').onclick=()=>{active=(active+slots.length-1)%slots.length;draw()};
    adBox.querySelector('#edu-ad-next').onclick=()=>{active=(active+1)%slots.length;draw()};
    draw();
  }
  if(content.notices.length){
    const ul=noticeBox.querySelector('ul');ul.replaceChildren();
    for(const row of content.notices) {
      const li=elem('li'), title=elem('strong',row.href?'':row.title);
      if(row.href) title.append(external(row.title,row.href));
      li.append(title,elem('p',row.text,'edu-subtitle'));ul.append(li);
    }
    noticeBox.hidden=false;
  }
}
function drawProfile(){
  const type=profile?.kind;
  const configurable=['school','college','self','exam'].includes(type);
  const compatible=configurable&&['self','college'].includes(type)&&!profile.year&&legacyCompatible(profile.course,profile.university);
  const knownProfile=configurable&&Boolean(profile.course||profile.board||profile.exam);
  legacy.hidden=knownProfile&&!compatible;
  oldFilters.hidden=legacy.hidden;
  personal.hidden=!knownProfile;
  if(!knownProfile)return;
  const controls=elem('div','','edu-controls'),tags=elem('div'),title=elem('h2','','edu-section-title');
  const shelf=elem('div','','edu-grid');
  const library=elem('div');
  const cardArts=content||{};
  const where=type==='school'?profile.board:type==='exam'?profile.exam:profile.university;
  for(const each of [...new Set([where,profile.institution].filter(Boolean))])tags.append(elem('span',each,'edu-profile-tag'));
  const fields={};
  let area,period='',cl='',course='',examStage='';
  if(type==='school'){
    area='board';fields.board=profile.board;
    title.textContent=profile.board||'School materials';
    cl=String(profile.grade||'');fields.grade=cl;
  } else if(type==='exam') {
    area='exam';fields.exam=profile.exam;
    title.textContent=profile.exam||'Government exam materials';
    examStage=profile.stage||'';
  } else {
    area='university';fields.university=profile.university;fields.course=profile.course;
    title.textContent=profile.course||'Your course';
    course=profile.course||'';
    period=profile.semester?'Semester '+profile.semester:profile.year?'Year '+profile.year:'';
  }
  const all=scoped(content?.catalog||[],{...fields,kind:area,grade:''});
  const urlFields={...fields};
  if(type==='school') {
    const choices=[...new Set([cl,...strings(all,'grade')].filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'en-IN',{numeric:true}));
    const actual=chosen||cl||String(choices[0]||'');
    if(choices.length)controls.append(selection('Class',choices.map(x=>[String(x),classFor(x)]),actual,v=>{chosen=v;drawProfile()}));
    urlFields.grade=actual;
  } else if(type==='exam') {
    const choices=strings(all,'stage');
    const stage=chosen||examStage;
    if(choices.length)controls.append(selection('Exam stage',[['~','All stages'],...choices.map(v=>[v,v])],stage||'~',v=>{chosen=v;drawProfile()}));
    urlFields.stage=stage==='~'?'':stage;
  } else if(!compatible) {
    const schemePeriods=(isUniRajBA(course,where)||isUniRajBCA(course,where))?Array.from({length:6},(_,i)=>'Semester '+(i+1)):[];
    const periods=[...new Set([period,...schemePeriods,...all.map(periodFor)].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'en-IN',{numeric:true}));
    const actual=chosen||period||periods[0]||'';
    if(periods.length)controls.append(selection('Semester or year',periods.map(x=>[x,x]),actual,v=>{chosen=v;drawProfile()}));
    urlFields.period=actual;
  } else {
    const select=legacy.querySelector('#semester');
    const url=new URLSearchParams(location.search);
    const explicit=url.has('sem');
    if(!explicit&&profile.semester&&select && Number(select.value)!==Number(profile.semester) && Number(profile.semester)<=6) {
      select.value=String(profile.semester);
      select.dispatchEvent(new Event('change'));
    }
    urlFields.period='Semester '+(select?.value||profile.semester||3);
    if(!legacy.querySelector('.edu-legacy-header') && where) {
      const heading=legacy.querySelector('.course-box>div');
      const label=elem('p',where,'edu-legacy-header');
      heading?.prepend(label);
    }
    if(select && !select.dataset.profileChangeBound){
      select.dataset.profileChangeBound='yes';select.addEventListener('change',drawProfile);
    }
    for(const f of oldFilters.querySelectorAll('[data-material-filter]')) {
      if(!f.dataset.profileChangeBound){
        f.dataset.profileChangeBound='yes';
        f.addEventListener('click',()=>{
          access=new URLSearchParams(location.search).get('access')||'';
          drawProfile();
        });
      }
    }
  }
  urlFields.access=access;
  const displayed=scoped(all,{grade:urlFields.grade,stage:urlFields.stage,access})
    .filter(r=>!urlFields.period || periodFor(r)===urlFields.period);
  if(!compatible){
    for(const [key,t] of [['','All materials'],['free','Free'],['paid','Paid']]){
      const b=elem('button',t,'edu-control');b.type='button';
      b.setAttribute('aria-pressed',String(access===key));b.onclick=()=>{access=key;drawProfile()};controls.append(b);
    }
  }
  const groups=area==='university'&&!where?strings(displayed,'university'):[where||''];
  for(const institution of groups){
   const group=area==='university'?scoped(displayed,{university:institution}):displayed;
   const subjects=strings(group,'subject');
   if(area==='university')for(const name of [...uniRajBASubjects(course,institution,urlFields.period,access),...uniRajBCASubjects(course,institution,urlFields.period,access)])if(!subjects.some(s=>normal(s)===normal(name)))subjects.push(name);
   for(const subject of subjects){
    const count=scoped(group,{subject}).length;
    const href=catalogueHref(area,{...urlFields,subject,...(area==='university'?{university:institution}:{})});
    const suffix=area==='university'&&!where?' · '+institution:'';
    const desc=count?count+' '+(count===1?'material':'materials'):content?.available?'No material yet':'Published materials unavailable';
    shelf.append(tile(subject,desc+suffix,href,'subject',artwork(cardArts,keyFor('subject',institution||where,course,subject))));
   }
  }
  const browse=catalogueHref(area,urlFields);
  library.className='edu-profile-footer';
  library.append(link('Browse '+labels[area],browse,'edu-control'));
  if(!compatible && intro) intro.textContent='Open a subject from your study path or explore the complete library below.';
  personal.replaceChildren(elem('span','Your study path','edu-kicker'),title,tags,controls);
  if(area==='university'&&isUniRajBA(course,where))personal.append(elem('p','Subject reference: UniRaj 2025–26. Options may vary by college and batch.','edu-subtitle'));
  if(area==='university'&&isUniRajBCA(course,where))personal.append(elem('p',bcaSchemeNote,'edu-subtitle'));
  if(shelf.childElementCount) {
    if(compatible)personal.append(elem('p','More published materials','edu-subtitle'));
    personal.append(shelf);
  } else if(!compatible) personal.append(missing(content?.available?'No published material matches this selection yet.':content?'Your library could not be loaded.':'Checking for materials…'));
  personal.append(library);
}
