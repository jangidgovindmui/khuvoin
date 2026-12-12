import {getContent} from './edu-content.mjs';
import {elem,link,external,image,catalogueHref,artwork,keyFor,legacyLink,renderMaterials} from './edu-directory.mjs';
import {studyPath} from './edu-folio-data.mjs';
const $=id=>document.getElementById(id);
const main=$('content'),panel=$('panel');
const paths={classroom:'M4 5h16v13H4zM8 20h8M8 9h8m-8 4h5',dashboard:'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z',library:'M4 5h6l2 2 2-2h6v14h-6l-2 2-2-2H4zM12 7v14',downloads:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',profile:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-8 16-8 16 0',study:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v6l4 2',games:'M7 7h10q3 0 4 4l1 4q0 3-3 2l-3-3H8l-3 3q-3 1-3-2l1-4q1-4 4-4zm0 3v4m-2-2h4m7-2h1m2 3h1',edit:'M4 16.5V20h3.5L19 8.5 15.5 5zM13.5 7l3.5 3.5m-1.5-5 1.3-1.3a1.4 1.4 0 0 1 2 0l1 1a1.4 1.4 0 0 1 0 2L19 8.5'};
const nav=[['Classroom','#classroom','classroom'],['Dashboard','#dashboard','dashboard'],['Library','./catalogue.html','library'],['Downloads','./downloads.html','downloads'],['Profile','#profile','profile']];
const edit='./account.html?view=profile&return=folio-profile';
let profile=null,content=null,seen=false,adIndex=0;
const current=()=>['dashboard','profile'].includes(location.hash.slice(1))?location.hash.slice(1):'classroom';
function icon(k){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',paths[k]||paths.library);svg.append(path);return svg;
}
const button=(label,fn,cls='btn out')=>{const e=elem('button',label,cls);e.type='button';e.addEventListener('click',fn);return e};
function navLink([label,url,key]){
 const a=link('',url,'nav-link');a.append(icon(key),elem('span',label));if(key===current())a.setAttribute('aria-current','page');return a;
}
function card(title,desc,url,key='library',art=''){
 const a=link('',url,'card');if(art){const i=image(art,'folio-card-art');a.append(i);}
 else{const mark=elem('span','','tile-icon');mark.append(icon(key));a.append(mark);}
 a.append(elem('h3',title),elem('p',desc));return a;
}
function loading(label){
 const b=elem('div','','box folio-content-loader');b.setAttribute('role','status');b.append(elem('span',label,'muted'));
 const track=elem('span','','edu-load-track');track.style.display='block';track.append(elem('span'));b.append(track);return b;
}
function noContent(text){return elem('p',text,'box muted')}
function mark(text,url,cls='btn out'){return link(text,url,cls)}
function noticeBoard(){
 const board=elem('section','','box notice-board folio-banner-notice'),top=elem('header'),group=elem('div');
 group.append(elem('h2','Notice Board'));
 top.append(group);board.append(top);
 if(!content){board.append(loading('Checking for notices…'));return board;}
 if(!content.notices.length){board.append(elem('p',content.available?'No published notices yet.':'Notices are temporarily unavailable.'));return board;}
 for(const n of content.notices){
  const row=elem('div','','notice-row');
  row.append(n.href?external(n.title,n.href):elem('strong',n.title),elem('p',n.text));board.append(row);
 }
 return board;
}
function updatesBox(){
 if(!content?.ads.length)return null;
 const ad=content.ads[adIndex%content.ads.length],card=elem('article','','box folio-ad');
 card.append(elem('h2','Updates'));
 const media=ad.mediaType==='video'?elem('video'):image(ad.mediaUrl);
 if(ad.mediaType==='video'){media.src=ad.mediaUrl;media.controls=true;media.playsInline=true;media.preload='metadata';}
 else media.alt=ad.alt||ad.title;
 card.append(media,ad.linkUrl?external(ad.title,ad.linkUrl):elem('p',ad.title));
 if(content.ads.length>1){
   const controls=elem('div','','reader-actions');
   controls.append(button('Previous',()=>{adIndex=(adIndex+content.ads.length-1)%content.ads.length;render()}),button('Next',()=>{adIndex=(adIndex+1)%content.ads.length;render()}));
   card.append(controls);
 }
 return card;
}
function classroom(path){
 const top=elem('header','','classroom-context'),sym=elem('span','','classroom-emblem'),info=elem('div','','classroom-meta'),pencil=link('',edit,'context-edit');
 sym.append(icon('classroom'));pencil.setAttribute('aria-label','Edit study path');pencil.title='Edit study path';pencil.append(icon('edit'));
 info.append(elem('p','YOUR STUDY SPACE','classroom-tag'),elem('h1','Classroom'),elem('p',path.label||'Set your study path to show relevant subjects.','classroom-path'));top.append(sym,info,pencil);
 main.append(top,elem('h2','My subjects','section-head'));
 if(!path.valid){main.append(noContent('Complete your student profile to see materials for your exact study path.'),mark('Edit study path',edit));return;}
 if(path.subjects.length){
  const shelf=elem('div','','grid');
  for(const s of path.subjects){
   const h=s.legacy&&s.count===legacyCount(s.name)?legacyLink('subject',profile.semester,s.name):
      catalogueHref(path.area,{...path.fields,subject:s.name,variant:s.variant});
   shelf.append(card(s.name,s.count?s.count+' '+(s.count===1?'material':'materials'):'Open subject',h,'library',content?artwork(content,keyFor('subject',path.fields.university||path.fields.board||path.fields.exam,path.fields.course,s.name)):''));
  }
  main.append(shelf);
 }else if(content){
  main.append(noContent(content.available?'No subjects match your study selection yet.':'The catalogue is temporarily unavailable.'));
  if(path.area==='university')main.append(mark('Browse course options',catalogueHref(path.area,path.fields)));
 }
 if(!content){main.append(loading('Loading your materials…'));return;}
 if(path.books.length){
  const shelf=elem('div','','folio-materials');main.append(elem('h2','My books','section-head'),shelf);renderMaterials(shelf,path.books,content);
 }
}
function legacyCount(name){
 const ord=['1st','2nd','3rd','4th','5th','6th'][Number(profile?.semester)-1];
 if(!ord||typeof resourcesData==='undefined')return 0;
 return resourcesData.filter(r=>String(r.course).toLowerCase()==='b.sc'&&String(r.semester).toLowerCase()===ord+' sem'&&String(r.subject).toLowerCase()===name.toLowerCase()&&/^https:\/\//i.test(r.link||'')).length;
}
function dashboard(path){
 const hero=elem('section','','hero brand-card'),corner=elem('span','','maruty-corner'),brand=image('./maruty-account-mark.png');brand.alt='MARUTY';brand.width=56;brand.height=56;
 corner.append(brand);hero.append(corner,elem('p','THE QUIET STUDY DESK','kicker'),elem('h1','Dashboard'),elem('p','Continue what you started, then see what’s next.'));
 const study=elem('div','','split'),learn=elem('article','','box'),room=elem('article','','box');
 learn.append(elem('p','CONTINUE LEARNING','kicker'),elem('h2',path.valid?'Your Classroom':'Set up your Classroom'),elem('p',path.label||'Finish your student profile to see your subjects.'),mark('Open Classroom','#classroom','btn'));
 room.append(elem('p','TODAY AT A GLANCE','kicker'),elem('h2','Make time to focus'),mark('Open Study Room','./study-room.html'));
 study.append(learn,room);main.append(hero,noticeBoard(),study);
 const update=updatesBox();if(update)main.append(update);
 const shelf=elem('div','','grid');main.append(elem('h2','Explore study materials','section-head'),shelf);
 for(const [key,title,desc] of [['university','Universities','Browse programmes and semesters'],['board','Boards','Find your class materials'],['exam','Exam prep','Explore practice materials'],['book','Books','Visit the reference shelf']]){
  shelf.append(card(title,desc,catalogueHref(key),'library',content?artwork(content,keyFor('area',key)):''));
 }
}
function profilePage(){
 const session=window.eduFolioSession?.own();
 if(!session){main.append(noContent('Your profile is currently unavailable.'));return;}
 const p=session.profile,box=elem('section','','box profile-summary'),top=elem('header'),identity=elem('div'),fields=elem('dl','','profile-fields');
 let photo;try{const u=new URL(session.photoURL);if(u.protocol==='https:'&&(u.hostname==='googleusercontent.com'||u.hostname.endsWith('.googleusercontent.com')))photo=u.href;}catch{}
 const initials=(p.displayName||'M').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0].toUpperCase()).join('')||'M';
 if(photo){const pic=image(photo,'profile-photo');pic.alt='Profile photo';pic.addEventListener('error',()=>top.prepend(elem('span',initials,'avatar profile-photo')),{once:true});top.append(pic);}
 else top.append(elem('span',initials,'avatar profile-photo'));
 identity.append(elem('h2',p.displayName||'Your profile'),elem('p',session.email,'profile-email'));
 top.append(identity,mark('Edit',edit));box.append(top);
 const school=p.kind==='school',exam=p.kind==='exam';
 const rows=[['Name',p.displayName],['Mobile number',p.mobile],['Study path',{college:'College',school:'School',self:'Self-study',exam:'Government exam'}[p.kind]], [school?'School board':exam?'Government exam':'University',school?p.board:exam?p.exam:p.university]];
 if(school||p.kind==='college')rows.push([school?'School':'College',p.institution]);
 if(school)rows.push(['Class',p.grade]);else if(!exam)rows.push(['Course',p.course],[p.year?'Year':'Semester',p.year||p.semester]);
 rows.push(['State / Union territory',p.state],['District',p.district]);
 for(const [key,val] of rows){const group=elem('div');group.append(elem('dt',key),elem('dd',val==null||val===''?'Not provided':String(val)));fields.append(group);}
 box.append(fields);main.append(box);
}
function render(){
 if(!profile)return;const view=current();
 main.replaceChildren();$('rail').replaceChildren(...nav.map(navLink));$('mobile-nav').replaceChildren(...nav.map(navLink));
 $('page-back').hidden=view==='classroom';$('profile-top-title').hidden=view!=='profile';
 $('notification-dot').hidden=seen||!content?.notices.length;
 const path=studyPath(profile,content?.catalog||[],typeof resourcesData==='undefined'?[]:resourcesData,typeof uorBscSubjects==='undefined'?[]:uorBscSubjects);
 if(view==='dashboard')dashboard(path);else if(view==='profile')profilePage();else classroom(path);
}
function menu(){
 $('panel-title').textContent='Menu';panel.className='navigation-panel';
 const footer=elem('footer','','menu-footer'),status=elem('p','','status');status.setAttribute('role','status');
 const end=button('Sign out',async()=>{end.disabled=true;status.textContent='Signing out…';try{if(!window.eduFolioSession)throw Error();await window.eduFolioSession.signOut();location.replace('./account.html?from=home');}catch{end.disabled=false;status.textContent='Could not sign out. Try again.';}},'sign-out');
 footer.append(end,status,elem('small','Developed by MARUTY TECHS'));
 $('panel-content').replaceChildren(...[...nav,['Study Room','./study-room.html','study'],['Gaming Room','./gaming-room.html','games']].map(navLink),footer);
 panel.showModal();
}
function alerts(){
 $('panel-title').textContent='Notifications';panel.className='notifications-panel';
 const footer=elem('div'),list=elem('div');
 if(!content){list.append(loading('Loading notifications…'));}
 else if(!content.notices.length)list.append(elem('p',content.available?'No notifications yet.':'Notifications are temporarily unavailable.'));
 else{
  footer.append(button('Mark all as read',()=>{seen=true;$('notification-dot').hidden=true;panel.close();}));
  for(const n of content.notices){const row=elem('div','','alert-item');row.append(elem('span',seen?'':'●','alert-state'),n.href?external(n.title,n.href):elem('strong',n.title));row.append(elem('small',n.text));list.append(row);}
 }
 $('panel-content').replaceChildren(footer,list);panel.showModal();
}
$('open-menu').onclick=menu;$('open-notifications').onclick=alerts;$('close-panel').onclick=()=>panel.close();
$('page-back').onclick=()=>{location.hash='classroom';};
panel.addEventListener('click',e=>{if(e.target.closest('a'))panel.close();});
window.addEventListener('hashchange',()=>{render();main.focus({preventScroll:true});window.scrollTo(0,0);});
let started=false;
function start(data){
 if(started||!data)return;started=true;profile=data;render();
 getContent().then(c=>{content=c;render();});
}
window.addEventListener('edu:profile',e=>start(e.detail));
start(window.eduProfile);
