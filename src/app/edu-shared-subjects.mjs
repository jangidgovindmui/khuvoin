import {elem,link,image,renderMaterials,renderSubjectBooks} from '../library/edu-directory.mjs?v=production-179';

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
export function subjectTile(subject,href,customArt){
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
const standardClassroomTypes=['Notes','Syllabus','Practicals','Previous Year Questions','Assignments','Books'];
const classroomTypeIcons={Notes:['notes','M4 4h12v16H4zM7 9h6m-6 4h6'],Syllabus:['syllabus','M6 5h12v15H6zM9 8h6m-6 4h6m-6 4h4'],Practicals:['lab','M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8'],'Previous Year Questions':['papers','M14 3H6v18h12V7zM14 3v5h4M9 11h6m-6 4h6'],Assignments:['assignment','M8 5H5v16h14V5h-3M9 3h6v4H9zM8 14l3 3 5-6'],Books:['books','M12 5C9 3 5 3 3 4v15c3-1 6-1 9 1m0-15c3-2 7-2 9-1v15c-3-1-6-1-9 1m0-15v15']};
function typeHeading(v){
 const t=String(v||'').trim().toLowerCase().replace(/[_-]/g,' ');
 if(/^(?:book|books|textbook|textbooks)$/.test(t))return 'Books';
 if(/^(?:assignment|assignments)$/.test(t))return 'Assignments';
 if(/^(?:paper|papers|pyq|pyqs|previous year (?:questions?|(?:question )?papers?))$/.test(t))return 'Previous Year Questions';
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
function subjectBrandCorner(){
 const corner=elem('span','','subject-brand-corner');corner.setAttribute('aria-hidden','true');
 const icon=elem('img');icon.src='./icon-192.png';icon.alt='';icon.width=26;icon.height=26;
 corner.append(icon);return corner;
}
export function materialCoverage(row){
 const scope=String(row.coverage||row.materialScope||row.scope||'').trim().toLowerCase().replace(/[ _]+/g,'-');
 if(['complete','full','full-subject','full-course','all-units'].includes(scope))return 'complete';
 if(['unit','unit-wise','unitwise'].includes(scope))return 'unit';
 if(['topic','topic-wise','topicwise'].includes(scope))return '';
 const title=String(row.title||'');
 // Never infer whole-subject coverage from an unlabelled file.
 if(String(row.unit||'').trim()||/\bunit\s*[-:]?\s*(?:[0-9]+|[ivxlcdm]+)\b/iu.test(title))return 'unit';
 if(typeHeading(row.type)==='Syllabus'&&/^(?:complete|full|entire)\s+(?:[\p{L}\p{M}\d.()'-]+\s+){0,8}syllabus\b/iu.test(title.trim()))return 'complete';
 if(/\b(?:all units|(?:complete|full|entire)\s+(?:subject|course|semester|notes|syllabus|book|practicals?|assignments?|question papers?)|(?:notes|syllabus|book)\s*[(–—-]\s*complete)\b/iu.test(title))return 'complete';
 return '';
}

const paperType='Previous Year Questions';
const materialLabel=type=>type===paperType?'Previous Year Papers':type;
// The course year and academic session are not the year an exam paper was issued.
const paperYear=row=>[row.examYear,row.paperYear].map(v=>String(v??'').trim()).find(v=>/^(?:19|20)\d{2}$/.test(v))||'';

const publisherName=row=>String(row.publisher||'').normalize('NFKC').trim().replace(/\s+/g,' ');
const publisherKey=row=>publisherName(row).toLowerCase();

function mountMaterialShelf(root,list,content,waiting,{practicals=false,papers=false,books=false}={}){
 const toolbar=elem('div','','uniraj-course-toolbar material-scope-toolbar');
 const tabs=elem('div','','library-region-filters material-scope-tabs');
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label',books?'Filter books by publisher':papers?'Filter previous year papers':practicals?'Filter practicals by format':'Filter by material coverage');
 const search=elem('div','','uniraj-course-search material-title-search');
 const field=elem('label','Search materials by title','subject-material-search library-org-search');
 field.id='subject-material-title-search';field.hidden=true;
 const input=elem('input');input.type='search';input.placeholder='Search by title';input.setAttribute('aria-label','Search by title');
 const inputWrap=elem('span','','subject-material-search-field');
 const lens='M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13zm5-1.5 4.5 4.5';
 const searchIcon=makeLineIcon(lens);searchIcon.setAttribute('class','subject-material-search-icon');
 inputWrap.append(input,searchIcon);field.append(inputWrap);
 const toggle=elem('button','','uniraj-course-search-toggle material-title-toggle');toggle.type='button';
 toggle.setAttribute('aria-controls',field.id);
 const toggleIcon=makeLineIcon(lens);toggle.append(toggleIcon);
 const togglePath=toggleIcon.querySelector('path');
 const results=elem('div','','edu-hub subject-material-results');
 const options=(papers||books)?[['all','All']]:practicals?[['all','All'],['record','Practical Records'],['simulator','Simulators']]:[['all','All'],['complete','Complete'],['unit','Unit-wise']];let active='all';
 const controls=options.map(([value,label])=>{
  const btn=elem('button',label);btn.type='button';btn.onclick=()=>{active=value;if(yearList)showYears(false);paint();};tabs.append(btn);return [value,btn];
 });
 const pickerLabel=books?'Choose Publisher':'Choose Year';
 const pickerID=books?'subject-book-publishers':'previous-paper-years';
 const publishers=new Map();
 if(books)for(const row of list){const key=publisherKey(row);if(key&&!publishers.has(key))publishers.set(key,publisherName(row));}
 const yearPicker=papers||books?elem('div','','paper-year-picker'):null;
 const yearToggle=papers||books?elem('button',pickerLabel,'paper-year-toggle'):null;
 const publisherLabel=books?elem('span',pickerLabel,'book-publisher-label'):null;
 if(books){yearToggle.textContent='';yearToggle.append(publisherLabel,makeLineIcon('m6 9 6 6 6-6'));}
 const yearList=papers||books?elem('div','','paper-year-list'):null;
 const yearButtons=[];
 function showYears(open,returnFocus=false){
  yearList.hidden=!open;yearToggle.setAttribute('aria-expanded',String(open));
  if(open)yearToggle.focus({preventScroll:true});
  else if(returnFocus)yearToggle.focus({preventScroll:true});
 }
 if(yearPicker){
  tabs.classList.add('has-year-picker');
  if(books)yearPicker.classList.add('book-publisher-picker');
  yearToggle.type='button';yearToggle.setAttribute('aria-controls',pickerID);
  yearList.id=pickerID;yearList.setAttribute('role','group');yearList.setAttribute('aria-label',books?'Publishers':'Exam years');
  const choices=books?[...publishers].sort((a,b)=>a[1].localeCompare(b[1])):Array.from({length:25},(_,i)=>[String(2025-i),String(2025-i)]);
  for(const [value,label] of choices){
   const key=books?'publisher:'+value:value,choice=elem('button',label);choice.type='button';
   choice.onclick=()=>{active=key;paint();showYears(false,true);};
   yearButtons.push([key,choice]);yearList.append(choice);
  }
  if(!choices.length)yearList.append(elem('p','No publishers listed','book-publisher-empty'));
  yearToggle.onclick=()=>showYears(yearList.hidden);
  yearPicker.addEventListener('focusout',event=>{if(!yearPicker.contains(event.relatedTarget))showYears(false);});
  yearPicker.addEventListener('keydown',event=>{if(event.key==='Escape'&&!yearList.hidden){event.preventDefault();showYears(false,true);}});
  yearPicker.append(yearToggle,yearList);tabs.append(yearPicker);showYears(false);
 }
 const indexed=list.map(row=>({row,coverage:books?'publisher:'+publisherKey(row):papers?paperYear(row):practicals?(row.practicalFormat==='simulator'?'simulator':'record'):materialCoverage(row),title:row.title.normalize('NFKC').toLowerCase()}));
 function paint(){
  for(const [value,btn] of controls)btn.setAttribute('aria-pressed',String(value===active));
  if(yearToggle){
   const selected=active==='all'?'':books?publishers.get(active.slice('publisher:'.length)):active;
   (publisherLabel||yearToggle).textContent=selected||pickerLabel;
   yearToggle.setAttribute('aria-label',selected?pickerLabel+', '+selected+' selected':pickerLabel);
   yearToggle.dataset.selected=String(active!=='all');
   for(const [year,btn] of yearButtons)btn.setAttribute('aria-pressed',String(year===active));
  }
  const query=input.value.trim().normalize('NFKC').toLowerCase();
  const filtered=indexed.filter(item=>(active==='all'||active===item.coverage)&&item.title.includes(query)).map(item=>item.row);
  results.replaceChildren();
  if(!filtered.length){
    const empty=elem('p',waiting&&!query&&!list.length?'Checking for materials…':'No public material here','subject-material-empty');
    empty.setAttribute('role','status');results.append(empty);
  }else if(books)renderSubjectBooks(results,filtered);
  else renderMaterials(results,filtered,content||{cards:new Map()},{miniNotes:true});
 }
 function setSearch(open,focus=true){
  field.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close title search':'Search by title');
  togglePath.setAttribute('d',open?'m6 6 12 12M18 6 6 18':lens);
  if(open){if(focus)input.focus({preventScroll:true});}
  else{input.value='';paint();if(focus)toggle.focus({preventScroll:true});}
 }
 toggle.onclick=()=>setSearch(field.hidden);
 input.addEventListener('input',paint);
 input.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();setSearch(false);}});
 search.append(field,toggle);toolbar.append(tabs,search);root.append(toolbar,results);setSearch(false,false);
}

export function renderSubjectScreen({subjectName,pathLabel,materials,requested,hrefForType,content,waiting=false,chooseTrackHref=''}) {
 const wrap=elem('section','','classroom-subject-view');
 const rows=materials.map(r=>({...r,type:typeHeading(r.type)}));
 const types=[...new Set([...standardClassroomTypes,...rows.map(r=>r.type)])];
 const requestedType=typeHeading(requested);
 const type=requested&&types.includes(requestedType)?requestedType:'';
 document.title=(type?materialLabel(type)+' · ':'')+subjectName+' · M EDUWORLD';
 const hero=elem('header','','subject-compact-banner'),copy=elem('div','','subject-banner-copy');
 copy.append(elem('h1',type?materialLabel(type):subjectName),elem('p',type?subjectName+' · '+pathLabel:pathLabel,'subject-banner-context'));
 if(!type){hero.classList.add('subject-book-cover');if(/^physics$/i.test(subjectName))hero.classList.add('physics-book-cover');else if(/math|statistic/i.test(subjectName))hero.classList.add('math-book-cover');else if(/chemistry/i.test(subjectName))hero.classList.add('chem-book-cover');}
 hero.append(copy);
 if(!type){
  hero.append(subjectIdentity(subjectName),subjectBrandCorner());
  hero.classList.add('has-subject-brand');
 }else hero.classList.add('subject-material-simple-banner');
 wrap.append(hero);
 if(chooseTrackHref){wrap.append(link('Choose programme or specialisation',chooseTrackHref,'btn'));return wrap;}
 if(!type){
  const grid=elem('div','','subject-material-tiles');
  for(const name of types){
   const [theme,symbol]=classroomTypeIcons[name]||['books',classroomTypeIcons.Books[1]];
   const card=link('',hrefForType(name),'subject-material-tile'),badge=elem('span','','subject-material-icon');
   card.dataset.theme=theme;badge.append(makeLineIcon(symbol));
   const count=rows.filter(r=>r.type===name).length,words=elem('div','','subject-tile-copy');
   words.append(elem('strong',materialLabel(name)),elem('small',count?(count+(count===1?' material':' materials')):(waiting?'Checking…':'No materials yet')));
   card.append(badge,words,materialTileIllustration(theme));grid.append(card);
  }
  wrap.append(grid);
 }else{
  if(type==='Notes'||type==='Syllabus'){
   const list=rows.filter(r=>r.type===type);
   mountMaterialShelf(wrap,list,content,waiting);
  }
  else if(type==='Books')mountMaterialShelf(wrap,rows.filter(r=>r.type===type),content,waiting,{books:true});
  else if(type===paperType)mountMaterialShelf(wrap,rows.filter(r=>r.type===type),content,waiting,{papers:true});
  else if(type==='Practicals')mountMaterialShelf(wrap,rows.filter(r=>r.type===type),content,waiting,{practicals:true});
  else{
  const list=rows.filter(r=>r.type===type),search=elem('label','Search materials','subject-material-search'),input=elem('input'),results=elem('div','','edu-hub');
  input.type='search';input.placeholder='Search by title';
  const field=elem('span','','subject-material-search-field'),icon=makeLineIcon('M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13zm5-1.5 4.5 4.5');
  icon.setAttribute('class','subject-material-search-icon');
  field.append(input,icon);search.append(field);wrap.append(search,results);
  const paint=()=>{
   const q=input.value.trim().toLowerCase(),filtered=list.filter(r=>r.title.toLowerCase().includes(q));results.replaceChildren();
   if(!filtered.length&&waiting&&!q)results.append(elem('p','Checking for materials…','edu-subtitle'));
   else if(!filtered.length&&q)results.append(elem('p','No matches. Try another search.','edu-subtitle'));
   else renderMaterials(results,filtered,content||{cards:new Map()},{miniNotes:true});
  };
  input.addEventListener('input',paint);paint();
  }
 }
 return wrap;
}
