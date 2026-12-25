import {prepareShareLogo,openDeviceShare,shareCopy} from '../shared/edu-share-app.mjs?v=4';
import {profileDetails,buildProfileEditor} from '../account/edu-profile-editor.mjs?v=public-179';
import {loadReadingPreferences,saveReadingPreferences} from '../reader/edu-reading-preferences.mjs?v=3';
import {mountDownloadSettings} from '../reader/edu-download-settings.mjs?v=1';
import {noticeTypes,loadNoticePreferences,saveNoticePreferences,visibleNotices,noticeReadId,loadNoticeReads,saveNoticeReads} from '../account/edu-notification-preferences.mjs?v=2';
import {createAppLanguage,languageOptions} from './edu-app-language.mjs?v=4';
import {mountPartner} from './edu-partner.mjs?v=8';
import {mountSubscriptions} from './edu-subscriptions.mjs?v=3';
import {maxClassrooms,primaryClassroomId,classroomTypes,classroomAlphabet,classroomLetter,classroomStoreKey,restoreClassrooms,addClassroom,removeClassroom} from './edu-classrooms.mjs?v=4';
import {programmeTracks,programmeId} from '../library/edu-uor-programmes.mjs?v=national-catalogue-23';
import {examList} from '../library/edu-government-exams.mjs?v=2';
import {boardList} from '../library/edu-school-boards.mjs';
import {preferenceKey,restorePreference,subjectPreferences,changePreference} from './edu-classroom-preferences.mjs?v=1';
import {primaryNavigation as nav,menuNavigation,routeFor,isMenuPage,mountPurchased,dashboardPanels,isDashboardPanel} from './edu-folio-navigation.mjs?v=reviews-1';
import {subjectTile,renderSubjectScreen} from './edu-shared-subjects.mjs?v=production-179';
import {exploreHeading,exploreParent,universityEntries} from '../library/edu-library-explore.mjs?v=179';
import {mountStudyRoom,connectStudyIndicator} from '../study/edu-folio-study-room.mjs?v=wellbeing-1';
import {mountStudyWellbeing} from '../dashboard/edu-folio-wellbeing.mjs?v=1';
import {mountExamHub} from '../dashboard/edu-dashboard-exam-panels.mjs?v=1';
import {mountPathExplorer} from '../dashboard/edu-dashboard-pathways.mjs?v=1';
import {mountDownloads} from '../reader/edu-folio-downloads.mjs?v=settings-storage-146';
import {getContent} from '../library/edu-content.mjs?v=production-179';
import {elem,link,external,image,catalogueHref,artwork,keyFor} from '../library/edu-directory.mjs?v=cover-label-1';
import {studyPath,legacyTermFor,mergeLegacyRows,classroomMaterials} from './edu-folio-data.mjs?v=classroom-partner-application-139';
import {sources as materialSources} from '../reader/material-sources.js?v=production-179';
const $=id=>document.getElementById(id);
const main=$('content'),panel=$('panel');
prepareShareLogo();
const appLanguage=createAppLanguage(()=>window.localStorage);
const uiText=text=>appLanguage.t(text);
connectStudyIndicator($('study-timer-strip'));
const menuInfoIcons=Object.freeze({
 rate:'M12 2.8l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9Z',
 reading:'M3 5h6a3 3 0 0 1 3 3v12a4 4 0 0 0-4-3H3zm18 0h-6a3 3 0 0 0-3 3m0 12a4 4 0 0 1 4-3h5z',
 notices:'M18 8a6 6 0 0 0-12 0v6l-2 3h16l-2-3zm-8 12c1 2 3 2 4 0',
 storage:'M4 6h16v6H4zm0 6h16v6H4zM7 9h.01m0 6h.01',
 logout:'M10 4H4v16h6m5-12 4 4-4 4m-6-4h10',
 language:'M3 5h12M9 3v2m-4 2c1 4 4 7 8 9m0-9c-1 4-4 8-9 10m10 4 4-10 4 10m-6.5-3h5',
 help:'M4 12v-1a8 8 0 1 1 16 0v1M4 12h3v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 1-2zm16 0h-3v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-1-2zM19 18c0 2-2 3-5 3h-2',
 'become-partner':'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M13.5 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0M19 8v8M15 12h8',
 subscriptions:'M4 9l4 3 4-7 4 7 4-3-2 9H6zM7 21h10',
 faq:'M21 11c0 4-4 7-9 7H8l-4 3v-5c-1.5-1.2-2-3-2-5 0-4 4.5-7 10-7s9 3 9 7zM9 9a2.7 2.7 0 0 1 5 1c0 1.8-2 2-2 3m0 2h.01',
 terms:'M9 4h-3a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3M9 6h6V3H9zM8 12l1.5 1.5L13 10m-5 7 1.5 1.5L13 15m3-3h1m-1 5h1',
 about:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 11v5m-1-5h1m-1 5h3m-2-8h.01'
});
const paths={'sound-on':'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10','sound-muted':'M4 9h4l5-4v14l-5-4H4zM16 10l5 5m0-5-5 5','switch-classroom':'M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4',theme:'M17.3 12.5A6.5 6.5 0 0 1 11.5 5a7 7 0 1 0 7.5 8.2 6.3 6.3 0 0 1-1.7-.7zM17 3v2m0 4v2m-4-4h2m4 0h2',share:'M8 11l8-4m-8 6 8 4M8 12a2 2 0 1 0-4 0 2 2 0 0 0 4 0zm12-6a2 2 0 1 0-4 0 2 2 0 0 0 4 0zm0 12a2 2 0 1 0-4 0 2 2 0 0 0 4 0z',history:'M5 4h14v16l-2-1.5-2 1.5-3-1.5-3 1.5-2-1.5L5 20zM8 8h8m-8 4h8m-8 4h4',personalization:'M4 7h16M4 12h16M4 17h16M8 5v4m8 1v4m-5 1v4',classroom:'M4 5h16v13H4zM8 20h8M8 9h8m-8 4h5',dashboard:'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z',library:'M4 5h6l2 2 2-2h6v14h-6l-2 2-2-2H4zM12 7v14',purchased:'M5 4h14v16l-2-1.5-2 1.5-3-1.5-3 1.5-2-1.5L5 20zM8 8h8m-8 4h8m-8 4h4',downloads:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',profile:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-8 16-8 16 0',study:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v6l4 2',games:'M7 7h10q3 0 4 4l1 4q0 3-3 2l-3-3H8l-3 3q-3 1-3-2l1-4q1-4 4-4zm0 3v4m-2-2h4m7-2h1m2 3h1',edit:'M4 16.5V20h3.5L19 8.5 15.5 5zM13.5 7l3.5 3.5m-1.5-5 1.3-1.3a1.4 1.4 0 0 1 2 0l1 1a1.4 1.4 0 0 1 0 2L19 8.5'};
const edit='./account.html?view=profile&return=folio-profile';
let menuPageOrigin='#classroom',menuPageFromMenu='',lastNavigationHash=location.hash;
let profile=null,content=null,adIndex=0,legacyCloud=[],legacyPending=false;
const staticRows=()=>typeof resourcesData==='undefined'?[]:resourcesData;
const mergedLegacy=()=>mergeLegacyRows(staticRows(),legacyCloud);
const studentScope=()=>{const own=window.eduFolioSession?.own();return own?.uid||own?.email?.trim().toLowerCase()||'private-preview';};
let classrooms=restoreClassrooms('');
const extraClassroom=()=>classrooms.rows.find(row=>row.id===classrooms.active);
const makePath=()=>studyPath(extraClassroom()?.path||profile,content?.catalog||[],mergedLegacy(),typeof uorBscSubjects==='undefined'?[]:uorBscSubjects);
const classroomSearch=()=>new URLSearchParams(location.hash.split('?')[1]||'');
const current=()=>routeFor(location.hash);
const localCatalogueHref=(kind,fields)=>'#library'+catalogueHref(kind,fields).slice(catalogueHref(kind,fields).indexOf('?'));
let catalogueRenderer=null,catalogueUnavailable=false;
const librarySearch=()=>location.hash.split('?')[1]||'';
const dashboardGlyphs={
 results:'M6 3h12v18H6zM9 15l2 2 4-5M9 7h6',
 'exam-forms':'M6 3h9l3 3v15H6zM14 3v4h4M9 11h6M9 15h6M9 18h3',
 'answer-keys':'M4 6h7v12H4zM13 6h7v12h-7zM6 10h3M6 14h3M15 10l1 1 2-2M15 14h3',
 career:'M3 8h18v12H3zM8 8V5h8v3M3 13h18M10 12v3h4v-3',
 'study-path':'M6 5h12M6 12h7M6 19h12M17 9l3 3-3 3M3 5h.01M3 12h.01M3 19h.01'
};
function icon(k){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',menuInfoIcons[k]||dashboardGlyphs[k]||paths[k]||paths.library);svg.append(path);return svg;
}
const button=(label,fn,cls='btn out')=>{const e=elem('button',label,cls);e.type='button';e.addEventListener('click',fn);return e};
function navLink([label,url,key]){
 const a=link('',url,'nav-link');a.append(icon(key==='purchase-history'?'history':key),elem('span',uiText(label)));if(key===current()||(key==='dashboard'&&isDashboardPanel(current())))a.setAttribute('aria-current','page');return a;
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
function reservedAd(){
 const ad=elem('aside','','box classroom-ad-reserved');ad.setAttribute('aria-label','Advertisement');
 ad.append(elem('p','ADVERTISEMENT','kicker'),elem('h2','Reserved for ads'));return ad;
}
function appCredit(extraClass=''){
 const credit=elem('footer','','classroom-credit'+(extraClass?' '+extraClass:''));
 credit.append(elem('span','Developed by '),elem('strong','Maruty Techs','classroom-credit-brand'),elem('p','Made with care.','classroom-credit-note'));return credit;
}
function classroomEnd(scroll){
 const end=elem('div','','classroom-end');
 end.append(reservedAd(),appCredit());scroll.append(end);
}
let classroomAnimation=null,classroomSoundWanted=true;
function stopClassroomAnimation(){
 if(classroomAnimation){classroomAnimation.muted=true;classroomAnimation.pause();classroomAnimation=null;}
}
function emptyClassroom(){
 const card=elem('section','','box classroom-empty-card'),stage=elem('div','','classroom-day-night');
 const poster='./assets/classroom/day-night-desk.webp';
 card.append(elem('h3','Sorry, no material available yet for you'),stage);
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
  const art=image(poster);art.alt='';art.width=362;art.height=164;stage.append(art);
 }else{
  const video=elem('video');
  video.src='./assets/classroom/day-night-desk.mp4';video.poster=poster;video.width=362;video.height=164;
  video.muted=!classroomSoundWanted;video.loop=true;video.playsInline=true;video.preload='metadata';
  video.setAttribute('playsinline','');video.setAttribute('aria-hidden','true');
  classroomAnimation=video;
  async function playWithPreference(){
   if(classroomAnimation!==video||document.hidden)return;
   video.muted=!classroomSoundWanted;paintSound();
   try{await video.play();}catch{
    if(classroomAnimation!==video)return;
    video.muted=true;paintSound();await video.play().catch(()=>{});
   }
  }
  const sound=button('',()=>{
   if(!video.muted){classroomSoundWanted=false;video.muted=true;paintSound();return;}
   classroomSoundWanted=true;playWithPreference();
  },'classroom-sound');
  card.addEventListener('pointerup',event=>{
   if(classroomSoundWanted&&video.muted&&!event.target.closest?.('.classroom-sound'))playWithPreference();
  });
  const paintSound=()=>{
   const label=video.muted?'Turn on animation sound':'Mute animation sound';
   sound.setAttribute('aria-label',label);sound.setAttribute('aria-pressed',String(!video.muted));sound.title=label;
   sound.replaceChildren(icon(video.muted?'sound-muted':'sound-on'));
  };
  video.addEventListener('volumechange',paintSound);
  video.addEventListener('error',()=>{const art=image(poster);art.alt='';art.width=362;art.height=164;stage.replaceChildren(art);});
  paintSound();stage.append(video,sound);queueMicrotask(playWithPreference);
 }
 card.append(elem('p','We’re working on it.'),elem('p','Available soon.'));
 return card;
}
function classroom(path){
 const top=elem('header','','hero brand-card classroom-hero'),corner=elem('span','','maruty-corner'),brand=image('./maruty-account-mark.png'),pencil=classrooms.rows.length?button('',cardSwitchClassroom,'classroom-hero-edit icon-btn'):link('',edit,'classroom-hero-edit icon-btn');
 brand.alt='MARUTY';brand.width=56;brand.height=56;corner.append(brand);
 const pencilLabel=classrooms.rows.length?'Switch Classroom':'Edit study path';pencil.id='classroom-card-shortcut';pencil.setAttribute('aria-label',pencilLabel);pencil.title=pencilLabel;pencil.append(icon(classrooms.rows.length?'switch-classroom':'edit'));
 const name=String(window.eduFolioSession?.own()?.profile?.displayName||'').trim().split(/\s+/u)[0];
 const title=extraClassroom()?.name||(name?name+'’s Classroom':'Your Classroom');
 const period=path.fields?.period||'';
 const scope=period&&path.label?.endsWith(' · '+period)?path.label.slice(0,-(' · '+period).length):path.label;
 top.append(corner,elem('p','YOUR CLASSROOM','kicker'),elem('h1',title),elem('p',scope||'Set your study path to show relevant subjects.','classroom-path'));
 if(period)top.append(elem('p',period,'classroom-path classroom-period'));
 if(classrooms.rows.length){
  const status=elem('p','','classroom-path');status.id='classroom-switch-status';status.setAttribute('role','status');
  top.append(status);
 }
 top.append(pencil);
 const scroll=elem('section','','classroom-scroll');scroll.setAttribute('aria-label','Classroom materials');scroll.tabIndex=0;
 main.append(top,scroll);
 if(path.area==='book'){classroomBooks(scroll);return;}
 const subjects=elem('section','','classroom-subjects-body');
 subjects.setAttribute('aria-label','My subjects');scroll.append(subjects);
 subjects.append(elem('h2','My subjects','section-head'));
 if(!path.valid){subjects.append(noContent('Complete your student profile to see materials for your exact study path.'),mark('Edit study path',edit));classroomEnd(scroll);return;}
 const visible=personalizedRows(path).filter(row=>!row.hidden).map(row=>row.subject);
 if(visible.length){
  const shelf=elem('div','','grid');
  for(const s of visible){
   const h=classroomSubjectHref(s);
   shelf.append(subjectTile(s,h,content?artwork(content,keyFor('subject',path.fields.university||path.fields.board||path.fields.exam,path.fields.course,s.name)):''));
  }
  subjects.append(shelf);
 }else if(path.subjects.length){
  subjects.append(noContent('All subjects are hidden. Use Menu → Personalize to show them again.'));
 }else if(content){
  subjects.append(content.available?emptyClassroom():noContent('The catalogue is temporarily unavailable.'));
  if(path.area==='university')subjects.append(mark('Browse course options',catalogueHref(path.area,path.fields)));
 }
 if(!content)subjects.append(loading('Loading your materials…'));
 classroomEnd(scroll);
}
function classroomBooks(scroll){
 const section=elem('section','','edu-hub folio-catalogue classroom-books');
 scroll.append(section);
 if(!content||!catalogueRenderer){
  section.append(catalogueUnavailable?noContent('Books could not load. Refresh to try again.'):loading('Loading Books…'));return;
 }
 const shelfHref=(area,fields={})=>fields.book?'#classroom?'+new URLSearchParams({book:fields.book}):'#classroom';
 const book=classroomSearch().get('book');
 if(book)scroll.prepend(mark('Back to Books',shelfHref('book'),'btn out classroom-books-back'));
 try{
  catalogueRenderer(section,new URLSearchParams({area:'book',...(book?{book}:{})}).toString(),content,
   {catalogueHref:shelfHref,navigate:url=>{location.hash=url},libraryHome:'#classroom',inApp:true});
 }catch{section.replaceChildren(noContent('This Books shelf could not open.'),button('Try again',render,'btn out'));}
}
const classroomSubjectHref=(s,type='')=>'#classroom?'+new URLSearchParams({subject:s.name,...(s.variant?{variant:s.variant}:{}),...(type?{type}:{})});
function classroomSubject(path,subject){
 const {chooseTrack,rows:materials}=classroomMaterials(path,subject,content?.catalog||[],mergedLegacy(),url=>!!materialSources(url));
 const chooseTrackHref=chooseTrack?localCatalogueHref(path.area,{...path.fields,subject:subject.name}):'';
 const requested=classroomSearch().get('type');
 main.append(renderSubjectScreen({subjectName:subject.name,pathLabel:path.label,materials,requested,
  hrefForType:name=>classroomSubjectHref(subject,name),content,waiting:legacyPending||!content,chooseTrackHref}));
}
function shortcutArtwork(key){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 140 105');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 const backdrop=document.createElementNS(ns,'circle');backdrop.setAttribute('cx','74');backdrop.setAttribute('cy','56');backdrop.setAttribute('r','49');backdrop.setAttribute('class','shortcut-art-disc');svg.append(backdrop);
 const draw=(tag,attrs,copy)=>{const layer=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))layer.setAttribute(k,v);if(copy)layer.textContent=copy;svg.append(layer);};
 const rect=(x,y,width,height,rx,fill,stroke='none')=>draw('rect',{x,y,width,height,rx,fill,stroke});
 const line=(d,stroke,fill='none')=>draw('path',{d,stroke,fill});
 if(key==='classroom'){
  draw('ellipse',{cx:70,cy:94,rx:63,ry:7,fill:'#34649a',opacity:.18,stroke:'none'});
  rect(21,10,98,43,5,'#174a50','#224960');rect(25,14,90,34,2,'#266568');
  draw('text',{x:70,y:36,'text-anchor':'middle','font-size':16,'font-family':'system-ui,sans-serif','font-weight':700,fill:'#fff2c2',stroke:'none'},'A B C');
  line('M46 43h48','#a0d3c7');rect(48,51,44,3,1.5,'#d6a35f');rect(78,49,9,2,1,'#ffffff');
  for(const x of [10,77]){
   rect(x+7,61,40,13,3,'#eab77a','#7d593f');
   line('M'+(x+12)+' 73v17m30-17v17','#48678a');
   line('M'+x+' 77h55l-5 9H'+(x+5)+'z','#70543c','#bc804e');
   line('M'+(x+6)+' 86v9m43-9v9','#425979');
  }
 }else if(key==='study'){
  draw('ellipse',{cx:73,cy:96,rx:59,ry:6,fill:'#4678c3',opacity:.19,stroke:'none'});
  rect(13,27,98,63,8,'#172e58','#4b72a5');rect(19,33,86,51,4,'#e6f1ff');
  line('M25 74h72M29 45h34','#829dc5');
  for(const [x,y,h,color] of [[32,58,15,'#5194e3'],[45,51,22,'#477adc'],[58,55,18,'#8ca6e6'],[71,46,27,'#545fd7'],[84,39,34,'#32a59b']])rect(x,y,8,h,2,color);
  draw('circle',{cx:112,cy:32,r:22,fill:'#173761',stroke:'#9bc9ef','stroke-width':2});
  draw('circle',{cx:112,cy:32,r:16,fill:'#e9f5ff',stroke:'#6493bf'});
  line('M112 22v11l7 4','#235f9e');rect(108,6,8,5,1,'#9bc9ef');
  draw('circle',{cx:112,cy:32,r:2,fill:'#235f9e',stroke:'none'});
 }else if(key==='results'){
  draw('ellipse',{cx:72,cy:94,rx:60,ry:6,fill:'#4678c3',opacity:.19,stroke:'none'});
  rect(28,12,83,74,7,'#203d6b','#6a91cb');rect(33,18,73,13,3,'#4979b3');rect(33,35,73,45,4,'#ecf5ff');
  line('M40 44h36m-36 8h24m-24 8h20','#87a4c9');
  for(const [x,y,h,color] of [[44,66,9,'#80add9'],[56,62,13,'#527ec9'],[68,57,18,'#3e967e']])rect(x,y,7,h,1.5,color);
  draw('circle',{cx:103,cy:68,r:18,fill:'#d5f1e8',stroke:'#408d81'});
  line('M96 68l5 5 9-11','#216b60');
 }else if(key==='exam-forms'){
  draw('ellipse',{cx:73,cy:96,rx:59,ry:6,fill:'#5370af',opacity:.19,stroke:'none'});
  rect(24,13,79,79,7,'#29497b','#759bcc');rect(31,20,65,64,4,'#e9f3ff');
  rect(49,9,31,16,4,'#91b9e9','#4d75a6');
  for(const y of [35,49,63]){rect(39,y,8,8,2,'#d0e6fa','#6996c8');line('M53 '+(y+4)+'h33','#7193bd');}
  line('M78 78l4-14 32-32 9 9-32 32z','#493d83','#afb0ef');
  line('M82 64l9 9m14-32 9 9','#63549b');
  line('M78 78l4-14 9 9z','#876940','#f2d39a');
 }else if(key==='answer-keys'){
  draw('ellipse',{cx:73,cy:96,rx:59,ry:6,fill:'#7064a5',opacity:.19,stroke:'none'});
  rect(23,15,79,74,7,'#463b7b','#9c90cb');rect(30,22,65,60,4,'#f0eaff');
  for(const y of [32,46,60]){rect(38,y,9,9,2,'#dcd1f6','#9084ba');line('M54 '+(y+4)+'h31','#978abf');}
  line('M39 35l3 3 6-8m-9 19 3 3 6-8','#347d73');
  line('M100 58a12 12 0 1 1 12 13h-3v8h-7v6h-9V70a12 12 0 0 1 7-12z','#96643c','#f5cd87');
  draw('circle',{cx:107,cy:63,r:3.5,fill:'#fff2ce',stroke:'#96643c'});
 }else if(key==='career'){
  draw('ellipse',{cx:73,cy:94,rx:60,ry:6,fill:'#4e8b8a',opacity:.19,stroke:'none'});
  rect(73,14,50,57,5,'#294769','#6a96b9');rect(79,20,38,43,3,'#dceefe');
  line('M84 54l8-10 7 4 12-15m-7 0h7v7','#297e78');
  rect(44,38,30,16,4,'#91c5be','#467f7f');
  rect(17,46,85,41,7,'#204854','#50888b');rect(17,46,85,22,6,'#498f90','#50888b');
  rect(52,63,15,11,2,'#f1d19a','#775f52');line('M53 69h13','#96774f');
 }else if(key==='study-path'){
  draw('ellipse',{cx:73,cy:94,rx:61,ry:6,fill:'#566fb4',opacity:.19,stroke:'none'});
  line('M15 25q22-8 51 8 29-16 53-8v54q-29-6-53 10-24-16-51-10z','#4a5292','#6666aa');
  line('M20 20q22-8 46 8 24-16 49-8v52q-27-5-49 10-22-15-46-10z','#7776b6','#edf0ff');
  line('M66 28v54M28 35l28 8m-28 1 23 6m-23 4 19 4','#9799c6');
  line('M71 66q15 0 13-11t15-11q9-1 9-10','#4a7baf');
  draw('circle',{cx:72,cy:66,r:3.5,fill:'#64b7ad',stroke:'#31766e'});
  line('M108 38c-3-4-8-9-8-14a8 8 0 0 1 16 0c0 5-5 10-8 14z','#3c6398','#7aade4');
  draw('circle',{cx:108,cy:24,r:2.5,fill:'#fff',stroke:'none'});
 }else if(key==='math-battle'){
  draw('ellipse',{cx:72,cy:94,rx:60,ry:6,fill:'#3669a9',opacity:.19,stroke:'none'});
  rect(17,22,100,64,8,'#1c3c6b','#7197c8');rect(23,29,88,50,4,'#eaf4ff');
  rect(33,39,22,14,3,'#d1e5fc');rect(33,57,22,14,3,'#cce7e8');
  rect(62,39,20,14,3,'#dad8fd');rect(62,57,20,14,3,'#d4e2fa');
  line('M40 46h8m-4-4v8m-4 14h8m21-17 6 6m0-6-6 6m-2 16h10','#396ca6');
  draw('circle',{cx:105,cy:61,r:23,fill:'#343d7f',stroke:'#a0a3dc'});
  line('M107 44l-14 19h11l-2 14 15-21h-12z','#976d35','#ffd486');
 }else if(key==='word-sprint'){
  draw('ellipse',{cx:72,cy:93,rx:60,ry:6,fill:'#268989',opacity:.18,stroke:'none'});
  rect(22,29,96,54,8,'#224e63','#579ab0');rect(27,35,86,42,5,'#ddf3f0');
  for(const [x,letter,fill] of [[34,'W','#85c5c2'],[59,'O','#c7d7f6'],[84,'R','#bebbed']]){
   rect(x,43,21,24,4,fill,'#608baf');
   draw('text',{x:x+10.5,y:60,'text-anchor':'middle','font-size':13,'font-family':'system-ui,sans-serif','font-weight':800,fill:'#254c72',stroke:'none'},letter);
  }
  draw('circle',{cx:105,cy:30,r:15,fill:'#e8f8ff',stroke:'#427e9d'});
  line('M105 20v10l5 3m-8-19h6','#376a8b');
 }else if(key==='memory-match'){
  draw('ellipse',{cx:73,cy:94,rx:60,ry:6,fill:'#61579c',opacity:.19,stroke:'none'});
  rect(22,27,96,58,8,'#384177','#858bc9');rect(28,33,84,46,5,'#ebeaff');
  rect(35,39,20,16,3,'#a7addf','#6b73a8');rect(60,39,20,16,3,'#a7addf','#6b73a8');rect(85,39,20,16,3,'#d9f0ed','#5a9a9c');
  rect(35,58,20,16,3,'#d9f0ed','#5a9a9c');rect(60,58,20,16,3,'#a7addf','#6b73a8');rect(85,58,20,16,3,'#a7addf','#6b73a8');
  line('M45 61l5 5-5 5-5-5zm50-19 5 5-5 5-5-5z','#3b8c82','#83c3ac');
 }else if(key==='gaming'){
  draw('ellipse',{cx:70,cy:94,rx:62,ry:7,fill:'#5f55a5',opacity:.19,stroke:'none'});
  rect(24,9,92,52,6,'#2a2452','#4e4082');rect(29,14,82,39,3,'#443879');
  line('M36 46l15-10 11 6 12-12 16 7 14-9','#b1a1f2');
  line('M89 20h8m-4-4v8m-51-2h7m-4-3v6','#e3d6ff');
  rect(66,61,8,12,1,'#5e548a');rect(52,71,36,4,2,'#5e548a');
  rect(12,75,116,6,3,'#d5ad82','#8e675b');line('M19 81v13m102-13v13','#80655f');
  line('M47 66h43c7 0 10 5 12 11l4 11c2 8-4 11-10 6l-12-9H54l-12 9c-6 5-13 2-10-6l4-11c2-6 5-11 11-11z','#554593','#a997e5');
  line('M45 78h14m-7-7v14','#3f2d68');
  for(const [cx,cy,fill] of [[84,74,'#fcdd8c'],[91,79,'#9ce0d8'],[84,84,'#eea6ce'],[77,79,'#ede1ff']])draw('circle',{cx,cy,r:2.4,fill,stroke:'none'});
  rect(63,81,8,2,1,'#645396');
 }
 const art=elem('span','','shortcut-art shortcut-art-'+key);art.append(svg);return art;
}
const libraryAreas=[
 ['university','Universities','Browse programmes and semesters'],
 ['board','Boards','Find your class materials'],
 ['exam','GVT Entrance Exams','Explore admissions and eligibility tests',{division:'entrance'}],
 ['exam','GVT Competitive Exams','Explore government recruitment exams',{division:'competitive'}],
 ['book','Books','Visit the reference shelf']
];
function libraryCards(){
 const shelf=elem('div','','grid');
 for(const [key,title,desc,fields] of libraryAreas){
  shelf.append(card(title,desc,localCatalogueHref(key,fields),'library',content?artwork(content,keyFor('area',key)):''));
 }
 return shelf;
}
const libraryFeatureData=[
 ['university','Universities','Browse courses, semesters and subjects.','#245eaa','#bed8fb','M21 45 76 16l55 29zM29 51h94v49H29zM39 93V58h12v35m13 0V58h12v35m13 0V58h12v35m10-35h6v35M21 100h110m-117 8h123M71 34h10m-5-5v10'],
 ['board','School Boards','Find materials for your board and class.','#2b7468','#b8e6d9','M19 53 49 27l30 26zm8 7h45v43H27zm16 43V74h13v29m32 0V38h34v65M88 39l17-18 17 18m-17 11v9m-6-4h12m-11 48V73h11v30M17 103h117M32 67h8m19 0h8'],
 ['exam','GVT Entrance Exams','Explore admissions and eligibility tests.','#245eaa','#bed8fb','M42 23h70v83H42zM63 18h28v13H63zm-9 29 6 6 11-13m-17 29 6 6 11-13m-17 30 6 6 11-13m7-34h24m-24 22h24m-24 23h24M110 92l19-42 8 4-18 42-9 4z',{division:'entrance'}],
 ['exam','GVT Competitive Exams','Explore government recruitment exams.','#245eaa','#bed8fb','M28 46h96v54H28zM59 45V32h34v13m-65 20h96m-53-2h10v11H71z',{division:'competitive'}],
 ['book','Books','Browse published books by author and category.','#6945a0','#dacaf2','M20 83h102v16H20zm7-20h95v15H27zm-10-20h97v15H17zM24 49h80m-71 20h76m-81 21h80M116 36l12-3 16 56-12 4zM28 54h10m7 17h10m-13 20h10']
];
function libraryFeatureCards(){
 const list=elem('section','','library-feature-list');list.setAttribute('aria-label','Library categories');
 const ns='http://www.w3.org/2000/svg';
 for(const [key,title,description,ink,pale,outline,fields] of libraryFeatureData){
  const tile=elem('article','','box library-feature'),art=elem('span','','library-feature-art'),copy=elem('div','','library-feature-copy');
  tile.style.setProperty('--library-art-ink',ink);tile.style.setProperty('--library-art-pale',pale);
  art.setAttribute('aria-hidden','true');
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 152 122');
  const path=document.createElementNS(ns,'path');path.setAttribute('d',outline);svg.append(path);art.append(svg);
  const action=mark('Explore',localCatalogueHref(key,fields),'btn');action.setAttribute('aria-label','Explore '+title);
  copy.append(elem('h2',title),elem('p',description),action);
  tile.append(art,copy);list.append(tile);
 }
 return list;
}
function libraryRetry(){render();}
function libraryPage(){
 const search=librarySearch();
 if(!search){
  const head=elem('header','','hero brand-card library-hero'),corner=elem('span','','maruty-corner'),brand=image('./maruty-account-mark.png');
  brand.alt='MARUTY';brand.width=56;brand.height=56;corner.append(brand);
  head.append(corner,elem('p','LIBRARY','kicker'),elem('h1','Explore Study Materials'),elem('p','Browse by university, school board, government exam or book.'));
  main.append(head,libraryFeatureCards());return;
 }
 const catalogue=elem('section','','edu-hub folio-catalogue');
 main.append(catalogue);
 if(!content||!catalogueRenderer){
  catalogue.append(catalogueUnavailable?noContent('The catalogue could not be loaded. Try opening Library again.'):loading('Loading study materials…'));return;
 }
 try{
  catalogueRenderer(catalogue,search,content,{catalogueHref:localCatalogueHref,navigate:url=>{location.hash=url},libraryHome:'#library',inApp:true,legacyMaterials:mergedLegacy(),legacyLoading:legacyPending});
 }catch(error){
  console.error('Could not display Library catalogue',error);
  catalogue.replaceChildren(noContent('This section could not open.'),button('Try again',libraryRetry,'btn out'));
 }

}
const dashboardCardCopy=Object.freeze({
 results:['EXAM RESULTS','Open Results'],
 'exam-forms':['OFFICIAL APPLICATIONS','Open Exam Forms'],
 'answer-keys':['EXAM ANSWERS','Open Answer Keys'],
 career:['AFTER YOUR QUALIFICATION','Explore Careers'],
 'study-path':['PLAN YOUR NEXT STEP','Explore Study Paths']
});
function dashboard(){
 const hero=elem('section','','hero brand-card'),corner=elem('span','','maruty-corner'),brand=image('./maruty-account-mark.png');brand.alt='MARUTY';brand.width=56;brand.height=56;
 corner.append(brand);hero.append(corner,elem('p','THE QUIET STUDY DESK','kicker'),elem('h1','Dashboard'),elem('p','Track study time and find your next step.'));
 const study=elem('div','','split dashboard-shortcuts'),room=elem('article','','box'),games=elem('article','','box');
 room.append(elem('p','TODAY AT A GLANCE','kicker'),elem('h2','Make time to focus'),mark('Open Study Tracker','#study','btn'));
 games.append(elem('p','TAKE A BREAK','kicker'),elem('h2','Gaming Room'),elem('p','A quick Math Battle between study sessions.','gaming-room-copy'),mark('Open Gaming Room','#gaming-room','btn'));
 room.append(shortcutArtwork('study'));games.append(shortcutArtwork('gaming'));
 study.append(room,games);main.append(hero,noticeBoard(),study,reservedAd());
 const update=updatesBox();if(update)main.append(update);
 mountStudyWellbeing(main);
 const tools=elem('section','','dashboard-tool-section'),title=elem('h2','Explore tools and opportunities','section-head'),grid=elem('div','','split dashboard-shortcuts dashboard-tool-grid');
 title.id='dashboard-tools-title';tools.setAttribute('aria-labelledby',title.id);
 for(const [key,p] of Object.entries(dashboardPanels)){
  const [eyebrow,action]=dashboardCardCopy[key],tile=elem('article','','box dashboard-tool-card');
  tile.append(elem('p',eyebrow,'kicker'),elem('h3',p.label),mark(action,'#'+key,'btn'),shortcutArtwork(key));
  grid.append(tile);
 }
 tools.append(title,grid);main.append(tools,appCredit('dashboard-credit'));
}
const gamesToShow=[
 {key:'math-battle',title:'Math Battle',copy:'Race to five correct answers or go solo for a quick arithmetic round.',label:'Play Math Battle',url:'./math-battle.html'},
 {key:'word-sprint',title:'Word Sprint',copy:'Build words from a handful of letters before the clock runs out.'},
 {key:'memory-match',title:'Memory Match',copy:'Flip the tiles and find matching pairs in as few moves as you can.'}
];
function gamingRoom(){
 const head=elem('header','','hero brand-card dashboard-panel-hero gaming-room-hero'),corner=elem('span','','maruty-corner'),brand=image('./maruty-account-mark.png');
 brand.alt='MARUTY';brand.width=56;brand.height=56;corner.append(brand);
 const title=elem('h1','Gaming Room');title.tabIndex=-1;
 head.append(corner,elem('p','TAKE A BREAK','kicker'),title,elem('p','Quick games for a study break.'));
 const grid=elem('div','','split dashboard-shortcuts gaming-room-cards');
 for(const game of gamesToShow){
  const card=elem('article','','box gaming-room-card');
  card.append(elem('h2',game.title),elem('p',game.copy,'gaming-room-copy'));
  card.append(game.url?mark(game.label,game.url,'btn'):elem('span','Coming Soon','gaming-room-soon'),shortcutArtwork(game.key));
  grid.append(card);
 }
 const board=elem('section','','box gaming-room-board'),heading=elem('h2','Personal leaderboard');
 heading.id='gaming-room-board-title';board.setAttribute('aria-labelledby',heading.id);board.append(heading);
 let scores=[];
 try{
  const stored=JSON.parse(localStorage.getItem('math_battle_scores')||'[]');
  if(Array.isArray(stored))scores=stored.filter(row=>row&&typeof row.name==='string'&&Number.isFinite(row.score)).slice(0,20);
 }catch{}
 if(scores.length){
  const rows=elem('ol');for(const row of scores)rows.append(elem('li',row.name.slice(0,80)+' · '+row.score+' points'));board.append(rows);
 }else board.append(elem('p','Play your first round to record a score.','gaming-room-copy'));
 main.append(head,grid,board,appCredit('dashboard-credit'));
}
function dashboardPanel(view){
 const p=dashboardPanels[view],head=elem('header','','hero brand-card dashboard-panel-hero'),corner=elem('span','','maruty-corner'),brand=image('./maruty-account-mark.png');
 brand.alt='MARUTY';brand.width=56;brand.height=56;corner.append(brand);
 const title=elem('h1',p.title);title.tabIndex=-1;
 head.append(corner,elem('p','DASHBOARD','kicker'),title,elem('p',p.subtitle));
 const target=elem('section','','dashboard-panel-body');main.append(head,target);
 if(view==='career'||view==='study-path')mountPathExplorer(target,{kind:view});else mountExamHub(target,{kind:view});
}
function profilePage(){
 const hero=elem('section','','hero brand-card profile-hero'),corner=elem('span','','maruty-corner'),brand=image('./maruty-account-mark.png');
 brand.alt='MARUTY';brand.width=56;brand.height=56;corner.append(brand);
 const title=elem('h1','Profile');title.id='profile-hero-title';
 hero.setAttribute('aria-labelledby',title.id);
 hero.append(corner,elem('p','STUDENT ACCOUNT','kicker'),title,elem('p','Your personal and study details.','profile-hero-note'));
 main.append(hero);
 const session=window.eduFolioSession?.own();
 if(!session){main.append(noContent('Your profile is currently unavailable.'));return;}
 const p=session.profile,box=elem('section','','box profile-summary'),top=elem('header'),identity=elem('div'),fields=elem('dl','','profile-fields');
 let photo;try{const u=new URL(session.photoURL);if(u.protocol==='https:'&&(u.hostname==='googleusercontent.com'||u.hostname.endsWith('.googleusercontent.com')))photo=u.href;}catch{}
 const initials=(p.displayName||'M').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0].toUpperCase()).join('')||'M';
 if(photo){const pic=image(photo,'profile-photo');pic.alt='Profile photo';pic.addEventListener('error',()=>top.prepend(elem('span',initials,'avatar profile-photo')),{once:true});top.append(pic);}
 else top.append(elem('span',initials,'avatar profile-photo'));
 identity.append(elem('h2',p.displayName||'Your profile'),elem('p',session.email,'profile-email'));
 const editProfile=button('',()=>openProfileEditor(),'icon-btn profile-pencil profile-pencil-main');
 editProfile.setAttribute('aria-label',uiText('Edit Profile'));editProfile.title=uiText('Edit Profile');editProfile.dataset.profileEdit='all';
 editProfile.append(icon('edit'));top.append(identity,editProfile);box.append(top);
 for(const [,label,value] of profileDetails(p)){
  const group=elem('div');group.append(elem('dt',label),elem('dd',value==null||value===''?'Not provided':String(value)));fields.append(group);
 }
 box.append(fields);main.append(box);
}
const demoBell=new URLSearchParams(location.search).get('demo-notifications')==='1';
const demoBellRows=[['Classroom welcome','This is an example of a classroom announcement.','announcement'],['New practice notes','This is an example of a study-material notification.','notes'],['Exam alert example','This example is not an actual exam notice.','exam'],['Study tip','Open your class notes before starting a practice session.','announcement'],['Syllabus example','This is an example of a syllabus update.','notes'],['Exam reminder example','No real event or deadline is attached to this example.','exam'],['Library example','This example shows how library updates appear here.','notes'],['Practice reminder','This is a sample reminder to review your notes.','announcement']].map(([title,text,category],i)=>({id:'demo-'+i,title,text,category}));
let bellReadScope='',bellReadIds=new Set(),stopViewingNotices=()=>{};
const bellScope=()=>studentScope()+(demoBell?'|notice-demo':'');
function bellReads(){const scope=bellScope();if(scope!==bellReadScope){bellReadScope=scope;bellReadIds=loadNoticeReads(scope);}return bellReadIds;}
const bellNotices=()=>visibleNotices(demoBell?demoBellRows:content?.notices,loadNoticePreferences(studentScope()));
function syncNoticeDot(){
 const reads=bellReads(),count=bellNotices().filter(n=>!reads.has(noticeReadId(n))).length,badge=$('notification-dot'),bell=$('open-notifications');
 badge.textContent=count>99?'99+':String(count);badge.hidden=!count;badge.setAttribute('aria-hidden','true');
 const title=uiText('Notifications')+(count?' ('+count+' unread)':'');bell.setAttribute('aria-label',title);bell.title=title;
}
let mountedPartnerScope=null;
const wideRail=window.matchMedia('(min-width:721px)');
const reducedRailMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const railPreferenceKey='m-eduworld:hide-wide-navigation';
let railCollapsed=false,railMotion=null;
const railDrop=document.createElement('button');
railDrop.id='rail-drop';railDrop.type='button';railDrop.hidden=true;
railDrop.setAttribute('aria-controls','rail-surface');
railDrop.setAttribute('aria-expanded','false');
railDrop.innerHTML='<svg viewBox="0 0 32 36" aria-hidden="true"><path class="drop-body" d="M16 2C13 8 4 15 4 23a12 12 0 0 0 24 0C28 15 19 8 16 2Z"/><path class="drop-light" d="M10 22c0-3 1.7-6.3 4-8.6"/><path class="drop-arrow" d="m15 21 4 4-4 4"/></svg>';
document.body.append(railDrop);
const dropKeys={tablet:'m-eduworld:rail-drop-tablet',desktop:'m-eduworld:rail-drop-desktop'};
const dropPositions={};
let dropGesture=null,dropFlight=null,ignoreDropClick=false,animateDropOnSettle=false;
const dropMode=()=>document.documentElement.hasAttribute('data-tablet-rail')?'tablet':'desktop';
function dropLimits(){
 const v=window.visualViewport,style=getComputedStyle(railDrop);
 const inset=side=>parseFloat(style.getPropertyValue('--drop-inset-'+side))||12;
 // CSS fixed coordinates are relative to the layout viewport, not the zoomed viewport.
 const left=(v?.offsetLeft||0)+inset('left'),top=(v?.offsetTop||0)+inset('top');
 const width=v?.width||document.documentElement.clientWidth,height=v?.height||window.innerHeight;
 return {left,top,right:Math.max(left,(v?.offsetLeft||0)+width-inset('right')-48),bottom:Math.max(top,(v?.offsetTop||0)+height-inset('bottom')-48)};
}
const clampDrop=(n,a,b)=>Math.max(a,Math.min(b,n));
function setDropXY(x,y,limits=dropLimits()){
 const px=clampDrop(x,limits.left,limits.right),py=clampDrop(y,limits.top,limits.bottom);
 railDrop.style.left=px+'px';railDrop.style.top=py+'px';
 return {x:px,y:py};
}
function saveDropXY(x,y){
 const bounds=dropLimits(),mode=dropMode(),point=setDropXY(x,y,bounds);
 const normalized=[(point.x-bounds.left)/Math.max(1,bounds.right-bounds.left),(point.y-bounds.top)/Math.max(1,bounds.bottom-bounds.top)];
 dropPositions[mode]=normalized;
 try{localStorage.setItem(dropKeys[mode],JSON.stringify(normalized));}catch{}
}
function positionRailDrop(){
 const bounds=dropLimits(),mode=dropMode();
 if(!(mode in dropPositions)){
  let pos;try{pos=JSON.parse(localStorage.getItem(dropKeys[mode]));}catch{}
  dropPositions[mode]=Array.isArray(pos)&&pos.length===2&&pos.every(n=>typeof n==='number'&&n>=0&&n<=1)?pos:null;
 }
 const saved=dropPositions[mode];
 if(saved){setDropXY(bounds.left+saved[0]*(bounds.right-bounds.left),bounds.top+saved[1]*(bounds.bottom-bounds.top),bounds);return;}
 const options=[[bounds.left,bounds.bottom],[bounds.right,bounds.bottom]];
 const blocked=([x,y])=>[[24,24],[8,24],[40,24],[24,8],[24,40]].reduce((n,[dx,dy])=>{
  const item=document.elementsFromPoint(x+dx,y+dy).find(el=>el!==railDrop&&!railDrop.contains(el)&&!el.closest('#rail'));
  if(!item)return n;
  return n+(item.closest('a,button,input,select,textarea,[role=button]')?8:item.closest('article,.card,.box,.hero,.row')?2:0);
 },0);
 options.sort((a,b)=>blocked(a)-blocked(b));
 setDropXY(...options[0],bounds);
}
function syncDropLabel(){
 const label=uiText('Show sidebar');
 railDrop.setAttribute('aria-label',label);railDrop.title=label;
}
function travelRailDrop(anchor,arriving,finish){
 if(!anchor||reducedRailMotion.matches||typeof railDrop.animate!=='function'){finish();return;}
 const dest=railDrop.getBoundingClientRect(),dx=anchor.left+anchor.width/2-dest.left-24,dy=anchor.top+anchor.height/2-dest.top-24;
 if(!dest.width||(!dx&&!dy)){finish();return;}
 const glide=railDrop.animate([
  {transform:'translate('+dx+'px,'+dy+'px) scale(.55,.75)',opacity:.65},
  {transform:'translate('+(dx*.42)+'px,'+(dy*.56)+'px) scale(.85,1.13)',opacity:1,offset:.56},
  {transform:'translate(0,0) scale(1)',opacity:1}
 ],{duration:arriving?420:340,easing:'cubic-bezier(.32,.16,.28,1)',direction:arriving?'normal':'reverse'});
 dropFlight=glide;railDrop.dataset.flying='';
 glide.onfinish=()=>{
  if(dropFlight!==glide)return;
  dropFlight=null;delete railDrop.dataset.flying;finish();
 };
}
function refreshDropBounds(){
 if(dropGesture){
  const r=railDrop.getBoundingClientRect();
  dropGesture=null;delete railDrop.dataset.dragging;
  if(!railDrop.hidden)saveDropXY(r.left,r.top);
 }
 if(dropFlight){dropFlight.finish();}
 else if(!railDrop.hidden)positionRailDrop();
}
railDrop.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||dropFlight)return;
 ignoreDropClick=false;
 const r=railDrop.getBoundingClientRect();
 dropGesture={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top,moved:false};
 railDrop.setPointerCapture(e.pointerId);
});
railDrop.addEventListener('pointermove',e=>{
 const g=dropGesture;if(!g||e.pointerId!==g.id)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(!g.moved&&Math.hypot(dx,dy)<6)return;
 g.moved=true;ignoreDropClick=true;railDrop.dataset.dragging='';
 setDropXY(g.left+dx,g.top+dy);
});
function endDropGesture(e){
 const g=dropGesture;if(!g||e.pointerId!==g.id)return;
 dropGesture=null;delete railDrop.dataset.dragging;
 if(g.moved){
  const r=railDrop.getBoundingClientRect();
  saveDropXY(r.left,r.top);
 }
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])railDrop.addEventListener(event,endDropGesture);
railDrop.addEventListener('click',e=>{
 if(dropFlight||!railCollapsed||(e.detail&&ignoreDropClick))return;
 const anchor=$('rail-toggle')?.getBoundingClientRect(),restoreFocus=document.activeElement===railDrop;
 travelRailDrop(anchor,false,()=>{
  toggleLiquidRail();
  if(restoreFocus)$('rail-toggle')?.focus({preventScroll:true});
 });
});
railDrop.addEventListener('keydown',e=>{
 if(!e.altKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||dropFlight)return;
 e.preventDefault();
 const r=railDrop.getBoundingClientRect();
 saveDropXY(r.left+24*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),r.top+24*((e.key==='ArrowDown')-(e.key==='ArrowUp')));
});
window.addEventListener('resize',refreshDropBounds,{passive:true});
window.visualViewport?.addEventListener('resize',refreshDropBounds,{passive:true});
window.visualViewport?.addEventListener('scroll',refreshDropBounds,{passive:true});

