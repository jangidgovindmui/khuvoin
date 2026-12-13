import {mountStudyRoom,connectStudyIndicator} from './edu-folio-study-room.mjs';
import {mountDownloads} from './edu-folio-downloads.mjs';
import {getContent} from './edu-content.mjs';
import {elem,link,external,image,catalogueHref,artwork,keyFor,renderMaterials} from './edu-directory.mjs';
import {studyPath,legacyTermFor,mergeLegacyRows,classroomMaterials} from './edu-folio-data.mjs';
import {sources as materialSources} from './material-sources.js';
const $=id=>document.getElementById(id);
const main=$('content'),panel=$('panel');
connectStudyIndicator($('study-timer-strip'));
const paths={classroom:'M4 5h16v13H4zM8 20h8M8 9h8m-8 4h5',dashboard:'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z',library:'M4 5h6l2 2 2-2h6v14h-6l-2 2-2-2H4zM12 7v14',downloads:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',profile:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-8 16-8 16 0',study:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v6l4 2',games:'M7 7h10q3 0 4 4l1 4q0 3-3 2l-3-3H8l-3 3q-3 1-3-2l1-4q1-4 4-4zm0 3v4m-2-2h4m7-2h1m2 3h1',edit:'M4 16.5V20h3.5L19 8.5 15.5 5zM13.5 7l3.5 3.5m-1.5-5 1.3-1.3a1.4 1.4 0 0 1 2 0l1 1a1.4 1.4 0 0 1 0 2L19 8.5'};
const nav=[['Classroom','#classroom','classroom'],['Dashboard','#dashboard','dashboard'],['Library','#library','library'],['Downloads','#downloads','downloads'],['Profile','#profile','profile']];
const edit='./account.html?view=profile&return=folio-profile';
let profile=null,content=null,seen=false,adIndex=0,legacyCloud=[],legacyPending=false;
const staticRows=()=>typeof resourcesData==='undefined'?[]:resourcesData;
const mergedLegacy=()=>mergeLegacyRows(staticRows(),legacyCloud);
const makePath=()=>studyPath(profile,content?.catalog||[],mergedLegacy(),typeof uorBscSubjects==='undefined'?[]:uorBscSubjects);
const classroomSearch=()=>new URLSearchParams(location.hash.split('?')[1]||'');
const current=()=>{const route=location.hash.slice(1).split('?')[0];return ['dashboard','profile','library','downloads','study'].includes(route)?route:'classroom';};
const localCatalogueHref=(kind,fields)=>'#library'+catalogueHref(kind,fields).slice(catalogueHref(kind,fields).indexOf('?'));
let catalogueRenderer=null,catalogueUnavailable=false;
const librarySearch=()=>location.hash.split('?')[1]||'';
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
const subjectArt=[
 [/mathematics|maths?|statistics|quantitative/i,'#79c9ff','M12 78h105M35 89V12m9 54 14-11 15 5 24-29m-1 0h9m-5-5v10M56 23h18m-9-9v18m20 42h15'],
 [/physics|mechanics|optics|electronic/i,'#a7a0ff','M22 54c0-25 87-25 87 0s-87 25-87 0zm24-33c22-12 63 58 41 70s-63-58-41-70zm41 0c22 12-19 82-41 70s19-82 41-70zM65 51h3v5h-3z'],
 [/chemistry|biochemistry/i,'#f0a9c5','M57 15h23m-19 0v26l-26 40q-4 9 7 9h54q11 0 7-9L76 41V15M46 66h46M61 77h2m20 4h2m9-51h2m-46 6h2'],
 [/botany|plant|environment/i,'#7ee8ae','M59 91q3-37 40-64M59 64q-31-3-32-38 31 0 38 27m3 1q-3-32 42-38 0 38-42 48M44 44l16 17m17-17 20-14'],
 [/zoology|biology|life science/i,'#f1c389','M17 51q23-20 42 0t42 0l13-12v25l-13-13m-84 0q23 21 42 0t42 0M34 47h1m38 29q8-7 16 0m-63-49q8-7 16 0'],
 [/geology|geography|earth/i,'#edb787','M16 80l38-56 18 27 13-19 31 48zM43 40l11 5 9-7m15 4 7 5 6-5M15 88h102m-84-8 19-17 13 17'],
 [/comput|program|coding|software|web tech|data science/i,'#7fe1d5','M17 26h100v62H17zM17 40h100M26 33h2m7 0h2m20 16-15 12 15 12m26-24 15 12-15 12m-12-27-7 30'],
 [/business|commerce|accounts?|accounting|finance|economics|management/i,'#ffd279','M16 87h105M23 86V57h19v29m12 0V45h19v41m12 0V32h19v54M23 47l31-16 20 2 33-17m-11 0h11v11'],
 [/history|politic|civic|law|sociology|psychology/i,'#c3b3ff','M20 36l46-23 46 23zm3 50h86M15 94h103M31 45v32m23-32v32m24-32v32m23-32v32'],
 [/english|hindi|sanskrit|language|literature/i,'#ebacd1','M18 28q29-12 48 8 20-20 48-8v51q-28-10-48 7-19-17-48-7zm48 8v50M28 42q13-5 27 5m-27 7q13-5 27 5m21-12q14-10 27-5m-27 17q14-10 27-5']
];
function subjectTile(subject,href,customArt){
 const name=subject.name;
 const match=subjectArt.find(([pattern])=>pattern.test(name));
 const [,tone,d]=match||[null,'#8dbded','M22 82h87M27 71l19-11 19 12 21-15 16 9M29 27h70v15H29zM42 42v17m44-17v15'];
 const tile=link('',href,'card classroom-subject-card');
 tile.style.setProperty('--subject-ink',tone);
 const art=elem('span','','subject-card-art');art.setAttribute('aria-hidden','true');
 if(customArt){const cover=image(customArt,'subject-card-photo');cover.alt='';art.append(cover);}
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),shape=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 128 104');shape.setAttribute('d',d);svg.append(shape);art.append(svg);
 const label=elem('div','','subject-card-label');
 label.append(elem('h3',name),elem('p',subject.count?subject.count+' '+(subject.count===1?'material':'materials'):'Open subject'));
 tile.append(art,label);return tile;
}
function reservedAd(){
 const ad=elem('aside','','box classroom-ad-reserved');ad.setAttribute('aria-label','Advertisement');
 ad.append(elem('p','ADVERTISEMENT','kicker'),elem('h2','Reserved for ads'));return ad;
}
function appCredit(){
 const credit=elem('footer','','classroom-credit');
 credit.append(elem('span','Developed by '),elem('strong','Maruty Techs','classroom-credit-brand'),elem('p','Made with care.','classroom-credit-note'));return credit;
}
function classroomEnd(scroll){scroll.append(reservedAd(),appCredit());}
function classroom(path){
 const top=elem('header','','hero brand-card classroom-hero'),corner=elem('span','','maruty-corner'),brand=image('./maruty-account-mark.png'),pencil=link('',edit,'classroom-hero-edit icon-btn');
 brand.alt='MARUTY';brand.width=56;brand.height=56;corner.append(brand);
 pencil.setAttribute('aria-label','Edit study path');pencil.title='Edit study path';pencil.append(icon('edit'));
 const name=String(window.eduFolioSession?.own()?.profile?.displayName||'').trim().split(/\s+/u)[0];
 const title=name?name+'’s Classroom':'Your Classroom';
 const period=path.fields?.period||'';
 const scope=period&&path.label?.endsWith(' · '+period)?path.label.slice(0,-(' · '+period).length):path.label;
 top.append(corner,elem('p','YOUR CLASSROOM','kicker'),elem('h1',title),elem('p',scope||'Set your study path to show relevant subjects.','classroom-path'));
 if(period)top.append(elem('p',period,'classroom-path classroom-period'));
 top.append(pencil);
 const scroll=elem('section','','classroom-scroll');scroll.setAttribute('aria-label','Classroom materials');scroll.tabIndex=0;
 main.append(top,scroll);scroll.append(elem('h2','My subjects','section-head'));
 if(!path.valid){scroll.append(noContent('Complete your student profile to see materials for your exact study path.'),mark('Edit study path',edit));classroomEnd(scroll);return;}
 if(path.subjects.length){
  const shelf=elem('div','','grid');
  for(const s of path.subjects){
   const h=classroomSubjectHref(s);
   shelf.append(subjectTile(s,h,content?artwork(content,keyFor('subject',path.fields.university||path.fields.board||path.fields.exam,path.fields.course,s.name)):''));
  }
  scroll.append(shelf);
 }else if(content){
  scroll.append(noContent(content.available?'No subjects match your study selection yet.':'The catalogue is temporarily unavailable.'));
  if(path.area==='university')scroll.append(mark('Browse course options',catalogueHref(path.area,path.fields)));
 }
 if(!content)scroll.append(loading('Loading your materials…'));
 classroomEnd(scroll);
}
const classroomSubjectHref=(s,type='')=>'#classroom?'+new URLSearchParams({subject:s.name,...(s.variant?{variant:s.variant}:{}),...(type?{type}:{})});
const standardClassroomTypes=['Notes','Syllabus','Practicals','Previous Year Questions','Assignments','Books'];
const classroomTypeIcons={Notes:['notes','M4 4h12v16H4zM7 9h6m-6 4h6'],Syllabus:['syllabus','M6 5h12v15H6zM9 8h6m-6 4h6m-6 4h4'],Practicals:['lab','M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8'],'Previous Year Questions':['papers','M14 3H6v18h12V7zM14 3v5h4M9 11h6m-6 4h6'],Assignments:['assignment','M8 5H5v16h14V5h-3M9 3h6v4H9zM8 14l3 3 5-6'],Books:['books','M12 5C9 3 5 3 3 4v15c3-1 6-1 9 1m0-15c3-2 7-2 9-1v15c-3-1-6-1-9 1m0-15v15']};
function typeHeading(v){
 const t=String(v||'').trim().toLowerCase().replace(/[_-]/g,' ');
 if(/^(?:book|books|textbook|textbooks)$/.test(t))return 'Books';
 if(/^(?:assignment|assignments)$/.test(t))return 'Assignments';
 if(/^(?:paper|papers|pyq|pyqs|previous year question(?:s| papers?)?)$/.test(t))return 'Previous Year Questions';
 if(t.includes('practical'))return 'Practicals';
 return standardClassroomTypes.find(n=>n.toLowerCase()===t)||String(v||'Other');
}
function makeLineIcon(path,view='0 0 24 24'){
 const ns='http://www.w3.org/2000/svg',i=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 i.setAttribute('viewBox',view);i.setAttribute('aria-hidden','true');p.setAttribute('d',path);i.append(p);return i;
}
function subjectIdentity(subject){
 const art=elem('div','','subject-banner-art');art.setAttribute('aria-hidden','true');
 if(/physics/i.test(subject)){
  art.classList.add('physics-banner-art');
  const newton=image('./assets/newton-kneller-1689.jpg','subject-newton'),einstein=image('./assets/einstein-loc-1947.jpg','subject-einstein');
  newton.alt='';einstein.alt='';
  const orbit=makeLineIcon('M9 34c0-15 66-15 66 0S9 49 9 34Zm10-18c15-13 53 16 46 34S3 33 19 16Zm45 0C79 29 32 63 20 50S51 4 64 16Zm-22 18h.1','0 0 84 67');
  const wave=makeLineIcon('M3 29h62M8 29c8-12 12-12 20 0s12 12 20 0 12-12 20 0','0 0 70 58');wave.classList.add('physics-cover-wave');
  art.append(newton,einstein,orbit,wave,elem('span','F = ma','physics-cover-formula physics-cover-force'),elem('span','E = mc²','physics-cover-formula physics-cover-energy'));
 }else if(/math|statistic/i.test(subject)){
  art.classList.add('math-banner-art');
  const aryabhata=image('./assets/aryabhata-illustration.svg','subject-cover-portrait');aryabhata.alt='';
  art.append(aryabhata,makeLineIcon('M9 44h71M20 5v42M8 35C20 35 22 12 35 12s13 21 25 21c7 0 13-6 20-15M22 33h43m-40 8h40','0 0 88 52'),elem('span','π ≈ 3.1416','subject-cover-symbol'));
 }else if(/chemistry/i.test(subject)){
  art.classList.add('chem-banner-art');
  const curie=image('./assets/curie-1920.jpg','subject-cover-portrait');curie.alt='';
  art.append(curie,makeLineIcon('M20 8h17m-14 0v16L10 43c-2 4 1 6 4 6h31c3 0 6-2 4-6L34 24V8M15 36h29m12-17 8-5 9 5v10l-9 5-8-5zm8-5v-7m9 12 8-4','0 0 86 54'),elem('span','Ra · Po','subject-cover-symbol'));
 }else{
  const subjectThemes=[
   [/botany|zoology|biolog|life science|biotech|ecolog/i,'M14 79C5 49 45 42 47 7c32 34 29 57-4 72M26 92c1-17 10-31 27-52M72 23c22 7 30 22 35 37m-27-16 16-2m-9 14 15-2','BIO'],
   [/geograph|geolog|earth|environment/i,'M12 76l28-31 13 15 18-32 34 48M18 85h81M37 83c0-28 46-28 46 0M59 58c-8 8-11 18-9 24m8-25c10 9 13 17 12 25','EARTH'],
   [/computer|programming|informatics|coding|network|data|software/i,'M17 21h74v59H17zM26 32h57M38 42l-10 11 10 10m30-21 10 11-10 10m-8-24-14 28','{ }'],
   [/economic|commerce|business|account|market/i,'M18 18v67h82M32 69V53m18 16V44m18 25V51m18 18V31M30 43l19-12 18 8 20-22','↗'],
   [/law|legal|constitution/i,'M56 17v63m-14 0h28M19 33h74m-61 0-12 24h24zm48 0L68 57h24zM18 57q14 13 28 0m20 0q14 13 28 0','LAW'],
   [/music|vocal|sitar|dance/i,'M23 28h80m-80 13h80m-80 13h80m-80 13h80M62 19v50m0-50 26 8v46m-26-4c-4-9-23-5-21 4 1 7 16 6 21-4zm26 4c-4-9-23-5-21 4 1 7 16 6 21-4z','♪'],
   [/english|hindi|language|literature|history|sanskrit/i,'M21 23c13-2 27 1 39 9v53c-13-9-24-11-39-9zm78 0c-13-2-27 1-39 9v53c13-9 24-11 39-9zM30 38l20 7m-20 4 20 7m20-10 20-7m-20 18 20-7','Aa']
  ];
  const theme=subjectThemes.find(([re])=>re.test(subject)),match=subjectArt.find(([re])=>re.test(subject));
  art.classList.add('general-cover-art');
  art.append(makeLineIcon(theme?.[1]||match?.[2]||'M25 25c14 0 30 5 35 15v48c-9-9-20-14-35-14zm70 0c-14 0-30 5-35 15v48c9-9 20-14 35-14z','0 0 120 106'));
  if(theme)art.append(elem('span',theme[2],'subject-cover-symbol'));

 }
 return art;
}
function materialTileIllustration(theme){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 102 83');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','subject-tile-art');
 const add=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);svg.append(n);};
 const rect=(x,y,w,h,rx,cls='art-paper')=>add('rect',{x,y,width:w,height:h,rx,class:cls});
 const line=(path,cls='art-stroke')=>add('path',{d:path,class:cls});
 const dot=(cx,cy,r,cls='art-fill')=>add('circle',{cx,cy,r,class:cls});
 dot(53,44,34,'art-disc'); dot(84,16,2.6); dot(92,28,1.8);
 if(theme==='notes'){
  rect(27,14,42,53,5);line('M35 23h26m-26 9h21m-21 9h25m-25 9h12');line('M24 24h8m-8 11h8m-8 11h8m-8 11h8');
  line('M64 61l17-24 5 4-17 24-7 3z','art-fill');
 }else if(theme==='syllabus'){
  rect(24,14,51,55,6);line('M34 24h30m-21 13h20m-20 11h20m-20 11h16M31 36l3 3 5-6m-8 15l3 3 5-6m-8 15l3 3 5-6');
 }else if(theme==='lab'){
  line('M31 18h24m-19 0v19L21 60c-4 6-1 11 5 11h34c6 0 9-5 5-11L50 37V18z','art-paper');
  line('M26 57h34v7c0 2-2 3-4 3H31c-4 0-5-2-5-5z','art-fill');
  dot(39,49,2.3);dot(48,55,2);dot(64,27,3);dot(71,19,2);line('M74 43h7m-3-3v6');
 }else if(theme==='papers'){
  rect(22,23,43,49,4,'art-fill');rect(30,14,44,53,4);line('M41 26h22m-22 28h22m-15-16c0-7 14-8 14-1 0 5-6 5-6 9');dot(56,50,1.8);
 }else if(theme==='assignment'){
  rect(27,20,48,51,5);rect(39,13,23,12,3,'art-fill');
  line('M39 37l6 6 13-13m-20 23h25m-25 8h18');
 }else{
  rect(23,30,12,40,3,'art-fill');rect(38,22,13,48,3);rect(54,15,14,55,3,'art-fill');
  line('M71 27l10-3 13 44-10 3z','art-paper');line('M25 62h8m7 0h9m7-2h9');
 }
 return svg;
}
function classroomSubject(path,subject){
 const wrap=elem('section','','classroom-subject-view');
 const {chooseTrack,rows:materials}=classroomMaterials(path,subject,content?.catalog||[],mergedLegacy(),url=>!!materialSources(url));
 const rows=materials.map(r=>({...r,type:typeHeading(r.type)}));
 const types=[...new Set([...standardClassroomTypes,...rows.map(r=>r.type)])];
 const requested=classroomSearch().get('type'),type=types.includes(requested)?requested:'';
 document.title=(type?type+' · ':'')+subject.name+' · M EDUWORLD';
 const hero=elem('header','','subject-compact-banner'),copy=elem('div','','subject-banner-copy');
 copy.append(elem('h1',type||subject.name),elem('p',type?subject.name+' · '+path.label:path.label,'subject-banner-context'));
 if(!type){hero.classList.add('subject-book-cover');if(/^physics$/i.test(subject.name))hero.classList.add('physics-book-cover');else if(/math|statistic/i.test(subject.name))hero.classList.add('math-book-cover');else if(/chemistry/i.test(subject.name))hero.classList.add('chem-book-cover');}
 hero.append(copy,subjectIdentity(subject.name));wrap.append(hero);
 if(chooseTrack){wrap.append(link('Choose programme or specialisation',localCatalogueHref(path.area,{...path.fields,subject:subject.name}),'btn'));main.append(wrap);return;}
 if(!type){
  const grid=elem('div','','subject-material-tiles');
  for(const name of types){
   const [theme,symbol]=classroomTypeIcons[name]||['books',classroomTypeIcons.Books[1]];
   const card=link('',classroomSubjectHref(subject,name),'subject-material-tile'),badge=elem('span','','subject-material-icon');
   card.dataset.theme=theme;badge.append(makeLineIcon(symbol));
   const count=rows.filter(r=>r.type===name).length,words=elem('div','','subject-tile-copy');
   words.append(elem('strong',name),elem('small',count?(count+(count===1?' material':' materials')):(!content||legacyPending?'Checking…':'No materials yet')));
   card.append(badge,words,materialTileIllustration(theme));grid.append(card);
  }
  wrap.append(grid);
 }else{
  const list=rows.filter(r=>r.type===type),search=elem('label','Search materials','subject-material-search'),input=elem('input'),results=elem('div','','edu-hub');
  input.type='search';input.placeholder='Search by title';search.append(input);wrap.append(search,results);
  const paint=()=>{
   const q=input.value.trim().toLowerCase(),filtered=list.filter(r=>r.title.toLowerCase().includes(q));results.replaceChildren();
   if(!filtered.length&&(legacyPending||!content)&&!q)results.append(elem('p','Checking for materials…','edu-subtitle'));
   else if(!filtered.length&&q)results.append(elem('p','No matches. Try another search.','edu-subtitle'));
   else renderMaterials(results,filtered,content||{cards:new Map()});
  };
  input.addEventListener('input',paint);paint();
 }
 main.append(wrap);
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
 }else{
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
 ['exam','Exam prep','Explore practice materials'],
 ['book','Books','Visit the reference shelf']
];
function libraryCards(){
 const shelf=elem('div','','grid');
 for(const [key,title,desc] of libraryAreas){
  shelf.append(card(title,desc,localCatalogueHref(key),'library',content?artwork(content,keyFor('area',key)):''));
 }
 return shelf;
}
const libraryFeatureData=[
 ['university','Universities','Browse courses, semesters and subjects.','#245eaa','#bed8fb','M21 45 76 16l55 29zM29 51h94v49H29zM39 93V58h12v35m13 0V58h12v35m13 0V58h12v35m10-35h6v35M21 100h110m-117 8h123M71 34h10m-5-5v10'],
 ['board','School Boards','Find materials for your board and class.','#2b7468','#b8e6d9','M19 53 49 27l30 26zm8 7h45v43H27zm16 43V74h13v29m32 0V38h34v65M88 39l17-18 17 18m-17 11v9m-6-4h12m-11 48V73h11v30M17 103h117M32 67h8m19 0h8'],
 ['exam','Government Exams','Explore practice resources by exam and stage.','#835213','#f2d49b','M42 23h70v83H42zM63 18h28v13H63zm-9 29 6 6 11-13m-17 29 6 6 11-13m-17 30 6 6 11-13m7-34h24m-24 22h24m-24 23h24M110 92l19-42 8 4-18 42-9 4z'],
 ['book','Books','Browse the published book collection.','#6945a0','#dacaf2','M20 83h102v16H20zm7-20h95v15H27zm-10-20h97v15H17zM24 49h80m-71 20h76m-81 21h80M116 36l12-3 16 56-12 4zM28 54h10m7 17h10m-13 20h10']
];
function libraryFeatureCards(){
 const list=elem('section','','library-feature-list');list.setAttribute('aria-label','Library categories');
 const ns='http://www.w3.org/2000/svg';
 for(const [key,title,description,ink,pale,outline] of libraryFeatureData){
  const tile=elem('article','','box library-feature'),art=elem('span','','library-feature-art'),copy=elem('div','','library-feature-copy');
  tile.style.setProperty('--library-art-ink',ink);tile.style.setProperty('--library-art-pale',pale);
  art.setAttribute('aria-hidden','true');
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 152 122');
  const path=document.createElementNS(ns,'path');path.setAttribute('d',outline);svg.append(path);art.append(svg);
  const action=mark('Explore',localCatalogueHref(key),'btn');action.setAttribute('aria-label','Explore '+title);
  copy.append(elem('h2',title),elem('p',description),action);
  tile.append(art,copy);list.append(tile);
 }
 return list;
}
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
 catalogueRenderer(catalogue,search,content,{catalogueHref:localCatalogueHref,navigate:url=>{location.hash=url},libraryHome:'#library',inApp:true});
}
function dashboard(path){
 const hero=elem('section','','hero brand-card'),corner=elem('span','','maruty-corner'),brand=image('./maruty-account-mark.png');brand.alt='MARUTY';brand.width=56;brand.height=56;
 corner.append(brand);hero.append(corner,elem('p','THE QUIET STUDY DESK','kicker'),elem('h1','Dashboard'),elem('p','Continue what you started, then see what’s next.'));
 const study=elem('div','','split dashboard-shortcuts'),learn=elem('article','','box'),room=elem('article','','box'),games=elem('article','','box');
 learn.append(elem('p','CONTINUE LEARNING','kicker'),elem('h2',path.valid?'Your Classroom':'Set up your Classroom'),elem('p',path.label||'Finish your student profile to see your subjects.'),mark('Open Classroom','#classroom','btn'));
 room.append(elem('p','TODAY AT A GLANCE','kicker'),elem('h2','Make time to focus'),mark('Open Study Tracker','#study','btn'));
 games.append(elem('p','TAKE A BREAK','kicker'),elem('h2','Gaming Room'),mark('Open Gaming Room','./gaming-room.html','btn'));
 learn.append(shortcutArtwork('classroom'));room.append(shortcutArtwork('study'));games.append(shortcutArtwork('gaming'));
 study.append(learn,room,games);main.append(hero,noticeBoard(),study,reservedAd());
 const update=updatesBox();if(update)main.append(update);
 main.append(elem('h2','Explore study materials','section-head'),libraryCards(),appCredit());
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
 if(typeof document.title==='string')document.title=(view==='library'?'Library · ':view==='downloads'?'Downloads · ':view==='study'?'Study Tracker · ':'')+'M EDUWORLD';
 const keepDownloads=view==='downloads'&&main.querySelector('.folio-downloads');
 const keepStudy=view==='study'&&main.querySelector('.folio-study-room');
 if(!keepDownloads&&!keepStudy)main.replaceChildren();$('rail').replaceChildren(...nav.map(navLink));$('mobile-nav').replaceChildren(...nav.map(navLink));
 const isProfile=view==='profile';
 const isSubject=view==='classroom'&&classroomSearch().has('subject');
 $('page-back').hidden=!(view==='library'&&librarySearch());
 $('classroom-subject-back').hidden=!isSubject;
 $('primary-top-actions').hidden=isProfile||view==='downloads';
 $('profile-settings').hidden=!isProfile;
 $('study-back').hidden=view!=='study';
 $('open-notifications').hidden=view==='study'||isSubject;$('open-menu').hidden=view==='study'||isSubject;
 $('notification-dot').hidden=seen||!content?.notices.length;
 if(view==='study'){if(!keepStudy)mountStudyRoom(main);return;}
 if(view==='downloads'){if(!keepDownloads)mountDownloads(main);return;}
 const path=makePath();
 if(view==='dashboard')dashboard(path);else if(view==='profile')profilePage();else if(view==='library')libraryPage();else{
  const query=classroomSearch(),target=query.get('subject'),variant=query.get('variant')||'';
  const subject=target?path.subjects.find(x=>x.name===target&&x.variant===variant):null;
  if(subject)classroomSubject(path,subject);else classroom(path);
 }
}
function menu(){
 $('panel-title').textContent='Menu';panel.className='navigation-panel';
 const footer=elem('footer','','menu-footer'),status=elem('p','','status');status.setAttribute('role','status');
 const end=button('Sign out',async()=>{end.disabled=true;status.textContent='Signing out…';try{if(!window.eduFolioSession)throw Error();await window.eduFolioSession.signOut();location.replace('./account.html?from=home');}catch{end.disabled=false;status.textContent='Could not sign out. Try again.';}},'sign-out');
 footer.append(end,status,elem('small','Developed by MARUTY TECHS'));
 $('panel-content').replaceChildren(...[...nav,['Study Tracker','#study','study'],['Gaming Room','./gaming-room.html','games']].map(navLink),footer);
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
$('profile-settings').addEventListener('click',()=>{
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  $('profile-settings').querySelector('svg').animate?.([{transform:'rotate(0deg)'},{transform:'rotate(42deg)'},{transform:'rotate(0deg)'}],{duration:260,easing:'ease-out'});
 $('panel-title').textContent='Settings';
 panel.className='profile-settings-panel';
 $('panel-content').replaceChildren(navLink(['Edit Profile',edit,'edit']));
 panel.showModal();
});
$('open-menu').onclick=menu;$('open-notifications').onclick=alerts;$('close-panel').onclick=()=>panel.close();
$('classroom-subject-back').onclick=$('page-back').onclick=()=>{
 if(current()!=='classroom'){location.hash='library';return;}
 const q=classroomSearch();if(q.has('type')){q.delete('type');location.hash='classroom?'+q;}else location.hash='classroom';
};
panel.addEventListener('click', e=>{
 if(e.target.closest?.('a')){panel.close();return;}
 if(e.target!==panel||!panel.open)return;
 const {left,right,top,bottom}=panel.getBoundingClientRect();
 if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)panel.close();
});
window.addEventListener('hashchange',()=>{render();main.focus({preventScroll:true});window.scrollTo(0,0);});
let started=false;
function start(data){
 if(started||!data)return;started=true;profile=data;
 const term=legacyTermFor(makePath());
 if(term){
  legacyPending=true;
  import('./edu-materials.js?v=classroom-subjects-1').then(m=>m.getLegacySemesterMaterials(term+' Sem')).then(rows=>{legacyCloud=rows;}).catch(()=>{}).finally(()=>{legacyPending=false;if(current()==='classroom')render();});
 }
 render();
 getContent().then(c=>{content=c;render();});
 import('./edu-browse.mjs?v=folio-1').then(m=>{catalogueRenderer=m.renderCatalogue;if(current()==='library'&&location.hash.includes('?'))render();}).catch(()=>{catalogueUnavailable=true;if(current()==='library'&&location.hash.includes('?'))render();});
}
window.addEventListener('edu:profile',e=>start(e.detail));
start(window.eduProfile);