const tabletWaterAtlas=new Image();
let tabletAtlasRequested=false,tabletWater=null;
function prepareTabletWater(){
 if(tabletAtlasRequested||!wideRail.matches||reducedRailMotion.matches||!document.documentElement.hasAttribute('data-tablet-rail'))return;
 tabletAtlasRequested=true;
 tabletWaterAtlas.decoding='async';
 tabletWaterAtlas.src=new URL('../../assets/edu-tablet-liquid-rail-v1.webp',import.meta.url).href;
}
function stopTabletWater(){
 if(!tabletWater)return;
 cancelAnimationFrame(tabletWater.raf);
 tabletWater.canvas.hidden=true;
 tabletWater.rail.removeAttribute('data-tablet-water');
 tabletWater=null;
}
function playTabletWater(rail,collapsing){
 const canvas=$('rail-water'),toggle=$('rail-toggle');
 if(!document.documentElement.hasAttribute('data-tablet-rail')||!canvas||!toggle||!tabletWaterAtlas.complete||tabletWaterAtlas.naturalWidth!==1152)return false;
 const ctx=canvas.getContext('2d');
 if(!ctx)return false;
 canvas.hidden=false;
 const cr=canvas.getBoundingClientRect(),tr=toggle.getBoundingClientRect();
 if(!cr.width||!cr.height){canvas.hidden=true;return false;}
 const dpr=Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.round(cr.width*dpr);canvas.height=Math.round(cr.height*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const ox=tr.left+tr.width/2-cr.left,oy=tr.top+tr.height/2-cr.top;
 const sw=144,sh=422,head=64,scale=Math.min(1.04,cr.width/106),dw=sw*scale;
 const dx=ox-72*scale,dy=oy-36*scale,to=dy+head*scale;
 const finishY=cr.height-9;
 const begin=performance.now(),length=collapsing?960:880;
 const baseFrame=collapsing?0:28;
 const draw=idx=>{
  ctx.clearRect(0,0,cr.width,cr.height);
  const x=(idx%8)*sw,y=Math.floor(idx/8)*sh;
  ctx.drawImage(tabletWaterAtlas,x,y,sw,head,dx,dy,dw,head*scale);
  ctx.drawImage(tabletWaterAtlas,x,y+head,sw,sh-head,dx,to,dw,Math.max(1,finishY-to));
 };
 tabletWater={rail,canvas,raf:0};
 rail.removeAttribute('data-liquid-collapsed');
 rail.dataset.tabletWater='';
 rail.dataset.liquidMoving='';
 draw(baseFrame);
 const tick=now=>{
  if(!tabletWater)return;
  const p=Math.min(1,Math.max(0,(now-begin)/length));
  draw(baseFrame+Math.min(27,Math.floor(p*28)));
  if(p<1){tabletWater.raf=requestAnimationFrame(tick);return;}
  stopTabletWater();
  rail.removeAttribute('data-liquid-moving');
  syncRailVisibility();
 };
 tabletWater.raf=requestAnimationFrame(tick);
 return true;
}

try{railCollapsed=localStorage.getItem(railPreferenceKey)==='1';}catch{}
function syncRailVisibility(){
 const rail=$('rail'),surface=$('rail-surface'),toggle=$('rail-toggle');
 if(!rail||!surface||!toggle)return;
 prepareTabletWater();
 const available=wideRail.matches,collapsed=available&&railCollapsed;
 toggle.hidden=!available;
 surface.inert=collapsed;
 if(collapsed)surface.setAttribute('aria-hidden','true');else surface.removeAttribute('aria-hidden');
 rail.toggleAttribute('data-liquid-target',collapsed);
 if(!railMotion&&!tabletWater)rail.toggleAttribute('data-liquid-collapsed',collapsed);
 toggle.setAttribute('aria-expanded',String(!collapsed));
 const label=uiText(collapsed?'Show sidebar':'Hide sidebar');
 toggle.setAttribute('aria-label',label);toggle.title=label;
 const showDrop=collapsed&&!railMotion&&!tabletWater&&!rail.hasAttribute('data-liquid-moving')&&!rail.hidden;
 const wasHidden=railDrop.hidden;
 const anchor=showDrop&&wasHidden?toggle.getBoundingClientRect():null;
 const moveFocus=showDrop&&wasHidden&&document.activeElement===toggle;
 railDrop.hidden=!showDrop;
 toggle.inert=showDrop;
 if(showDrop)toggle.setAttribute('aria-hidden','true');else toggle.removeAttribute('aria-hidden');
 if(showDrop){
  syncDropLabel();
  if(wasHidden){
   positionRailDrop();
   if(moveFocus)railDrop.focus({preventScroll:true});
   if(animateDropOnSettle)travelRailDrop(anchor,true,()=>{});
  }
  animateDropOnSettle=false;
 }
}
const liquidFrames=[
 {offset:0,clipPath:'inset(0 0 0 0 round var(--rail-shell-round))'},
 {offset:.23,clipPath:'inset(0 3% 19% 2% round 23px 24px 45% 46% / 24px 24px 32% 41%)'},
 {offset:.56,clipPath:'inset(0 calc(100% - var(--rail-bubble-center) - 28px) 57% calc(var(--rail-bubble-center) - 28px) round 22px 29px 54% 47% / 24px 30px 69% 64%)'},
 {offset:.83,clipPath:'inset(3px calc(100% - var(--rail-bubble-center) - 21px) 79% calc(var(--rail-bubble-center) - 21px) round 55% 45% 60% 40% / 18px 18px 68% 65%)'},
 {offset:1,clipPath:'inset(8px calc(100% - var(--rail-bubble-center) - 22px) calc(100% - 52px) calc(var(--rail-bubble-center) - 22px) round 22px)'}
];
function toggleLiquidRail(){
 if(!wideRail.matches||tabletWater||dropFlight)return;
 railCollapsed=!railCollapsed;
 animateDropOnSettle=railCollapsed;
 try{localStorage.setItem(railPreferenceKey,railCollapsed?'1':'0');}catch{}
 const rail=$('rail'),surface=$('rail-surface');
 if(!rail||!surface||reducedRailMotion.matches){syncRailVisibility();return;}
 if(!railMotion&&playTabletWater(rail,railCollapsed)){syncRailVisibility();return;}
 if(typeof surface.animate!=='function'){syncRailVisibility();return;}
 if(railMotion){
  railMotion.reverse();
  syncRailVisibility();
  return;
 }
 rail.dataset.liquidMoving='';
 rail.removeAttribute('data-liquid-collapsed');
 const motion=surface.animate(liquidFrames,{duration:520,easing:'cubic-bezier(.38,.03,.45,1)',fill:'both',direction:railCollapsed?'normal':'reverse'});
 railMotion=motion;
 const settle=()=>{
  if(railMotion!==motion)return;
  railMotion=null;
  rail.removeAttribute('data-liquid-moving');
  syncRailVisibility();
  motion.cancel();
 };
 motion.onfinish=settle;
 motion.oncancel=settle;
 syncRailVisibility();
}
$('rail-toggle')?.addEventListener('click',toggleLiquidRail);
function resetLiquidMotion(){
 if(dropFlight){dropFlight.cancel();dropFlight=null;delete railDrop.dataset.flying;}
 animateDropOnSettle=false;
 if(tabletWater){const rail=tabletWater.rail;stopTabletWater();rail.removeAttribute('data-liquid-moving');}
 if(railMotion){railMotion.cancel();railMotion=null;$('rail').removeAttribute('data-liquid-moving');}
 syncRailVisibility();
}
wideRail.addEventListener?.('change',resetLiquidMotion);
reducedRailMotion.addEventListener?.('change',resetLiquidMotion);
function syncLanguageChrome(){
 document.documentElement.lang=appLanguage.value;
 // Normalize this control even when an installed app restores an older HTML shell.
 const studyBack=$('study-back');
 const arrow=studyBack.querySelector('svg');
 if(arrow&&studyBack.childNodes.length!==1)studyBack.replaceChildren(arrow);
 const detail=current()==='study'||current()==='gaming-room';
 const visibleNav=detail?nav.filter(([, ,key])=>key!=='dashboard'):nav;
 ($('rail-links')||$('rail')).replaceChildren(...visibleNav.map(navLink));$('mobile-nav').replaceChildren(...visibleNav.map(navLink));
 syncRailVisibility();
 for(const [id,label] of [['open-menu','Open menu'],['open-notifications','Notifications'],['profile-settings','Settings'],['classroom-subject-back','Go back'],['page-back','Go back'],['study-back','Go back']]){
  const name=id==='classroom-subject-back'?(['downloads','purchase-history'].includes(current())?'Back to Menu':label):label;
  $(id).setAttribute('aria-label',uiText(name));$(id).title=uiText(name);
 }
}
function render(){
 if(!profile)return;const view=current();
 if(typeof document.title==='string')document.title=isDashboardPanel(view)?dashboardPanels[view].title+' · M EDUWORLD':(view==='become-partner'?'Become Partner · ':view==='subscriptions'?'Subscriptions · ':view==='library'?'Library · ':view==='downloads'?'Downloads · ':view==='purchased'?'Purchased · ':view==='purchase-history'?'Purchase History · ':view==='study'?'Study Tracker · ':view==='gaming-room'?'Gaming Room · ':'')+'M EDUWORLD';
 const keepDownloads=view==='downloads'&&main.querySelector('.folio-downloads');
 const keepStudy=view==='study'&&main.querySelector('.folio-study-room');
 const scope=view==='become-partner'?studentScope():null;
 const keepPartner=scope!==null&&scope===mountedPartnerScope;mountedPartnerScope=scope;
 if(!keepDownloads&&!keepStudy&&!keepPartner){stopClassroomAnimation();main.replaceChildren();}syncLanguageChrome();
 const isProfile=view==='profile',showMenuPageBack=isMenuPage(view),showDashboardBack=isDashboardPanel(view),isGaming=view==='gaming-room';
 const isSubject=view==='classroom'&&(classroomSearch().has('subject')||(extraClassroom()?.path.kind==='books'&&classroomSearch().has('book')));
 const isExplore=view==='library'&&!!exploreHeading(new URLSearchParams(librarySearch()).get('area'));
 $('page-back').hidden=!(view==='library'&&librarySearch()&&!isExplore);
 $('classroom-subject-back').hidden=!(isSubject||isExplore||showMenuPageBack||showDashboardBack);
 $('primary-top-actions').hidden=isProfile||view==='purchased';
 $('profile-settings').hidden=!isProfile;
 $('study-back').hidden=view!=='study'&&!isGaming;
 $('open-notifications').hidden=isGaming||view==='study'||isSubject||isExplore||showMenuPageBack||showDashboardBack;$('open-menu').hidden=isGaming||view==='study'||isSubject||isExplore||showMenuPageBack||showDashboardBack;
 syncNoticeDot();
 if(view==='study'){if(!keepStudy)mountStudyRoom(main,{getClassroom:()=>({
  id:extraClassroom()?.id||primaryClassroomId,name:extraClassroom()?.name||'Main Classroom',subjects:makePath().subjects.map(x=>x.name)
 })});return;}
 if(isGaming){gamingRoom();return;}
 if(showDashboardBack){dashboardPanel(view);return;}
 if(view==='downloads'){if(!keepDownloads)mountDownloads(main);return;}
 if(view==='purchased'||view==='purchase-history'){mountPurchased(main,elem,{history:view==='purchase-history',receiptIcon:()=>icon('history')});return;}
 if(view==='become-partner'){
  if(!keepPartner)mountPartner(main,{elem,scope,storage:()=>window.localStorage});
  return;
 }
 if(view==='subscriptions'){mountSubscriptions(main,{elem,icon});return;}
 const path=makePath();
 if(view==='dashboard')dashboard();else if(view==='profile')profilePage();else if(view==='library')libraryPage();else{
  const query=classroomSearch(),target=query.get('subject'),variant=query.get('variant')||'';
  const subject=target?path.subjects.find(x=>x.name===target&&x.variant===variant):null;
  if(subject)classroomSubject(path,subject);else classroom(path);
 }
}
function showPanel(title,nodes){
 $('panel-title').textContent=title;panel.className='profile-settings-panel';
 $('panel-content').replaceChildren(...nodes);
 if(!panel.open)panel.showModal();
 else $('close-panel').focus({preventScroll:true});
}
function returnFromProfileEditor(){panel.close();}
function openProfileEditor(field=''){
 const session=window.eduFolioSession;
 const initial=session?.own()?.profile;
 if(!initial||typeof session.updateProfile!=='function')return;
 if(!/^[6-9]\d{9}$/.test(initial.mobile||'')){location.assign(edit);return;}
 const editor=buildProfileEditor({elem,initial,campuses:universityEntries([]),onCancel:returnFromProfileEditor,onSave:async function(next){
  if(!await session.updateProfile(next))return false;
  profile=session.own()?.profile||next;syncLegacy();render();returnFromProfileEditor();
  main.querySelector('[data-profile-edit="'+(field||'all')+'"]')?.focus({preventScroll:true});
  return true;
 }});
 showPanel(uiText('Edit Profile'),[editor.form]);
 panel.classList.add('preview-profile-editor');
 $('close-panel').setAttribute('aria-label',uiText('Close'));
 editor.focus(field);
}
function settingsPanel(fromMenu=false){
 const theme=button('',()=>themePanel(fromMenu),'nav-link menu-action settings-theme-action');
 theme.append(icon('theme'),elem('span',uiText('App Theme')));
 const language=button('',()=>languagePanel(fromMenu),'nav-link menu-action settings-language-action');
 language.append(icon('language'),elem('span',uiText('App Language')));
 const logout=button('',()=>logoutPanel(fromMenu),'nav-link menu-action settings-logout-action');
 logout.append(icon('logout'),elem('span',uiText('Log out')));
 const preferences=[['notices','Notifications'],['storage','Downloads & Storage'],['reading','Reading Preferences']].map(([key,label])=>{
  const row=button('',()=>extraSettingsPanel(key,fromMenu),'nav-link menu-action settings-extra-action');
  row.dataset.settingsOption=key;row.append(icon(key),elem('span',uiText(label)));return row;
 });
 showPanel(uiText('Settings'),[...preferences,language,theme,logout]);
 if(fromMenu){
  panel.classList.add('settings-from-menu');
  $('close-panel').setAttribute('aria-label',uiText('Back to Menu'));
 }else $('close-panel').setAttribute('aria-label','Close');
}
function extraSettingsPanel(key,fromMenu){
 const title={reading:'Reading Preferences',notices:'Notifications',storage:'Downloads & Storage'}[key];
 const body=elem('section','','extra-settings-content');
 const status=elem('p','','theme-status');status.setAttribute('role','status');
 showPanel(uiText(title),[body,status]);
 $('panel-title').prepend(icon(key));
 panel.classList.add('extra-settings-panel');
 if(key==='reading')panel.classList.add('reading-preferences-panel');
 panel.dataset.extraSetting=key;panel.dataset.extraFromMenu=fromMenu?'yes':'no';
 $('close-panel').setAttribute('aria-label',uiText('Back to Settings'));
 if(key==='storage'){
  mountDownloadSettings(body,{elem,t:uiText});
  return;
 }
 const scope=studentScope(),form=elem('fieldset','','theme-options extra-settings-options');
 if(key==='reading')form.setAttribute('aria-label','PDF reader');
 else form.append(elem('legend','In-app notifications'));
 const initial=key==='reading'?loadReadingPreferences(scope):loadNoticePreferences(scope);
 let preferences={...initial};
 const save=next=>{
  const ok=key==='reading'?saveReadingPreferences(scope,next):saveNoticePreferences(scope,next);
  if(ok){preferences=next;if(key==='notices')syncNoticeDot();}
  status.textContent=ok?(key==='reading'?'':'Saved on this device.'):'Could not save on this device.';
  return ok;
 };
 const toggle=(name,label)=>{
  const row=elem('label','','theme-choice'),control=elem('input');
  control.type='checkbox';control.checked=preferences[name]===true;
  control.addEventListener('change',()=>{if(!save({...preferences,[name]:control.checked}))control.checked=preferences[name]===true;});
  row.append(control,elem('span',label));form.append(row);
 };
 if(key==='reading'){
  const disclosures=[];
  function choiceGroup(name,title,items){
   const disclosure=elem('details','','reader-preference-disclosure');
   const summary=elem('summary','','reader-preference-summary'),words=elem('span','','reader-preference-summary-text');
   const selected=elem('span','','reader-preference-current'),arrow=elem('span','','reader-preference-chevron');
   arrow.setAttribute('aria-hidden','true');
   words.append(elem('strong',title),selected);summary.append(words,arrow);disclosure.append(summary);
   disclosures.push(disclosure);
   disclosure.addEventListener('toggle',()=>{if(disclosure.open)for(const other of disclosures)if(other!==disclosure)other.open=false;});
   const group=elem('fieldset','','reader-preference-group'),controls=[];
   group.setAttribute('aria-label',title);
   const chosen=()=>name==='zoom'&&preferences.zoom==='100'?'fit':preferences[name];
   const syncSummary=()=>{const item=items.find(([value])=>value===chosen());selected.textContent=item?.[2]||item?.[1]||'';};
   syncSummary();
   for(const [value,label] of items){
    const row=elem('label','','reader-preference-choice'),radio=elem('input');
    const tick=elem('span','','reader-preference-tick');tick.setAttribute('aria-hidden','true');
    radio.type='radio';radio.name='reader-preference-'+name;radio.value=String(value);radio.checked=chosen()===value;
    controls.push([radio,value]);
    radio.addEventListener('change',()=>{
     if(!radio.checked)return;
     if(!save({...preferences,[name]:value})){for(const [input,option] of controls)input.checked=chosen()===option;return;}
     syncSummary();disclosure.open=false;summary.focus({preventScroll:true});
    });
    row.append(elem('span',label),radio,tick);group.append(row);
   }
   disclosure.append(group);form.append(disclosure);
  }
  choiceGroup('resume','Start reading at',[[false,'Continue from first page','First page'],[true,'Continue from last page','Last page']]);
  choiceGroup('zoom','Default zoom',[['fit','Fit page'],['75','75%'],['125','125%'],['150','150%']]);
  choiceGroup('pageMode','PDF page navigation',[['vertical','Vertical Scroll'],['horizontal','Swipe left / right']]);
  body.append(form);
 }else{
  for(const [name,label] of noticeTypes)toggle(name,label);
  body.append(form,elem('p','These choices apply to the bell. Notices are still visible on the Notice Board.','theme-status'));
  const push=elem('section','','push-settings-note');
  push.append(elem('strong','Phone push'),elem('p','Phone notifications aren’t available yet.','theme-status'));
  body.append(push);
 }
}
let logoutPending=false;
function returnFromLogout(fromMenu){
 if(logoutPending)return;
 settingsPanel(fromMenu);
 panel.querySelector('.settings-logout-action')?.focus({preventScroll:true});
}
function logoutPanel(fromMenu){
 const note=elem('p',uiText('You’ll need to sign in again.'),'settings-logout-note');
 const status=elem('p','','settings-logout-status');status.setAttribute('role','status');
 const controls=elem('div','','settings-logout-buttons');
 const cancel=button(uiText('Cancel'),()=>returnFromLogout(fromMenu),'btn out');
 const confirm=button(uiText('Log out'),async()=>{
  if(logoutPending)return;
  logoutPending=true;confirm.disabled=true;cancel.disabled=true;
  status.textContent=uiText('Logging out…');
  try{if(!window.eduFolioSession)throw Error();await window.eduFolioSession.signOut();location.replace('./account.html?from=home');}
  catch{logoutPending=false;confirm.disabled=false;cancel.disabled=false;status.textContent=uiText('Could not log out. Try again.');confirm.focus({preventScroll:true});}
 },'btn out settings-logout-confirm');
 controls.append(cancel,confirm);
 showPanel(uiText('Log out?'),[note,controls,status]);
 panel.classList.add(fromMenu?'logout-from-menu':'logout-from-profile');
 $('close-panel').setAttribute('aria-label',uiText('Back to Settings'));
 cancel.focus({preventScroll:true});
}
function themePanel(fromMenu){
 const form=elem('fieldset','','theme-options'),legend=elem('legend',uiText('App appearance'));
 const status=elem('p','','theme-status');status.setAttribute('role','status');
 form.append(legend);
 for(const [value,label] of [['dark','Dark'],['light','Light'],['device','Device default']]){
  const row=elem('label','','theme-choice'),radio=elem('input');
  radio.type='radio';radio.name='edu-app-theme';radio.value=value;
  radio.checked=(window.eduTheme?.preference||'device')===value;
  radio.addEventListener('change',()=>{
   if(radio.checked&&window.eduTheme) status.textContent=window.eduTheme.set(value)?'':'Changed for this visit only.';
  });
  row.append(radio,elem('span',uiText(label)));form.append(row);
 }
 showPanel(uiText('App Theme'),[form,status]);
 $('panel-title').prepend(icon('theme'));
 panel.classList.add(fromMenu?'theme-from-menu':'theme-from-profile');
 $('close-panel').setAttribute('aria-label',uiText('Back to Settings'));
}
function languagePanel(fromMenu){
 const form=elem('fieldset','','theme-options app-language-options'),legend=elem('legend'),hint=elem('p','','theme-status'),status=elem('p','','theme-status');
 status.setAttribute('role','status');
 form.append(legend);
 function updateText(){
  $('panel-title').replaceChildren(icon('language'),elem('span',uiText('App Language')));
  legend.textContent=uiText('Choose the app language');
  hint.textContent=uiText('Changes menus and navigation. Study material stays in its original language.');
  $('close-panel').setAttribute('aria-label',uiText('Back to Settings'));
 }
 const options=elem('div','','app-language-scroll');form.append(options);
 for(const [value,label] of languageOptions){
  const row=elem('label','','theme-choice'),radio=elem('input'),word=elem('span',label);
  word.lang=value;radio.type='radio';radio.name='edu-app-language';radio.value=value;radio.checked=appLanguage.value===value;
  radio.addEventListener('change',()=>{
   if(!radio.checked)return;
   const saved=appLanguage.set(value);syncLanguageChrome();updateText();
   status.textContent=saved?'':uiText('Changed for this visit only.');
  });
  row.append(radio,word);options.append(row);
 }
 showPanel(uiText('App Language'),[form,hint,status]);
 panel.classList.add(fromMenu?'language-from-menu':'language-from-profile');
 updateText();
}
function saveClassrooms(next,status){
 try{localStorage.setItem(classroomStoreKey(studentScope()),JSON.stringify(next));return true;}
 catch{status.textContent='Could not save on this device. Allow browser storage and try again.';return false;}
}
function openClassroom(next,status){
 if(next.active===classrooms.active&&next.rows===classrooms.rows){panel.close();if(location.hash!=='#classroom')location.hash='#classroom';return true;}
 if(!saveClassrooms(next,status))return false;
 classrooms=next;panel.close();syncLegacy();
 if(location.hash!=='#classroom')location.hash='#classroom';else{render();main.focus({preventScroll:true});}
 return true;
}
function cardSwitchClassroom(){
 if(!classrooms.rows.length)return;
 const ids=[primaryClassroomId,...classrooms.rows.map(row=>row.id)];
 const id=ids[(ids.indexOf(classrooms.active)+1)%ids.length];
 const status=$('classroom-switch-status');
 if(openClassroom({...classrooms,active:id},status))$('classroom-card-shortcut')?.focus({preventScroll:true});
}
const switchOrigin=()=>panel.classList.contains('switch-from-menu');
function switchClassroomPanel(message='',fromMenu=false){
 const group=elem('section','','classroom-switcher'),list=elem('div','','classroom-switch-list'),status=elem('p',typeof message==='string'?message:'','muted');
 status.setAttribute('role','status');
 const mainPath=studyPath(profile),items=[{id:primaryClassroomId,name:'Main Classroom',description:mainPath.label||'Complete your study path'},...classrooms.rows.map(row=>({...row,description:studyPath(row.path).label}))];
 group.append(elem('p',items.length+' of '+maxClassrooms+' classrooms · Saved on this device','muted'),list,status);
 for(const row of items){
  const active=row.id===classrooms.active,control=button('',()=>openClassroom({...classrooms,active:row.id},status),'classroom-switch-row');
  control.setAttribute('aria-pressed',String(active));
  const words=elem('span');words.append(elem('strong',row.name),elem('small',row.description));
  control.append(words,elem('span',active?'Active':'Open','classroom-switch-chip'));
  const tile=elem('div','','classroom-switch-card'),tools=elem('div','','classroom-switch-actions');
  if(row.id===primaryClassroomId)tools.append(mark('Edit Profile',edit,'classroom-profile-link'));
  else{
   const remove=button('Delete Classroom',()=>deleteClassroomPanel(row.id,fromMenu),'classroom-delete-link');
   remove.setAttribute('aria-label','Delete Classroom: '+row.name);tools.append(remove);
  }
  tile.append(control,tools);list.append(tile);
 }
 if(items.length<maxClassrooms)group.append(button('+ Add Classroom',()=>addClassroomPanel(fromMenu),'classroom-add-button'));
 else group.append(elem('p','You’ve reached the five-classroom limit on this device.','muted'));
 showPanel('Switch Classroom',[group]);
 panel.classList.add('switch-classroom-panel');if(fromMenu)panel.classList.add('switch-from-menu');
 $('close-panel').setAttribute('aria-label',fromMenu?'Back to Menu':'Close');
}
function deleteClassroomPanel(id,fromMenu=false){
 const row=classrooms.rows.find(entry=>entry.id===id);if(!row||id===primaryClassroomId)return;
 const group=elem('section','','classroom-delete-confirm'),status=elem('p','','muted'),actions=elem('div','','reader-actions');
 status.setAttribute('role','status');
 const active=classrooms.active===id;
 const cancel=button('Cancel',()=>switchClassroomPanel('',fromMenu),'btn out');
 const confirm=button('Delete Classroom',()=>{
  const next=removeClassroom(classrooms,id);
  if(!next||!saveClassrooms(next,status))return;
  const wasActive=classrooms.active===id;classrooms=next;
  if(wasActive){
   syncLegacy();
   if(current()==='classroom'&&location.hash!=='#classroom')location.hash='#classroom';
   else render();
  }
  switchClassroomPanel(wasActive?'Classroom deleted. Main Classroom is now active.':'Classroom deleted.',fromMenu);
 },'btn classroom-delete-button');
 group.append(elem('p','Delete “'+row.name+'” from this device?'),elem('p',active?'Main Classroom will become active. Your study materials and downloads stay.':'Your study materials and downloads stay.','muted'),actions,status);
 actions.append(cancel,confirm);showPanel('Delete Classroom',[group]);panel.classList.add('delete-classroom-panel');if(fromMenu)panel.classList.add('switch-from-menu');
 $('close-panel').setAttribute('aria-label','Back to Switch Classroom');cancel.focus({preventScroll:true});
}
function classroomChoiceMatches(choice,query){
 const normalize=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase('en-IN').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const compact=value=>normalize(value).replace(/\s+/g,'');
 const q=normalize(query);if(!q)return true;
 const terms=[choice[1],...(choice[2]||[])].map(normalize).filter(Boolean);
 return terms.some(term=>compact(term)===compact(q)||(q.length>3&&term.includes(q)))||
  q.split(' ').every(part=>terms.some(term=>term.split(' ').some(token=>token.startsWith(part))));
}
const classroomDegreeAliases={
 ba:'Bachelor of Arts',ma:'Master of Arts',bsc:'Bachelor of Science',msc:'Master of Science',
 bcom:'Bachelor of Commerce',mcom:'Master of Commerce',bca:'Bachelor of Computer Applications',mca:'Master of Computer Applications',
 bba:'Bachelor of Business Administration',mba:'Master of Business Administration',
 btech:'Bachelor of Technology',mtech:'Master of Technology',bed:'Bachelor of Education',med:'Master of Education',
 llb:'Bachelor of Laws',llm:'Master of Laws',bpharm:'Bachelor of Pharmacy',mpharm:'Master of Pharmacy',
 be:'Bachelor of Engineering',me:'Master of Engineering',bdes:'Bachelor of Design',mdes:'Master of Design',
 bped:'Bachelor of Physical Education',mped:'Master of Physical Education'
};
function classroomCourseAliases(degree,variant){
 const code=String(degree).split(/[·(]/)[0].toLowerCase().replace(/[^a-z0-9]/g,'');
 const words=String(degree).match(/[\p{L}\p{N}]+/gu)||[];
 return [degree,variant,code,classroomDegreeAliases[code],words.filter(w=>!/^of$/i.test(w)).map(w=>w[0]).join('')];
}
function alphabeticalClassroomPicker(select,heading,placeholder,choices,search){
 const picker=elem('details','','classroom-az-picker'),summary=elem('summary','','classroom-az-summary');
 const selected=elem('span',placeholder,'classroom-az-value'),mark=elem('span','✓','classroom-az-tick');
 mark.hidden=true;mark.setAttribute('aria-hidden','true');
 summary.append(selected,mark);picker.append(summary);
 summary.setAttribute('aria-label',heading+': '+placeholder);
 const columns=elem('div','','classroom-az-columns'),index=elem('nav','','classroom-az-index'),list=elem('div','','classroom-az-list');
 index.setAttribute('aria-label','Jump to a letter for '+heading);
 const groups=new Map(classroomAlphabet.map(letter=>[letter,[]])),links=new Map(),sections=[];
 const empty=elem('p','No matching options.','classroom-search-empty');empty.hidden=true;empty.setAttribute('role','status');
 for(const choice of choices)groups.get(classroomLetter(choice[1])).push(choice);
 for(const letter of classroomAlphabet){
  const group=groups.get(letter),head=group.length?elem('h4',letter,'classroom-az-heading'):null;
  const jump=button(letter,()=>{
   if(!head)return;
   list.scrollTop=head.offsetTop;
   for(const entry of index.children)entry.removeAttribute('aria-current');
   jump.setAttribute('aria-current','true');
  },'classroom-az-letter');
  jump.disabled=!head;jump.setAttribute('aria-label',letter==='#'?'Numbers and symbols':'Names starting with '+letter);
  index.append(jump);if(!head)continue;
  const options=[];sections.push({head,jump,options});list.append(head);
  for(const choice of group){
   const [value,title]=choice;
   const row=button('',()=>{
    const changed=select.value!==value;
    select.value=value;
    selected.textContent=title;summary.setAttribute('aria-label',heading+': '+title);mark.hidden=false;
    for(const [key,b] of links)b.setAttribute('aria-pressed',String(key===value));
    picker.open=false;if(search)search.reset();summary.focus({preventScroll:true});
    if(changed)select.dispatchEvent(new Event('change',{bubbles:true}));
   },'classroom-az-option');
   row.setAttribute('aria-pressed','false');
   const tick=elem('span','✓','classroom-az-tick');tick.setAttribute('aria-hidden','true');
   row.append(elem('span',title),tick);links.set(value,row);options.push({choice,row});list.append(row);
  }
 }
 list.append(empty);columns.append(index,list);picker.append(columns);
 if(search){
  search.input.addEventListener('input',()=>{
   let shown=0;
   for(const {head,jump,options} of sections){
    let n=0;
    for(const {choice,row} of options){
     row.hidden=!classroomChoiceMatches(choice,search.input.value);if(!row.hidden)n++;
    }
    head.hidden=!n;jump.disabled=!n;shown+=n;jump.removeAttribute('aria-current');
   }
   list.scrollTop=0;empty.hidden=Boolean(shown);
  });
  search.toggle.addEventListener('click',()=>{
   if(!search.input.hidden){search.reset();summary.focus({preventScroll:true});return;}
   search.input.hidden=false;search.toggle.setAttribute('aria-expanded','true');
   picker.open=true;search.input.focus({preventScroll:true});
  });
 }
 picker.addEventListener('toggle',()=>{
  if(picker.open)for(const other of picker.closest('form')?.querySelectorAll('details.classroom-az-picker[open]')||[])if(other!==picker)other.open=false;
 });
 picker.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&picker.open){
   event.preventDefault();event.stopPropagation();picker.open=false;summary.focus({preventScroll:true});
  }
 });
 return picker;
}
function addClassroomPanel(fromMenu=false){
 if(classrooms.rows.length>=maxClassrooms-1){switchClassroomPanel('',fromMenu);return;}
 const form=elem('form','','classroom-add-form'),fields=elem('div'),status=elem('p','','muted');
 status.setAttribute('role','status');
 const sortLabels=new Intl.Collator('en-IN',{numeric:true,sensitivity:'base'});
 const select=(text,placeholder,options,where=fields,keepOrder=false,searchKind='')=>{
  const label=elem(keepOrder?'label':'div','','classroom-select-field classroom-select-headed'+(keepOrder?'':' classroom-indexed-field')),pick=elem('select');
  pick.required=keepOrder;pick.hidden=!keepOrder;
  const hint=elem('option',placeholder);
  hint.value='';hint.disabled=true;hint.selected=true;hint.dataset.placeholder='true';pick.append(hint);
  const choices=keepOrder?options:[...options].sort((a,b)=>sortLabels.compare(a[1],b[1]));
  for(const [value,title] of choices){
   const option=elem('option',title);option.value=value;pick.append(option);
  }
  const caption=elem('span',text,'classroom-select-label');
  let search=null;
  if(searchKind){
   caption.classList.add('classroom-select-search-head');
   const input=elem('input','','classroom-choice-search');
   input.type='search';input.hidden=true;input.autocomplete='off';input.placeholder='Search '+searchKind;
   input.setAttribute('aria-label','Search '+searchKind);
   input.id='classroom-'+searchKind+'-search';
   const toggle=button('',()=>{},'classroom-choice-search-button');
   toggle.setAttribute('aria-label','Search '+searchKind);toggle.setAttribute('aria-controls',input.id);
   toggle.setAttribute('aria-expanded','false');
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS('http://www.w3.org/2000/svg','path');
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
   path.setAttribute('d','m20 20-4.4-4.4M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z');svg.append(path);toggle.append(svg);
   caption.replaceChildren(elem('span',text),input,toggle);
   search={input,toggle,reset(){
    input.value='';input.hidden=true;toggle.setAttribute('aria-expanded','false');
    input.dispatchEvent(new Event('input'));
   }};
  }
  label.append(caption,pick);
  if(!keepOrder)label.append(alphabeticalClassroomPicker(pick,text,placeholder,choices,search));
  where.append(label);return pick;
 };
 const name=elem('input');name.className='classroom-name-input';name.maxLength=60;name.required=true;name.autofocus=true;name.placeholder='e.g. College or SSC Prep';
 name.addEventListener('input',()=>name.setCustomValidity(''));
 const nameLabel=elem('label','Classroom name');nameLabel.append(name);form.append(nameLabel);
 const category=select('Choose a type','Select a classroom type',classroomTypes,form);
 let build=()=>null;
 category.addEventListener('change',()=>{
  fields.replaceChildren();status.textContent='';build=()=>null;
  if(category.value==='college'){
   const campuses=universityEntries([]).filter(row=>programmeTracks(row.name).length||row.name==='University of Rajasthan');
   const campus=select('Choose a university','Select a university',campuses.map(row=>{
    const words=row.name.match(/[\p{L}\p{N}]+/gu)||[];
    const abbreviations=[words,words.filter(word=>!/^(of|and|the|in|for)$/i.test(word))].map(list=>list.map(word=>word[0]).join(''));
    return [row.name,row.name,[...(Array.isArray(row.aliases)?row.aliases:[row.aliases]),row.city,row.state,...abbreviations]];
   }),fields,false,'university');
   const specific=elem('div');fields.append(specific);
   campus.addEventListener('change',()=>{
    specific.replaceChildren();build=()=>null;if(!campus.value)return;
    const tracks=programmeTracks(campus.value);
    const options=tracks.map(row=>[JSON.stringify([row.course,programmeId(row)]),[row.course,row.variant].filter(Boolean).join(' · '),classroomCourseAliases(row.course,row.variant)]);
    if(campus.value==='University of Rajasthan')options.unshift([JSON.stringify(['B.Sc','']),'B.Sc.',classroomCourseAliases('B.Sc','')]);
    const course=select('Choose a course','Select a course',options,specific,false,'course'),periodBox=elem('div');specific.append(periodBox);
    course.addEventListener('change',()=>{
     periodBox.replaceChildren();build=()=>null;if(!course.value)return;
     const [degree,variant]=JSON.parse(course.value),track=tracks.find(t=>t.course===degree&&programmeId(t)===variant);
     const fromSource=Object.keys(track?.terms||{}).filter(period=>/^(Semester|Year) (?:[1-9]|1[0-2])$/.test(period));
     const periods=fromSource.length?fromSource:campus.value==='University of Rajasthan'&&degree==='B.Sc'&&!variant?Array.from({length:6},(_,i)=>'Semester '+(i+1)):[...Array.from({length:12},(_,i)=>'Semester '+(i+1)),...Array.from({length:6},(_,i)=>'Year '+(i+1))];
     const period=select('Choose a semester or year','Select your study period',periods.map(t=>[t,t]),periodBox);
     if(!fromSource.length&&variant)periodBox.append(elem('p','Select your own study period. Course material appears only where available.','muted'));
     build=()=>period.value?{kind:'college',university:campus.value,course:degree,programme:variant,[period.value.startsWith('Year')?'year':'semester']:Number(period.value.split(' ')[1])}:null;
    });
   });
  }else if(category.value==='entrance'||category.value==='competitive'){
   const examDivision=category.value;
   const exam=select('Choose an exam','Select an exam',examList([],examDivision).map(row=>[row.name,row.name]),fields);
   build=()=>exam.value?{kind:'exam',exam:exam.value,examDivision}:null;
  }else if(category.value==='books'){
   fields.append(elem('p','Opens the same published books and publisher listings as Library → Books.','muted'));
   build=()=>({kind:'books'});
  }else if(category.value==='school'){
   const board=select('Choose a school board','Select a board',boardList([]).map(row=>[row.name,row.name]));
   const grade=select('Choose a class','Select a class',Array.from({length:12},(_,i)=>[String(i+1),'Class '+(i+1)]),fields,true);
   build=()=>board.value&&grade.value?{kind:'school',board:board.value,grade:Number(grade.value)}:null;
  }
 });
 form.append(fields,status);
 const actions=elem('div','','classroom-add-actions');
 const close=button('Close',()=>switchClassroomPanel('',fromMenu),'classroom-add-close');
 const submit=button('Add Classroom',()=>{
  const title=name.value.trim();
  if(!title){name.setCustomValidity('Enter a classroom name.');name.reportValidity();name.focus();status.textContent='Enter a classroom name.';return;}
  const path=build();
  if(!path){status.textContent='Choose a complete study path.';return;}
  const id=globalThis.crypto?.randomUUID?.()||'classroom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const next=addClassroom(classrooms,{id,name:title,path});
  if(!next){status.textContent='You can save up to five classrooms.';return;}
  openClassroom(next,status);
 },'classroom-add-button classroom-add-confirm');
 actions.append(close,submit);form.append(actions);
 form.addEventListener('submit',event=>event.preventDefault());
 showPanel('Add Classroom',[form]);
 panel.classList.add('add-classroom-panel');if(fromMenu)panel.classList.add('switch-from-menu');$('close-panel').setAttribute('aria-label','Back to Switch Classroom');
 name.focus({preventScroll:true});
}

const localClassroomPrefs=new Map();
function classroomPrefsKey(path){
 const session=window.eduFolioSession?.own();
 return preferenceKey(path,(session?.uid||'private-preview')+(extraClassroom()?'|'+studentScope()+'|'+extraClassroom().id:''));
}
function personalizedRows(path){
 const key=classroomPrefsKey(path);
 let raw=localClassroomPrefs.get(key);
 if(raw===undefined)try{raw=localStorage.getItem(key);}catch{}
 return subjectPreferences(path.subjects,restorePreference(raw));
}
function personalizationPanel(){
 const path=makePath(),group=elem('section','','menu-personalization'),
  intro=elem('p','Hide or reorder your Classroom subjects. Changes save on this device.'),
  list=elem('ol','','classroom-preference-list'),status=elem('p');
 status.setAttribute('role','status');group.append(intro,list,status);
 function paint(){
  const rows=personalizedRows(path);
  if(!rows.length){list.replaceChildren();status.textContent='No Classroom subjects to personalize yet.';return;}
  const controls=[];
  const apply=(row,action,index)=>{
   const key=classroomPrefsKey(path),next=changePreference(rows,row?.key,action),raw=JSON.stringify(next);
   localClassroomPrefs.set(key,raw);
   let saved=true;try{localStorage.setItem(key,raw);}catch{saved=false;}
   if(current()==='classroom')render();
   paint();
   status.textContent=saved?(action==='reset'?'Default order and visibility restored.':action==='toggle'?(row.hidden?'Subject shown.':'Subject hidden.'):'Subject moved.'):'Changed for this visit only; device storage is unavailable.';
   const buttons=list.children[index]?.querySelectorAll('button');
   (Array.from(buttons||[]).find(b=>b.dataset.action===action&&!b.disabled)||Array.from(buttons||[]).find(b=>!b.disabled))?.focus({preventScroll:true});
  };
  for(const [i,row] of rows.entries()){
   const li=elem('li'),actions=elem('div','','preference-actions');
   const name=row.subject.name+(row.subject.variant?' · '+row.subject.variant:'');
   const toggle=button(row.hidden?'Show':'Hide',()=>apply(row,'toggle',i),'edu-control');
   const up=button('↑',()=>apply(row,'up',i-1),'edu-control'),down=button('↓',()=>apply(row,'down',i+1),'edu-control');
   up.disabled=i===0;down.disabled=i===rows.length-1;
   for(const [b,action,label] of [[toggle,'toggle',row.hidden?'Show':'Hide'],[up,'up','Move up'],[down,'down','Move down']]){
    b.dataset.action=action;b.setAttribute('aria-label',label+' '+name);
   }
   actions.append(toggle,up,down);
   const copy=elem('div');copy.append(elem('strong',name));
   if(row.hidden)copy.append(elem('small','Hidden'));
   li.append(copy,actions);controls.push(li);
  }
  list.replaceChildren(...controls);
 }
 paint();
 const preferenceFooter=elem('div','','classroom-pref-footer');
 const restoreDefaults=button('Restore defaults',()=>{
  const key=classroomPrefsKey(path);localClassroomPrefs.set(key,'{}');
  let saved=true;try{localStorage.removeItem(key);}catch{saved=false;}
  if(current()==='classroom')render();
  paint();status.textContent=saved?'Default order and visibility restored.':'Restored for this visit only; device storage is unavailable.';
 },'btn classroom-pref-restore');
 const done=button('Done',()=>menu('personalization'),'btn classroom-pref-done');
 preferenceFooter.append(restoreDefaults,done);group.append(preferenceFooter);
 showPanel('Personalize',[group]);
 $('panel-title').prepend(icon('personalization'));
 panel.classList.add('classroom-preference-panel');
 $('close-panel').setAttribute('aria-label',uiText('Back to Menu'));
}
let shareNoticeTimer;
async function shareApp(){
 const result=await openDeviceShare();
 if(result==='cancelled')return;
 if(result==='manual'){
  const field=elem('textarea','','share-message');field.rows=6;field.readOnly=true;field.value=shareCopy;
  field.setAttribute('aria-label','Message to share');
  infoPanel('share','Share M EDUWORLD',[elem('p','This browser can’t open the device share menu. Copy the selected message to share it.'),field]);
  field.focus();field.select();return;
 }
 if(panel.open)panel.close();
 if(result==='copied'){
  const toast=$('toast');toast.textContent='Share message copied.';
  clearTimeout(shareNoticeTimer);shareNoticeTimer=setTimeout(()=>{toast.textContent='';},2600);
 }
}
function infoPanel(key,title,children){
 showPanel(title,children);
 panel.classList.add('menu-info-panel');panel.dataset.returnMenuKey=key;
 $('close-panel').setAttribute('aria-label',uiText('Back to Menu'));
}
function faqPanel(){
 const area=elem('section','','menu-info-content');
 const entries=[
  ['How do I switch classrooms?','Open Menu → Switch Classroom. Each student can keep up to five classrooms in the same browser, including the Main Classroom. You can edit the Main Classroom’s study path through Edit Profile.'],
  ['How do I find notes or a syllabus?','Open a subject in Classroom, or browse a university, school board or exam in Library. Materials depend on the selected course and study period.'],
  ['Why is my Classroom empty?','Materials may not be available for that exact study path yet. Check your classroom or browse Library for material already listed.'],
  ['Where are my downloads?','Go to Menu → Downloads. Saved files are available in the browser where you saved them.'],
  ['Can I buy material?','Purchases are not available yet. Free materials are still available.']
 ];
 for(const [q,a] of entries){
  const item=elem('details','','menu-faq-item');item.append(elem('summary',q),elem('p',a));area.append(item);
 }
 showPanel('FAQs',[area]);panel.classList.add('menu-info-panel','help-faq-panel');
 $('close-panel').setAttribute('aria-label','Back to Help and Feedback');
}
function ratePanel(){
 const session=window.eduFolioSession;
 const area=elem('section','','menu-info-content app-review');
 const group=elem('fieldset'),stars=elem('div','','app-stars');
 const caption=elem('p','Choose a star rating','rating-caption');
 const status=elem('p','','rate-status');status.setAttribute('role','status');
 const moods=['😞','🙁','😐','😊','😍'],words=['Very disappointed','Disappointed','Okay','Happy','Love it'];
 let selected=0,mine=null,busy=false;
 const fields=[];
 function paint(n){
  selected=n;
  fields.forEach(({input,label},i)=>{
   input.checked=i===n-1;label.classList.toggle('gold',i<n);
  });
  caption.textContent=n?n+' out of 5 · '+words[n-1]:'Choose a star rating';
 }
 moods.forEach((mood,i)=>{
  const label=elem('label'),input=elem('input'),face=elem('span',mood,'emotion'),star=elem('span','★','star');
  input.type='radio';input.name='app-rating';input.value=String(i+1);
  input.setAttribute('aria-label',(i+1)+' out of 5 · '+words[i]);
  face.setAttribute('aria-hidden','true');star.setAttribute('aria-hidden','true');
  input.onchange=()=>{paint(i+1);status.textContent=''};
  label.append(input,face,star);stars.append(label);fields.push({input,label});
 });
 group.append(elem('legend','How is your study experience?'),stars,caption);
 const row=elem('div','','app-review-links');
 const write=button('Write review',()=>toggle(box.hidden),'review-action');
 const save=button('Save rating',()=>send('stars'),'review-action');
 const box=elem('div','','app-review-editor'),text=elem('textarea');
 box.id='app-review-editor';box.hidden=true;
 write.setAttribute('aria-controls',box.id);write.setAttribute('aria-expanded','false');
 text.rows=4;text.maxLength=400;text.placeholder='What helped you? What could be better?';text.setAttribute('aria-label','Your public review');
 text.dir='auto';
 const note=elem('p','Your review and stars will be public immediately. Only admins can look up your account. Leave out personal details and links.');
 const count=elem('small','0 / 400');
 text.oninput=()=>{count.textContent=text.value.length+' / 400';status.textContent=''};
 const actions=elem('div','','app-review-links');
 const clear=button('Clear',()=>{text.value='';text.oninput();text.focus()},'review-action');
 const post=button('Post review',()=>send('review'),'review-action');
 const remove=button('Remove my rating and review',()=>send('remove'),'review-action remove-review');
 remove.hidden=true;
 const publicLink=link('Read public reviews','./#public-feedback','review-action');publicLink.target='_blank';publicLink.rel='noopener';
 const policy=link('Review guidelines','./terms.html#reviews','review-action');policy.target='_blank';policy.rel='noopener';
 const links=elem('div','','app-review-links review-foot');
 links.append(publicLink,policy);
 actions.append(clear,post);box.append(note,text,count,actions);row.append(write,save);
 area.append(group,row,box,status,remove,links);
 function toggle(on){
  box.hidden=!on;write.setAttribute('aria-expanded',String(on));
  if(on)text.focus();
 }
 function show(data){
  mine=data;paint(data?.stars||0);remove.hidden=!mine;
  text.value=data?.body||'';count.textContent=text.value.length+' / 400';
  write.textContent=data?.body?'Edit review':'Write review';
  post.textContent=data?.body?'Update review':'Post review';
  save.textContent=mine?'Update rating':'Save rating';
  remove.textContent=data?.body?'Remove my rating and review':'Remove my rating';
 }
 function lock(on){
  busy=on;
  for(const el of area.querySelectorAll('button,input,textarea'))el.disabled=on;
 }
 const retry=button('Retry',()=>send('read'),'review-action');
 retry.hidden=true;area.insertBefore(retry,links);
 async function send(mode){
  if(busy)return;
  if(mode!=='read'&&mode!=='remove'&&!selected){status.textContent='Choose a star first.';fields[0].input.focus();return}
  const draft=text.value;
  if(mode==='review'&&!draft.trim()){status.textContent='Write your review before posting.';text.focus();return}
  if(mode==='remove'&&!confirm('Remove your rating and any review from M Eduworld?'))return;
  const method=mode==='read'?'GET':mode==='remove'?'DELETE':'POST';
  const payload=mode==='review'?{stars:selected,body:draft.trim(),publish:true}:{stars:selected};
  lock(true);retry.hidden=true;status.textContent=mode==='read'?'Loading your rating…':'Saving…';
  try{
   const result=await session.review(method,payload);
   show(result);
   if(mode==='stars'&&!box.hidden){text.value=draft;text.oninput()}
   else toggle(false);
   status.textContent=mode==='read'?(mine?.body?'Your review is public.':''):mode==='review'?'Your review is public.':mode==='remove'?'Your feedback was removed.':'Rating saved.';
   lock(false);
  }catch(e){
   status.textContent=e.name==='Error'?e.message:'Unable to confirm the result. Check your connection and try again.';
   if(mode==='read'){retry.disabled=false;retry.hidden=false}
   else lock(false);
  }
 }
 infoPanel('rate','Rate M Eduworld',[area]);send('read');
}
function openReviewRoute(){
 if(!profile||location.hash!=='#rate-this-app')return;
 history.replaceState(history.state,'',location.pathname+location.search+'#classroom');
 lastNavigationHash=location.hash;
 ratePanel();
}
function helpPanel(){
 const area=elem('section','','menu-info-content help-content');
 const faq=button('',faqPanel,'btn out help-faq-button');faq.append(icon('faq'),elem('span','FAQs'));
 area.append(elem('p','Find quick answers or tell us what isn’t working.'),faq);
 const contacts=elem('section','','help-box help-contact-box');
 const contactActions=elem('div','','help-contact-actions');
 const mail=link('','mailto:scholarsphare2007@gmail.com?subject=M%20EDUWORLD%20support','btn help-contact-button');
 const whatsapp=link('','https://wa.me/919460458664','help-contact-whatsapp');
 const ns='http://www.w3.org/2000/svg',envelope=document.createElementNS(ns,'svg'),lines=document.createElementNS(ns,'path');
 envelope.setAttribute('viewBox','0 0 24 24');envelope.setAttribute('aria-hidden','true');
 lines.setAttribute('d','M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-1 2 9 6 9-6');
 envelope.append(lines);mail.append(envelope,elem('span','Email'));
 // Unmodified Chat on WhatsApp button from WhatsApp Help Center article 5913398998672934.
 const whatsappArt=elem('img');whatsappArt.src='./assets/whatsapp-chat-green.svg';whatsappArt.alt='Chat on WhatsApp';
 whatsappArt.width=189;whatsappArt.height=40;
 whatsappArt.addEventListener('error',()=>{whatsapp.replaceChildren(elem('span','Chat on WhatsApp'));whatsapp.classList.add('btn','help-contact-button');},{once:true});
 whatsapp.setAttribute('aria-label','Chat on WhatsApp');whatsapp.append(whatsappArt);
 whatsapp.target='_blank';whatsapp.rel='noopener noreferrer';
 contactActions.append(mail,whatsapp);
 contacts.append(elem('h3','Contact Us'),contactActions,
  elem('p','Send us your question by email or WhatsApp. The admin handles replies directly, so please allow some time for a response.','help-contact-note'));
 area.append(contacts);

 const feedback=elem('section','','help-box help-feedback');
 const form=elem('form','','help-feedback-form'),message=elem('textarea'),status=elem('p','','help-feedback-status'),preview=elem('textarea');
 const scope=JSON.stringify(studentScope()),draftKey='medu.feedback-draft.v1:'+scope;
 try{
  const draft=JSON.parse(localStorage.getItem(draftKey));if(typeof draft?.message==='string')message.value=draft.message.slice(0,1200);
 }catch{}
 message.required=true;message.maxLength=1200;message.rows=4;message.placeholder='What happened? Include a course or page name if useful.';
 const messageLabel=elem('label','Write your feedback','help-feedback-message');messageLabel.append(message);
 status.setAttribute('role','status');preview.hidden=true;preview.readOnly=true;preview.rows=3;preview.setAttribute('aria-label','Feedback text to copy');
 function getMessage(){const value=message.value.trim().slice(0,1200);if(!value){status.textContent='Write your feedback first.';message.focus();return '';}return value;}
 const save=elem('button','Save draft','btn');save.type='submit';
 const copy=button('Copy feedback',async()=>{
  const value=getMessage();if(!value)return;
  const line=String.fromCharCode(10),text='M EDUWORLD feedback'+line+line+value;
  try{await navigator.clipboard.writeText(text);status.textContent='Copied. Nothing was sent.';}
  catch{preview.value=text;preview.hidden=false;preview.focus();preview.select();status.textContent='Copy the selected text. Nothing was sent.';}
 },'btn out');
 form.addEventListener('submit',event=>{
  event.preventDefault();const value=getMessage();if(!value)return;
  try{localStorage.setItem(draftKey,JSON.stringify({message:value}));status.textContent='Draft saved on this device. Nothing was sent.';}
  catch{status.textContent='This browser could not save the draft.';}
 });
 const actions=elem('div','','reader-actions');actions.append(save,copy);
 form.append(messageLabel,elem('p','Save or copy your feedback on this device, then send it through Email or WhatsApp. Don’t include passwords or payment details.'),actions,status,preview);
 feedback.append(elem('h3','Private feedback'),form);area.append(feedback);
 area.prepend(button('Rate M Eduworld',ratePanel,'btn out'));
 infoPanel('help','Help & Feedback',[area]);
}
function termsPanel(){
 const area=elem('section','','menu-info-content');
 area.append(elem('p','M EDUWORLD by Maruty Techs is a study aid. These terms explain what to expect when using the app.'));
 for(const [label,copy] of [
  ['Study material and accuracy','We check material against available sources where we can. Material may still contain errors or be incomplete or out of date. Check the current syllabus, exam dates, eligibility and other official requirements with the relevant institution. We do not guarantee exam results.'],
  ['Sources and permissions','Third-party materials remain subject to their original rights and permissions. A link to a university, board, publisher or exam website does not mean it endorses M EDUWORLD. Use materials only as permitted by the source or applicable law.'],
  ['Paid access','If a paid item is available, review its price and access period before buying. These terms do not change existing purchases or limit rights you have under applicable law.'],
  ['Questions and corrections','If a material is incorrect, out of date or should not be listed, use Help & Feedback and include the material title and source link if available.']
 ])area.append(elem('h3',label),elem('p',copy));
 const sources=elem('section','','menu-sources');
 sources.append(elem('h3','Sources and credits'),elem('p','Use the official links on university, board and exam listings. For books, open the publisher listing from the book’s details.'));
 for(const [name,href] of [
  ['Terms & Conditions','./terms.html'],
  ['Privacy Policy','./privacy.html'],
  ['Rate M Eduworld','./folio-app.html#rate-this-app'],
  ['University sources and image credits','./university-image-credits.html'],
  ['School board sources','./school-board-sources.html'],
  ['Government exam sources','./government-exam-sources.html']
 ]){
  const ref=link(name,href,'menu-source-link');ref.target='_blank';ref.rel='noopener noreferrer';sources.append(ref);
 }
 area.append(sources);infoPanel('terms','Terms and Conditions',[area]);
}
function aboutPanel(){
 const area=elem('section','','menu-info-content');
 area.append(elem('h3','M EDUWORLD'),elem('p','Developed by Maruty Techs.'));
 area.append(elem('h3','Our vision'),elem('p','Make reliable study material easier to find. Students can explore their university, board or exam and build a Classroom around what they study.'));
 area.append(elem('h3','Development'),elem('p','Development and source verification are ongoing.'));
 infoPanel('about','About App',[area]);
}
function menuEntry(row,returnKey=''){
 const [label,url,key]=row;
 if(url){
  const item=navLink(row);
  if(returnKey)item.removeAttribute('aria-current');
  if(returnKey===key)item.dataset.menuReturn='true';
  if(isMenuPage(key))item.addEventListener('click',()=>{
   if(current()!==key){menuPageOrigin=location.hash||'#classroom';menuPageFromMenu=key;}
  });
  return item;
 }
 const actions={'switch-classroom':()=>switchClassroomPanel('',true),personalization:personalizationPanel,rate:ratePanel,help:helpPanel,terms:termsPanel,about:aboutPanel,share:shareApp};
 const item=button('',actions[key],'nav-link menu-action');
 if(returnKey===key)item.dataset.menuReturn='true';
 item.append(icon(key),elem('span',uiText(label)));return item;
}
function menu(returnKey=''){
 prepareShareLogo();
 returnKey=typeof returnKey==='string'?returnKey:'';
 $('panel-title').textContent=uiText('Menu');panel.className='navigation-panel';$('close-panel').setAttribute('aria-label',uiText('Close'));
 const footer=elem('footer','','menu-footer');
 footer.append(elem('small','Developed by MARUTY TECHS'));
 $('panel-content').replaceChildren(...menuNavigation.map(row=>menuEntry(row,returnKey)),footer);
 if(!panel.open)panel.showModal();
 else $('panel-content').children[menuNavigation.findIndex(row=>row[2]===(returnKey||'personalization'))]?.focus({preventScroll:true});
}
function alerts(){
 stopViewingNotices();
 $('panel-title').textContent=uiText('Notifications');panel.className='notifications-panel';$('close-panel').setAttribute('aria-label',uiText('Close'));
 const scope=bellScope(),reads=bellReads(),notices=bellNotices(),bar=elem('div','','notifications-toolbar'),count=elem('span','','notifications-count'),list=elem('div','','notifications-list');
 count.setAttribute('role','status');list.setAttribute('role','region');list.setAttribute('aria-label','Notification list');list.tabIndex=0;
 const rows=new Map(),timers=new Map(),active=()=>panel.open&&panel.contains(list)&&bellScope()===scope;
 const refresh=()=>{
  let unread=0;
  for(const [id,entries] of rows){const read=reads.has(id);for(const {row,tick} of entries){row.dataset.unread=String(!read);tick.textContent=read?'✓':'●';tick.setAttribute('aria-label',read?'Read':'Unread');}if(!read)unread+=entries.length;}
  count.textContent=unread?unread+' unread':notices.length?'All caught up':'No notifications';markAll.disabled=!unread;syncNoticeDot();
 };
 const mark=(ids)=>{if(!active())return;for(const id of ids)reads.add(id);saveNoticeReads(scope,reads);refresh();};
 const markAll=button('Mark all as read',()=>mark(rows.keys()),'btn notifications-mark-all');
 bar.append(count,markAll);
 if(demoBell)bar.prepend(elem('span','Demo','notifications-demo-label'));
 if(!demoBell&&!content)list.append(loading('Loading notifications…'));
 else if(!notices.length)list.append(elem('p',demoBell||content.available?'No notifications for the types you selected.':'Notifications are temporarily unavailable.','notifications-empty'));
 for(const n of notices){
  const id=noticeReadId(n),row=elem('article','','alert-item'),tick=elem('span','','alert-state'),body=elem('div','','alert-body');
  tick.setAttribute('role','img');body.append(n.href?external(n.title,n.href):elem('strong',n.title),elem('p',n.text));row.append(tick,body);list.append(row);
  if(!rows.has(id))rows.set(id,[]);rows.get(id).push({row,tick});row.addEventListener('click',()=>mark([id]));
 }
 $('panel-content').replaceChildren(bar,list);if(!panel.open)panel.showModal();refresh();
 if(typeof IntersectionObserver==='function'){
  const byRow=new Map([...rows].flatMap(([id,entries])=>entries.map(({row})=>[row,id])));
  const observer=new IntersectionObserver(entries=>{for(const e of entries){
   if(timers.has(e.target)){clearTimeout(timers.get(e.target));timers.delete(e.target);}
   const id=byRow.get(e.target);
   if(!active()||reads.has(id)||!e.isIntersecting||e.intersectionRect.height<Math.min(48,e.boundingClientRect.height*.45))continue;
   timers.set(e.target,setTimeout(()=>{timers.delete(e.target);if(active()&&!document.hidden&&!reads.has(id))mark([id]);},550));
  }},{root:list,threshold:[0,.1,.25,.45,.6,.8,1]});
  for(const [row,id] of byRow)if(!reads.has(id))observer.observe(row);
  stopViewingNotices=()=>{observer.disconnect();for(const t of timers.values())clearTimeout(t);timers.clear();stopViewingNotices=()=>{};};
 }
}
panel.addEventListener('close',()=>stopViewingNotices());
$('profile-settings').addEventListener('click',()=>{
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  $('profile-settings').querySelector('svg').animate?.([{transform:'rotate(0deg)'},{transform:'rotate(42deg)'},{transform:'rotate(0deg)'}],{duration:260,easing:'ease-out'});
 settingsPanel();
});
function closeMenuPanel(){
 if(panel.classList.contains('help-faq-panel')){
  helpPanel();panel.querySelector('.help-faq-button')?.focus({preventScroll:true});
 }else if(panel.classList.contains('menu-info-panel')){
  const key=panel.dataset.returnMenuKey;menu(key);
 }else if(panel.classList.contains('add-classroom-panel')||panel.classList.contains('delete-classroom-panel'))switchClassroomPanel('',switchOrigin());
 else if(panel.classList.contains('switch-classroom-panel')){
  if(switchOrigin()){
   menu();$('panel-content').children[menuNavigation.findIndex(row=>row[2]==='switch-classroom')]?.focus({preventScroll:true});
  }else{
   panel.close();$('classroom-card-shortcut')?.focus({preventScroll:true});
  }
 }else if(panel.classList.contains('preview-profile-editor')){
  returnFromProfileEditor();
 }else if(panel.classList.contains('extra-settings-panel')){
  const key=panel.dataset.extraSetting;
  settingsPanel(panel.dataset.extraFromMenu==='yes');
  panel.querySelector('[data-settings-option="'+key+'"]')?.focus({preventScroll:true});
 }else if(panel.classList.contains('logout-from-menu')||panel.classList.contains('logout-from-profile')){
  returnFromLogout(panel.classList.contains('logout-from-menu'));
 }else if(panel.classList.contains('language-from-menu')||panel.classList.contains('language-from-profile')){
  settingsPanel(panel.classList.contains('language-from-menu'));
  panel.querySelector('.settings-language-action')?.focus({preventScroll:true});
 }else if(panel.classList.contains('theme-from-menu')||panel.classList.contains('theme-from-profile')){
  settingsPanel(panel.classList.contains('theme-from-menu'));
  panel.querySelector('.settings-theme-action')?.focus({preventScroll:true});
 }else if(panel.classList.contains('settings-from-menu')||panel.classList.contains('classroom-preference-panel')){
  const setting=panel.classList.contains('settings-from-menu');menu();
  if(setting)$('panel-content').children[menuNavigation.findIndex(row=>row[2]==='settings')]?.focus({preventScroll:true});
 }else panel.close();
}
$('open-menu').onclick=menu;$('open-notifications').onclick=alerts;$('close-panel').onclick=closeMenuPanel;
panel.addEventListener('cancel',event=>{if(panel.matches('.menu-info-panel,.classroom-preference-panel,.settings-from-menu,.theme-from-menu,.theme-from-profile,.language-from-menu,.language-from-profile,.extra-settings-panel,.preview-profile-editor,.logout-from-menu,.logout-from-profile,.switch-classroom-panel,.add-classroom-panel,.delete-classroom-panel')){event.preventDefault();closeMenuPanel();}});
const isDashboardDetail=view=>view==='study'||view==='gaming-room'||isDashboardPanel(view);
const returnStateKey='folioDashboardReturn';
const appHash=()=>location.hash||'#classroom';
const getReturnState=()=>{
 const origin=history.state?.[returnStateKey];
 return origin?.target===location.hash?origin:null;
};
let activeDashboardReturn=getReturnState(),dashboardBackInProgress=false;
const linksFor=href=>Array.from(main.querySelectorAll('a[href]')).filter(a=>a.getAttribute('href')===href);
function rememberDashboardEntry(event){
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const anchor=event.target.closest?.('a[href^="#"]'),href=anchor?.getAttribute('href');
 if(!anchor||!main.contains(anchor)||anchor.target||anchor.hasAttribute('download')||!isDashboardDetail(routeFor(href))||href===appHash())return;
 const record={target:href,hash:appHash(),y:window.scrollY,index:linksFor(href).indexOf(anchor),offset:anchor.getBoundingClientRect().top};
 try{history.pushState({[returnStateKey]:record},'',href);}catch{return;}
 event.preventDefault();
 syncFolioRoute();
}
function backFromDashboardDetail(event){
 if(event&&(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey))return;
 event?.preventDefault();
 if(!activeDashboardReturn){location.hash='#dashboard';return;}
 if(!dashboardBackInProgress){dashboardBackInProgress=true;history.back();}
}
function restoreDashboardPosition(where){
 const expected=appHash();
 requestAnimationFrame(()=>{
  if(appHash()!==expected)return;
  const anchor=linksFor(where.target)[where.index];
  const top=anchor?window.scrollY+anchor.getBoundingClientRect().top-where.offset:where.y;
  anchor?.focus({preventScroll:true});
  window.scrollTo({top:Math.max(0,top),behavior:'instant'});
 });
}
$('study-back').onclick=backFromDashboardDetail;
$('classroom-subject-back').onclick=$('page-back').onclick=()=>{
 if(isDashboardPanel(current())){backFromDashboardDetail();return;}
 if(isMenuPage(current())){
  const page=current();
  if((page==='downloads'||page==='purchase-history')&&menuPageFromMenu!==page){menuPageFromMenu=page;menuPageOrigin='#classroom';}
  location.hash=menuPageFromMenu===page?menuPageOrigin:'#classroom';return;
 }
 if(current()!=='classroom'){location.hash=exploreParent(librarySearch());return;}
 const q=classroomSearch();if(q.has('type')){q.delete('type');location.hash='classroom?'+q;}else location.hash='classroom';
};
panel.addEventListener('click', e=>{
 if(e.target.closest?.('a')){if(!e.target.closest('a.menu-source-link'))panel.close();return;}
 if(e.target!==panel||!panel.open)return;
 const {left,right,top,bottom}=panel.getBoundingClientRect();
 if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)closeMenuPanel();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&classroomAnimation)classroomAnimation.muted=true;});
document.addEventListener('click',rememberDashboardEntry);
document.addEventListener('click',event=>{
 if(isMenuPage(current())&&event.target.closest?.('a[href^="#"]'))menuPageFromMenu='';
});
function syncFolioRoute(){
 const previousPage=routeFor(lastNavigationHash);
 const where=activeDashboardReturn?.hash===appHash()?activeDashboardReturn:null;
 activeDashboardReturn=getReturnState();
 dashboardBackInProgress=false;
 const backToMenu=menuPageFromMenu===previousPage&&(location.hash||'#classroom')===menuPageOrigin;
 if(current()!==menuPageFromMenu)menuPageFromMenu='';
 lastNavigationHash=location.hash;
 render();const pageTarget=current()==='purchase-history'?main.querySelector('.folio-purchase-history h1'):(isDashboardPanel(current())||current()==='gaming-room')?main.querySelector('h1'):main;if((isDashboardPanel(current())||current()==='gaming-room')&&pageTarget)pageTarget.tabIndex=-1;pageTarget?.focus({preventScroll:true});
 if(where)restoreDashboardPosition(where);else window.scrollTo(0,0);
 if(backToMenu)menu(previousPage);
 openReviewRoute();
}
window.addEventListener('hashchange',syncFolioRoute);
let legacySequence=0;
function syncLegacy(){
 const seq=++legacySequence,term=legacyTermFor(makePath());legacyCloud=[];legacyPending=Boolean(term);
 if(!term)return;
 import('../reader/edu-materials.js?v=classroom-subjects-1').then(m=>m.getLegacySemesterMaterials(term+' Sem')).then(rows=>{if(seq===legacySequence)legacyCloud=rows;}).catch(()=>{}).finally(()=>{
  if(seq!==legacySequence)return;legacyPending=false;
  if(current()==='classroom'||(current()==='library'&&new URLSearchParams(librarySearch()).has('subject')))render();
 });
}
let started=false;
function start(data){
 if(started||!data)return;started=true;profile=data;
 try{classrooms=restoreClassrooms(localStorage.getItem(classroomStoreKey(studentScope())));}catch{}
 syncLegacy();
 render();
 openReviewRoute();
 window.eduFolioBootReady=true;
 window.dispatchEvent(new Event('edu:folio-ready'));
 getContent().then(c=>{content=c;render();if(panel.open&&panel.classList.contains('notifications-panel')&&!demoBell)alerts();});
 import('../library/edu-browse.mjs?v=campus-badges-1').then(m=>{catalogueRenderer=m.renderCatalogue;if((current()==='library'&&location.hash.includes('?'))||(current()==='classroom'&&extraClassroom()?.path.kind==='books'))render();}).catch(()=>{catalogueUnavailable=true;if((current()==='library'&&location.hash.includes('?'))||(current()==='classroom'&&extraClassroom()?.path.kind==='books'))render();});
}
window.addEventListener('edu:profile',e=>start(e.detail));
start(window.eduProfile);
