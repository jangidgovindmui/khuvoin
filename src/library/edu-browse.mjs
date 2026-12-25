import {subjectTile,renderSubjectScreen} from '../app/edu-shared-subjects.mjs?v=production-179';
import {classroomMaterials} from '../app/edu-folio-data.mjs?v=national-catalogue-23';
import {sources as materialSources} from '../reader/material-sources.js?v=production-179';
import {indiaRegions,universityRegion,regionMatches} from './edu-library-regions.mjs?v=1';
import {publishedBooks,findPublishedBooks,publishedCover} from './edu-published-books.mjs?v=2';
import {examList,examMatches,governmentExam,examIdentity,examDivisions} from './edu-government-exams.mjs?v=2';
import {boardList,boardMatches,schoolBoard,schoolBoardIdentity} from './edu-school-boards.mjs?v=1';
import {exploreDirectory,exploreHeading,matchesOrg,searchLabel,universityData,universityIdentity,universityInitials,universityIsFeatured} from './edu-library-explore.mjs?v=campus-public-1';
import {getContent,webUrl,isUniRajBA,uniRajBASubjects,isUniRajBCA,uniRajBCASubjects,bcaSchemeNote,scoped} from './edu-content.mjs?v=material-filters-8';
import {courseKey,programmeTracks,selectedTrack,programmeId,programmeCatalogueCourse,matchesProgrammeMaterial} from './edu-uor-programmes.mjs?v=national-catalogue-23';
import {
  artwork,catalogueHref as externalCatalogueHref,chapters,classFor,elem,keyFor,labels,legacyCompatible,legacyLink,link,
  missing,normal,periodFor,renderMaterials,selection,strings,tile
} from './edu-directory.mjs';

export function renderCatalogue(main,search,content,{catalogueHref=externalCatalogueHref,navigate=url=>location.assign(url),libraryHome='./index.html#other-materials',inApp=false,legacyMaterials=null,legacyLoading=false}={}){
const request=new URLSearchParams(search);
const allowed=Object.keys(labels);
const area=allowed.includes(request.get('area'))?request.get('area'):'';
const division=area==='exam'&&inApp&&Object.hasOwn(examDivisions,request.get('division'))?request.get('division'):'';
const divisionParams=division?{division}:{};
const values={...divisionParams};
for(const k of ['university','course','board','grade','exam','stage','period','subject','access','variant','type']){
  const v=request.get(k);
  if(v && v.length<=180)values[k]=v;
}
const href=(overrides={})=>catalogueHref(area,{...values,...overrides});
const to=navigate;
const courseImages=new Set(['ba','bsc','bca','bcom','bba','bva','bdes','bpa','llb','ballb-hons','bed','ma','msc','mcom','mca','mba','llm','med','mped','mtech']);
const programmeLevels={
  UG:new Set(['ba','bsc','bca','bcom','bba','bva','bdes','bpa','llb','ballb(hons)','bed']),
  PG:new Set(['ma','msc','mcom','mca','mba','llm','med','mped','mtech']),
};
const degreeIdentity={
 'bscwithbiotechnology':['Bachelor of Science with Biotechnology','B.Sc. Biotechnology'],integratedmca:['Integrated Master of Computer Applications','Integrated MCA'],
 bsc:['Bachelor of Science','B.Sc.'],ba:['Bachelor of Arts','B.A.'],bcom:['Bachelor of Commerce','B.Com.'],
 bba:['Bachelor of Business Administration','BBA'],bca:['Bachelor of Computer Applications','BCA'],
 bdes:['Bachelor of Design','B.Des.'],bpa:['Bachelor of Performing Arts','BPA'],bva:['Bachelor of Visual Arts','BVA'],
 llb:['Bachelor of Laws','LL.B.'],'ballb(hons)':['Bachelor of Arts and Bachelor of Laws (Honours)','B.A. LL.B. (Hons.)'],
 bed:['Bachelor of Education','B.Ed.'],ma:['Master of Arts','M.A.'],msc:['Master of Science','M.Sc.'],
 mcom:['Master of Commerce','M.Com.'],mba:['Master of Business Administration','MBA'],mca:['Master of Computer Applications','MCA'],
 llm:['Master of Laws','LL.M.'],med:['Master of Education','M.Ed.'],mped:['Master of Physical Education','M.P.Ed.'],
 mtech:['Master of Technology','M.Tech.']
};
const degreeGlyphs={
 science:'M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3m-7 13h10m-5 2h.1',
 commerce:'M4 4v16h17M8 16v-4h3v4m2 0V9h3v7m2 0V6h3v10',
 book:'M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v13',
 technology:'M3 5h18v13H3zM8 10l-2 2 2 2m8-4 2 2-2 2m-3-5-2 6m-4 6h10',
 law:'M12 3v17m-5 0h10M4 8h16M6 8l-3 6h6L6 8Zm12 0-3 6h6l-3-6Z',
 arts:'M4 19l1-4L16 4l4 4-11 11-5 1Zm10-13 4 4M3 22h18',
 music:'M9 17V6l11-2v11M9 17c0 2-3 4-5 3-2-1 0-4 2-4s3 0 3 1Zm11-2c0 2-3 4-5 3-2-1 0-4 2-4s3 0 3 1Z',
 education:'m2 9 10-5 10 5-10 5-10-5Zm5 3v5c2 2 8 2 10 0v-5m4-3v6',
 sport:'M8 21h8m-4 0v-5M7 4h10v7a5 5 0 0 1-10 0V4ZM7 6H3v3c0 2 2 4 5 4m9-7h4v3c0 2-2 4-5 4'
};
const degreeIconKey={
 bsc:'science',msc:'science',bcom:'commerce',mcom:'commerce',bba:'commerce',mba:'commerce',
 bca:'technology',mca:'technology',mtech:'technology',llb:'law',llm:'law','ballb(hons)':'law',
 bdes:'arts',bva:'arts',bpa:'music',bed:'education',med:'education',mped:'sport'
};
const universityCodes=new Map([
 ['university of rajasthan','UOR'],['university of kota','UOK'],['university of delhi','DU'],
 ['delhi university','DU'],['maharshi dayanand saraswati university','MDSU'],
 ['banaras hindu university','BHU'],['jawaharlal nehru university','JNU'],
 ['indira gandhi national open university','IGNOU'],['aligarh muslim university','AMU'],
 ['jamia millia islamia','JMI'],['north-eastern hill university','NEHU'],
 // University of Madras Directory of Information uses UNOM; Mumbai itself uses MU.
 ['university of madras','UNOM'],['university of mumbai','MU'],
 ['university of hyderabad','UoH'],['panjab university','PU'],['osmania university','OU']
]);
function universityCode(name){return universityCodes.get(normal(name))||name;}
function courseJoinKey(university,course){return normal(university)+'::'+courseKey(course);}
function brandedCourseTile(name,url,university){
 const key=courseKey(name),identity=Object.hasOwn(degreeIdentity,key)?degreeIdentity[key]:null;
 const card=elem('article','','uniraj-course-identity');
 const head=elem('div','','uniraj-course-top'),names=elem('div','','uniraj-course-names'),shortLine=elem('div','','uniraj-course-short-line'),foot=elem('div','','uniraj-course-foot');
 const short=identity?.[1]||name,full=identity?.[0]||name;
 const art=elem('span','','uniraj-course-art'),ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg'),stroke=document.createElementNS(ns,'path');
 art.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 24 24');
 stroke.setAttribute('d',degreeGlyphs[degreeIconKey[key]]||degreeGlyphs.book);svg.append(stroke);art.append(svg);
 const code=elem('span',universityCode(university),'uniraj-course-university-code');code.title=university;
 shortLine.append(elem('strong',short,'uniraj-course-short'),code);
 if(full!==short)names.append(elem('span',full,'uniraj-course-full'));
 names.append(shortLine);head.append(names,art);
 const open=link('Open',url,'uniraj-course-open');open.setAttribute('aria-label','Open '+full);
 foot.append(open);card.append(head,foot);return card;
}
function officialCrest(name,site,crest){
 const url=webUrl(site);
 if(!url)return crest;
 const target=link('',url,'official-crest-link');target.target='_blank';target.rel='noopener noreferrer';
 target.setAttribute('aria-label',name+' official website (opens in new tab)');
 target.title='Open official website';target.append(crest);return target;
}
function courseIdentityHeader(university,course,specialisation=""){
 const key=courseKey(course),identity=Object.hasOwn(degreeIdentity,key)?degreeIdentity[key]:null;
 const title=identity?.[0]||course,short=identity?.[1]||'';
 const header=elem('header','','uniraj-identity-header course-detail-identity');
 const art=universityIdentity(university);
 const medallion=elem('span','','uniraj-identity-medallion');
 const fallback=()=>medallion.replaceChildren(elem('span',universityCodes.get(normal(university))||universityInitials(university),'uniraj-identity-fallback'));
 if(art?.seal){
  const crest=elem('img');crest.src=art.seal;crest.alt='';
  crest.addEventListener('error',fallback,{once:true});medallion.append(officialCrest(university,universityData(university)?.site,crest));
 }else fallback();
 const copy=elem('div','','uniraj-identity-copy');
 copy.append(elem('h1',title,'edu-section-title'),elem('p',short&&short!==title?short+' · '+universityCode(university):universityCode(university)));
 if(specialisation)copy.append(elem('strong',specialisation,'course-detail-specialisation'));
 const joinStack=engagementStrip(title+' at '+university,'course',courseJoinKey(university,course));
 const count=joinStack.querySelector('.library-student-count'),join=joinStack.querySelector('button');
 count.classList.add('course-detail-students');joinStack.replaceChildren(join,count);
 joinStack.classList.add('uniraj-detail-join');joinStack.title='Test browser count, not official enrollment.';
 header.append(medallion,copy,joinStack);return header;
}
function addDegreeFilters(grid,cards){
  const group=elem('div','',inApp?'library-region-filters':'edu-degree-filters');
  group.setAttribute('role','group');group.setAttribute('aria-label','Filter courses by degree level');
  const status=elem('p','','edu-degree-status');status.setAttribute('role','status');
  const empty=elem('p','No courses in this category.','edu-empty');empty.hidden=true;
  const filters=['All','UG','PG'];let level='All',query='';
  const foldCourse=value=>String(value).normalize('NFKC').toLowerCase().replace(/\./g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const index=cards.map(row=>({...row,haystack:foldCourse([row.name,courseKey(row.name),...(degreeIdentity[courseKey(row.name)]||[])].join(' '))}));
  const buttons=filters.map(label=>{
    const btn=elem('button',label);btn.type='button';
    if(label!=='All')btn.setAttribute('aria-label',label==='UG'?'UG, Undergraduate':'PG, Postgraduate');
    btn.addEventListener('click',()=>{level=label;draw();});group.append(btn);return btn;
  });
  function draw(){
    const terms=foldCourse(query).split(' ').filter(Boolean);
    let count=0;
    index.forEach(({name,card,haystack,degreeLevel})=>{
      const visible=(level==='All'||(Array.isArray(degreeLevel)?degreeLevel.includes(level):degreeLevel?degreeLevel===level:programmeLevels[level].has(courseKey(name))))&&terms.every(word=>haystack.includes(word));
      card.hidden=!visible;if(visible)count++;
    });
    buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(filters[i]===level)));
    status.textContent=count+' '+(count===1?'course':'courses')+' shown';
    empty.hidden=count>0;empty.textContent=query.trim()?'No matching courses.':'No courses in this category.';
  }
  if(inApp){
    const toolbar=elem('div','','uniraj-course-toolbar');
    const search=elem('div','','uniraj-course-search');
    const field=mountSearchField('courses',search,value=>{query=value;draw();},'Search Courses');
    field.label.id='uniraj-course-search-field';field.label.hidden=true;
    const toggle=elem('button','','uniraj-course-search-toggle');toggle.type='button';
    toggle.setAttribute('aria-controls',field.label.id);
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.append(path);toggle.append(svg);
    const magnifier='M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm5-2 5 5';
    function setSearch(open,moveFocus=true){
      field.label.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
      toggle.setAttribute('aria-label',open?'Close course search':'Search Courses');
      path.setAttribute('d',open?'m6 6 12 12M18 6 6 18':magnifier);
      if(open){if(moveFocus)field.input.focus({preventScroll:true});}
      else{field.input.value='';query='';draw();if(moveFocus)toggle.focus({preventScroll:true});}
    }
    toggle.onclick=()=>setSearch(field.label.hidden);
    field.input.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();setSearch(false);}});
    setSearch(false,false);
    search.append(toggle);toolbar.append(group,search);main.append(toolbar);
  }else main.append(group);
  main.append(status,grid,empty);draw();
}
function courseTile(title,subtitle,url,university,course,artKey){
  const suppliedArt=artwork(content,artKey);
  const slug=courseKey(course).replace('(hons)','-hons');
  const useIllustration=!suppliedArt&&normal(university)==='university of rajasthan'&&courseImages.has(slug);
  const card=tile(title,subtitle,url,'course',suppliedArt||(useIllustration?'./assets/courses/'+slug+'.svg':''));
  if(useIllustration)card.classList.add('edu-course-illustration');
  return card;
}
const legacyRows=typeof resourcesData==='undefined'?[]:resourcesData;
const legacySubjectsFor=(sem,access)=>{
 const base=typeof uorBscSubjects!=='undefined'?uorBscSubjects:['Physics','Mathematics','Chemistry','Botany','Zoology'];
 const names=access==='paid'?[]:[...base];
 if(sem===3&&access!=='paid')names.push('MDC');
 const ordinal=['1st','2nd','3rd','4th','5th','6th'][sem-1];
 for(const r of legacyRows) {
  if(normal(r.course)!=='b.sc'||normal(r.semester)!==ordinal+' sem')continue;
  const paid=r.access==='paid';
  if((paid&&r.status!=='published')||(paid&&access==='free')||(!paid&&access==='paid'))continue;
  if(!names.some(name=>normal(name)===normal(r.subject)))names.push(r.subject);
 }
 return names;
};
const linkedLegacyCount=(sem,subject,access)=>{
 if(!sem||access==='paid')return 0;
 const ordinal=['1st','2nd','3rd','4th','5th','6th'][sem-1];
 return legacyRows.filter(r=>normal(r.course)==='b.sc'&&normal(r.semester)===ordinal+' sem'&&normal(r.subject)===normal(subject)&&r.access!=='paid'&&typeof r.link==='string'&&/^(?:https:\/\/|\.\/|\/[^/])/i.test(r.link.trim())).length;
};
main.replaceChildren();

if(!area) {
  main.append(elem('h1','Other Materials','edu-section-title'),elem('p','Explore published materials by study path.','edu-subtitle'));
  const grid=elem('div','','edu-grid');
  for(const kind of allowed)grid.append(tile(labels[kind],'Browse study materials',catalogueHref(kind),kind,artwork(content,keyFor('area',kind))));
  main.append(grid);
} else if(area==='book') {
  document.title='Books · M EDUWORLD';
  const books=scoped(content.catalog,{kind:area});
  if(inApp){
    mountPublishedBooks(main);
  }else{
    main.append(elem('span','Learning library','edu-kicker'),elem('h1','Books','edu-section-title'),elem('p','Browse the published book collection.','edu-subtitle'));
    if(books.length) renderMaterials(main,books,content);
    else main.append(missing(content.available?'No published books yet.':'The book catalogue could not be loaded.'));
  }
} else drawDirectory();

function mountPublishedBooks(root){
  const id=request.get('book'),selected=publishedBooks.find(book=>book.id===id);
  function cover(book,lazy=true){
    const frame=elem('div','','published-book-cover');
    frame.setAttribute('aria-hidden','true');
    const fallback=()=>frame.replaceChildren(elem('span',book.title,'published-book-fallback'));
    const art=publishedCover(book);
    if(!art){fallback();return frame;}
    const img=elem('img');
    img.alt='';img.loading=lazy?'lazy':'eager';img.decoding='async';img.referrerPolicy='no-referrer';
    img.addEventListener('error',fallback,{once:true});
    frame.append(img);img.src=art.image;return frame;
  }
  if(id){
    if(!selected){root.append(elem('h1','Book not found','edu-section-title'),link('Back to Books',catalogueHref('book'),'btn'));return;}
    document.title=selected.title+' · M EDUWORLD';
    const detail=elem('article','','published-book-detail');
    const copy=elem('div');
    const source=link('View publisher listing',selected.source,'btn');source.target='_blank';source.rel='noopener noreferrer';
    copy.append(elem('p',selected.category,'edu-kicker'),elem('h1',selected.title,'edu-section-title'),
      elem('p',selected.authors.join(' · '),'published-book-author'),elem('p',selected.summary),
      elem('p',selected.imprint+' · ISBN '+selected.isbn,'published-book-meta'),source,
      elem('p','Catalogue listing only. Reading and downloads are not available here.','published-book-meta'));
    const art=publishedCover(selected);
    if(art){
      const credit=link(art.alternateEdition?'Cover from another edition · Open Library':'Cover: Open Library',art.credit,'published-book-meta');
      credit.target='_blank';credit.rel='noopener noreferrer';copy.append(credit);
    }
    detail.append(cover(selected,false),copy);root.append(detail);return;
  }
  let category='All',author='',query='';
  root.append(elem('h1','Books','edu-section-title'),elem('p','Explore published books by title, author or category.','edu-subtitle'));
  const tabs=elem('div','','library-region-filters published-book-tabs');tabs.setAttribute('role','group');
  tabs.setAttribute('aria-label','Book filters');
  const authors=[...new Set(publishedBooks.flatMap(book=>book.authors))].sort((a,b)=>a.localeCompare(b,'en'));
  const authorControl=elem('dialog','','published-book-author-dialog');authorControl.id='published-book-authors';
  const title=elem('h2','Choose an author');title.id='published-book-authors-title';
  authorControl.setAttribute('aria-labelledby',title.id);
  const trigger=elem('button','','published-book-author-trigger');trigger.type='button';
  trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',authorControl.id);
  trigger.setAttribute('aria-expanded','false');trigger.setAttribute('data-filter-active','false');
  const authorLabel=elem('span','Author');
  const ns='http://www.w3.org/2000/svg',chevron=document.createElementNS(ns,'svg'),stroke=document.createElementNS(ns,'path');
  chevron.setAttribute('viewBox','0 0 24 24');chevron.setAttribute('aria-hidden','true');
  stroke.setAttribute('d','m6 9 6 6 6-6');chevron.append(stroke);trigger.append(authorLabel,chevron);
  const choices=['All','Featured','Author','Money','Self-help','Fiction','Memoir'];
  const entries=choices.filter(name=>name!=='Author').map(name=>{
    const btn=elem('button',name);btn.type='button';btn.onclick=()=>{category=name;draw();};return [name,btn];
  });
  const categoryButtons=new Map(entries);
  tabs.append(...choices.map(name=>name==='Author'?trigger:categoryButtons.get(name)));
  const panel=elem('div','','published-book-author-panel');
  const head=elem('div','','published-book-author-head'),close=elem('button','Close','published-book-author-close');
  close.type='button';close.autofocus=true;head.append(title,close);
  const options=elem('div','','published-book-author-options');
  options.setAttribute('role','group');options.setAttribute('aria-label','Authors');
  const authorButtons=['',...authors].map(name=>{
    const btn=elem('button',name||'All authors');btn.type='button';
    btn.onclick=()=>{
      author=name;authorLabel.textContent=name?'Author: '+name:'Author';
      trigger.setAttribute('data-filter-active',String(Boolean(author)));draw();authorControl.close();
    };
    options.append(btn);return [name,btn];
  });
  panel.append(head,options);authorControl.append(panel);
  trigger.onclick=()=>{
    if(authorControl.open){authorControl.close();return;}
    authorControl.showModal();trigger.setAttribute('aria-expanded','true');
  };
  close.onclick=()=>authorControl.close();
  authorControl.addEventListener('click',event=>{if(event.target===authorControl)authorControl.close();});
  authorControl.addEventListener('close',()=>{
    trigger.setAttribute('aria-expanded','false');trigger.focus({preventScroll:true});
  });
  const grid=elem('div','','published-book-grid'),status=elem('p','','published-book-status');status.setAttribute('role','status');
  function draw(){
    for(const [name,btn] of entries)btn.setAttribute('aria-pressed',String(category===name));
    for(const [name,btn] of authorButtons)btn.setAttribute('aria-pressed',String(author===name));
    const matches=findPublishedBooks({category,author,query});
    status.textContent=matches.length?(matches.length+' '+(matches.length===1?'book':'books')):'No matching books.';
    grid.replaceChildren(...matches.map(book=>{
      const card=link('',catalogueHref('book',{book:book.id}),'published-book-tile');
      card.append(cover(book),elem('h2',book.title),elem('p',book.authors.join(' · '),'published-book-author'),elem('p',book.category,'published-book-meta'));
      return card;
    }));
  }
  mountSearchField('book',root,value=>{query=value;draw();},'Search Books by title or author');
  root.append(tabs,status,grid,authorControl);draw();
}

function mountSearchField(area,root,change,placeholder=''){
  const text=placeholder||searchLabel(area),label=elem('label','','subject-material-search library-org-search'),wrap=elem('span','','subject-material-search-field'),input=elem('input');
  input.type='search';input.placeholder=text;input.setAttribute('aria-label',text);
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','subject-material-search-icon');svg.setAttribute('aria-hidden','true');
  path.setAttribute('d','M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13zm5-1.5 4.5 4.5');svg.append(path);wrap.append(input,svg);label.append(wrap);
  input.addEventListener('input',()=>change(input.value));
  root.append(label);
  return {label,input};
}
function mountOrgSearch(area,root,cards){
  const empty=elem('p','No matches found.','edu-empty');empty.hidden=true;empty.setAttribute('role','status');
  mountSearchField(area,root,query=>{
    let visible=0;
    for(const {name,card} of cards){card.hidden=!matchesOrg(area,name,query);if(!card.hidden)visible++;}
    empty.hidden=!query.trim()||visible>0;
  });
  root.append(empty);
}

function engagementStrip(){const row=elem('span');row.hidden=true;return row;}
function engagementNote(){const row=elem('span');row.hidden=true;return row;}
function universityTitle(name){
 const title=elem('strong','','library-campus-title');
 const prefix=/^(University of\s+)(.+)$/iu.exec(name);
 const suffix=/^(.+?)(\s+(?:University|Institute|College)\b.*)$/iu.exec(name);
 const emphasise=text=>elem('span',text,'library-campus-title-accent');
 if(prefix){
  title.append(elem('span',prefix[1]),emphasise(prefix[2]));
 }else if(suffix){
  title.append(emphasise(suffix[1]),elem('span',suffix[2]));
 }else{
  title.append(emphasise(name));
 }
 return title;
}
function universityCard(name,url,{identity=universityIdentity(name),initials=universityCodes.get(normal(name))||universityInitials(name),cornerFallback=false,officialSite=area==='university'?universityData(name)?.site:''}={}){
 const a=elem('article','','edu-tile library-university-name'),photo=elem('span','','library-university-art'),copy=elem('div','','library-university-copy');
 a.setAttribute('aria-label','Explore '+name);photo.setAttribute('aria-hidden','true');
 const open=link('',url,'library-directory-card-link');open.setAttribute('aria-label','Explore '+name);
 function visual(src,cls){
  const img=elem('img','',cls);img.src=src;img.alt='';img.loading='lazy';img.decoding='async';
  return img;
 }
 function showInitials(){
  photo.dataset.kind='monogram';photo.dataset.tone=String([...initials].reduce((sum,c)=>sum+c.codePointAt(0),0)%4);
  photo.replaceChildren(elem('span',initials,'library-university-monogram'));
 }
 if(identity?.photo){
  photo.dataset.kind=identity.kind;
  const picture=visual(identity.photo,'');
  if(identity.photoAlt){picture.alt=identity.photoAlt;photo.removeAttribute('aria-hidden');}
  picture.addEventListener('error',()=>{if(identity.photoAlt)photo.setAttribute('aria-hidden','true');showInitials();},{once:true});photo.append(picture);
 }else showInitials();
 if(identity?.seal||identity?.photo||cornerFallback){
  a.classList.add('library-card-with-badge');
  const badge=elem('span','','library-university-corner');badge.dataset.kind=identity?.kind||'';
  const fallback=()=>{
   const label=elem('span',initials,'library-university-corner-text');
   const mark=area==='university'?officialCrest(name,officialSite,label):label;
   if(mark!==label){badge.classList.add('library-corner-linked');badge.removeAttribute('aria-hidden');}
   else{badge.classList.remove('library-corner-linked');badge.setAttribute('aria-hidden','true');}
   badge.replaceChildren(mark);
  };
  if(identity?.seal){
   const seal=visual(identity.seal,''),mark=officialCrest(name,officialSite,seal);seal.addEventListener('error',fallback,{once:true});
   if(mark!==seal)badge.classList.add('library-corner-linked');else badge.setAttribute('aria-hidden','true');
   badge.append(mark);
  }else fallback();
  a.append(badge);
 }
 const explore=elem('span','Explore','library-university-explore');
 const engagement=engagementStrip(name);
 open.append(area==='university'?universityTitle(name):elem('strong',name));
 if(area==='university'){
  a.classList.add('library-campus-card');
  const actions=elem('div','','library-campus-actions');
  const student=engagement.querySelector('.library-student-count'),join=engagement.querySelector('button');
  engagement.replaceChildren(join,student);
  actions.append(engagement,explore);copy.append(open,actions);
 }else{
  open.append(explore);copy.append(open,engagement);
 }
 a.append(photo,copy);return a;
}
function listingCount(scope,count,singular,plural,query){
 return scope+' · '+count.toLocaleString('en-IN')+' '+(count===1?singular:plural)+(query.trim()?' found':' listed');
}
function regionLabel(region,state){
 return state||(region==='Other'?'Other States':region);
}
function countLine(extra=''){
 const p=elem('p','','library-result-count'+(extra?' '+extra:''));
 p.setAttribute('role','status');p.setAttribute('aria-atomic','true');return p;
}
function regionalControls(root,label,cssClass,onChange){
 let region='All',state='';
 const tabs=elem('div','','library-region-filters library-geography-tabs '+cssClass);
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label',label);
 const dialog=elem('dialog','','published-book-author-dialog library-state-dialog');
 dialog.id='library-state-chooser';dialog.setAttribute('aria-labelledby','library-state-heading');
 const panel=elem('div','','published-book-author-panel');
 const header=elem('div','','published-book-author-head'),title=elem('h2','Choose a state or UT');
 title.id='library-state-heading';
 const close=elem('button','Close','published-book-author-close');close.type='button';close.autofocus=true;header.append(title,close);
 const list=elem('div','','published-book-author-options library-state-options');list.setAttribute('role','group');list.setAttribute('aria-label','States and union territories');
 const tabChoices=['All','Rajasthan','Central','Other'];
 const tabsByChoice=new Map(tabChoices.map(key=>{
   const btn=elem('button',key==='Other'?'Other States':key);btn.type='button';
   if(key==='Other'){
    btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-controls',dialog.id);btn.setAttribute('aria-expanded','false');
    btn.onclick=()=>{if(dialog.open){dialog.close();return;}dialog.showModal();btn.setAttribute('aria-expanded','true');};
   }else btn.onclick=()=>choose(key,'');
   tabs.append(btn);return [key,btn];
 }));
 const trigger=tabsByChoice.get('Other');
 const choices=['',...indiaRegions].map(name=>{
   const btn=elem('button',name||'All Other States');btn.type='button';
   btn.onclick=()=>{choose('Other',name);dialog.close();};
   list.append(btn);return [name,btn];
 });
 function update(){
   for(const [key,btn] of tabsByChoice)btn.setAttribute('aria-pressed',String(region===key));
   for(const [name,btn] of choices)btn.setAttribute('aria-pressed',String(region==='Other'&&name===state));
   trigger.textContent=state||'Other States';
   trigger.setAttribute('aria-label',state?'Other States: '+state:'Other States');
 }
 function choose(key,name){region=key;state=name;update();onChange(region,state);}
 close.onclick=()=>dialog.close();
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');trigger.focus({preventScroll:true});});
 panel.append(header,list);dialog.append(panel);root.append(tabs,dialog);update();
}
function mountUniversityList(root,cards){
 let query='',region='All',state='';
 const limit={Rajasthan:18,Central:18,Other:18,Unclassified:18};
 const rows=cards.map(row=>{
   const data=universityData(row.name);
   return {...row,state:data?.state||'',group:universityRegion(data)};
 });
 const summary=countLine('library-university-count');
 const results=elem('div','','library-university-results');
 function draw(){
  results.replaceChildren();let count=0;
  const isAll=region==='All';
  const inScope=row=>regionMatches(row,region,state);
  const matchesQuery=({name})=>matchesOrg('university',name,query);
  if(isAll){
   const featured=rows.filter(row=>universityIsFeatured(row.name)&&matchesQuery(row));
   if(featured.length){
    const grid=elem('div','','edu-grid library-university-list library-featured-universities');
    grid.setAttribute('aria-label','Featured universities');
    for(const {card} of featured)grid.append(card);
    results.append(grid);count+=featured.length;
   }
  }
  for(const [key,label] of [['Rajasthan','Rajasthan'],['Central','Central universities'],['Other','Other States'],['Unclassified','Other listed universities']]){
   const matches=rows.filter(row=>row.group===key&&inScope(row)&&(!isAll||!universityIsFeatured(row.name))&&matchesQuery(row));
   if(!matches.length)continue;
   count+=matches.length;
   const section=elem('section','','library-university-group'),grid=elem('div','','edu-grid library-university-list');
   if(isAll)section.append(elem('h2',label,'section-head'));
   section.append(grid);
   const showCount=query.trim()?matches.length:limit[key];
   for(const {card} of matches.slice(0,showCount))grid.append(card);
   if(showCount<matches.length){
    const more=elem('button','Show more universities','btn out library-university-more');more.type='button';
    more.onclick=()=>{
     const old=limit[key];limit[key]+=18;
     const next=matches.slice(old,limit[key]);
     for(const {card} of next)grid.append(card);
     if(limit[key]>=matches.length)more.remove();
     next[0]?.card.focus();
    };
    section.append(more);
   }
   results.append(section);
  }
  summary.textContent=listingCount(regionLabel(region,state),count,'university','universities',query);
  if(!count)results.append(missing(state&&!query.trim()?'No university listed here.':'No matching universities.'));
 }
 mountSearchField('university',root,value=>{query=value;draw();});
 regionalControls(root,'Filter universities by region','university-region-filters',(key,value)=>{region=key;state=value;draw();});
 root.append(summary,engagementNote(),results);draw();
}
function mountSchoolBoards(root,known){
 let region='All',state='',query='';
 const summary=countLine();
 const results=elem('div','','edu-grid library-university-list school-board-list');
 const views=boardList(known).map(row=>({row,card:universityCard(row.name,catalogueHref('board',{board:row.name}),{identity:schoolBoardIdentity(row.name),initials:row.aliases?.split(' ')[0]||universityInitials(row.name),cornerFallback:true,officialSite:row.site})}));
 function draw(){
  const matches=views.filter(({row})=>regionMatches(row,region,state)&&boardMatches(row,query));
  summary.textContent=listingCount(regionLabel(region,state),matches.length,'school board','school boards',query);
  results.replaceChildren(...matches.map(({card})=>card));
  if(!matches.length)results.append(missing(state&&!query.trim()?'No school board listed here.':'No matching school boards.'));
 }
 mountSearchField('board',root,value=>{query=value;draw();});
 regionalControls(root,'Filter school boards','school-board-filters',(key,value)=>{region=key;state=value;draw();});
 root.append(summary,engagementNote(),results);draw();
}
function mountGovernmentExams(root,known){
 let region='All',state='',query='';
 const summary=countLine();
 const results=elem('div','','government-exam-results');
 const views=examList(known,division).map(data=>{
   const row={...data,group:data.group==='National'?'Central':data.group};
   return {row,card:universityCard(row.name,catalogueHref('exam',{...divisionParams,exam:row.name}),{identity:examIdentity(row.agency),initials:row.short||universityInitials(row.name),cornerFallback:true,officialSite:row.site})};
 });
 function draw(){
  results.replaceChildren();let total=0;
  for(const [id,label] of [['Rajasthan','Rajasthan'],['Central','Central / national exams'],['Other','Other States'],['Unclassified','Other listed exams']]){
   const matches=views.filter(({row})=>row.group===id&&regionMatches(row,region,state)&&examMatches(row,query));
   if(!matches.length)continue;
   const section=elem('section','','library-university-group'),grid=elem('div','','edu-grid library-university-list government-exam-list');
   if(region==='All')section.append(elem('h2',label,'section-head'));
   grid.append(...matches.map(({card})=>card));section.append(grid);results.append(section);total+=matches.length;
  }
  summary.textContent=total.toLocaleString('en-IN')+' '+(total===1?'exam':'exams');
  if(!total)results.append(missing(state&&!query.trim()?'No exams listed here.':'No matching exams.'));
 }
 mountSearchField('exam',root,value=>{query=value;draw();},division==='entrance'?'Search Entrance Exams':division==='competitive'?'Search Competitive Exams':'');
 regionalControls(root,'Filter government exams','government-exam-filters',(key,value)=>{region=key;state=value;draw();});
 root.append(summary,engagementNote(),results);draw();
}

function universityIdentityHeader(title){
 const hero=elem('header','','uniraj-identity-header campus-explore-header');
 const medallion=elem('span','','uniraj-identity-medallion');
 const data=universityData(title),art=universityIdentity(title);
 const fallback=()=>{
  const mark=elem('span',universityCodes.get(normal(title))||universityInitials(title),'uniraj-identity-fallback');
  medallion.replaceChildren(officialCrest(title,data?.site,mark));
 };
 if(art?.seal){
  const crest=elem('img');crest.src=art.seal;crest.alt='';crest.width=64;crest.height=64;
  crest.addEventListener('error',fallback,{once:true});medallion.append(officialCrest(title,data?.site,crest));
 }else fallback();
 if(art?.photo){
  const wide=elem('div','','campus-explore-photo'),pic=elem('img');
  pic.alt=art.photoAlt||title+' campus';pic.decoding='async';
  pic.addEventListener('error',()=>wide.remove(),{once:true});pic.src=art.photo;wide.append(pic);hero.append(wide);
  if(art.caption){wide.classList.add('campus-explore-photo-captioned');hero.append(elem('p',art.caption,'campus-explore-caption'));}
 }
 const text=elem('div','','uniraj-identity-copy');
 text.append(elem('h1',title,'edu-section-title'));
 const place=[...new Set([data?.city,data?.state].filter(Boolean))].join(', ');
 if(place)text.append(elem('p',place));
 if(art?.photo)text.append(link('Photo credits','./university-image-credits.html','campus-photo-credit'));
 const site=webUrl(data?.site);
 if(site){const official=link('Official Website',site,'campus-official-site');official.target='_blank';official.rel='noopener noreferrer';text.append(official);}
 const identity=elem('div','','campus-explore-identity');identity.append(medallion,text);
 const engagement=engagementStrip(title);
 const join=engagement.querySelector('button');
 if(join)engagement.replaceChildren(join);
 engagement.classList.add('campus-explore-engagement');
 engagement.title='Saved on this device. Does not enrol you at the university.';
 hero.append(identity,engagement);return hero;
}
function periodTabs(periods,selected,change){
 const type=periods.every(x=>/^semester\b/i.test(x))?'Semester':periods.every(x=>/^year\b/i.test(x))?'Year':'Semester or year';
 const wrap=elem('div','','course-period-picker');
 wrap.append(elem('p',type,'course-period-label'));
 const numbered=(type==='Semester'||type==='Year')&&periods.every(x=>/^(?:semester|year)\s+\d+$/i.test(x));
 const tabs=elem('div','','library-region-filters course-period-tabs'+(numbered?' course-period-numbered':''));
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Select '+type.toLowerCase());
 for(const period of periods){
  const btn=elem('button',numbered?period.replace(/^\D+/,''):period);btn.type='button';
  btn.setAttribute('aria-label',period);btn.setAttribute('aria-pressed',String(period===selected));
  btn.onclick=()=>{if(period!==selected)change(period);};
  tabs.append(btn);
 }
 if(selected){
   const active=tabs.children[periods.indexOf(selected)];
   // Keep the chosen term in view without moving the page vertically.
   if(active)globalThis.requestAnimationFrame?.(()=>{
    if(!active.isConnected)return;
    const a=active.getBoundingClientRect(),b=tabs.getBoundingClientRect();
    if(a.left<b.left)tabs.scrollLeft+=a.left-b.left;
    else if(a.right>b.right)tabs.scrollLeft+=a.right-b.right;
   });
 }
 wrap.append(tabs);return wrap;
}
function appendElectiveOptions(root,track){
 if(!track?.electiveOptions)return;
 root.append(elem('h2','Elective options'),elem('p','These options are listed by UniRaj without a fixed semester here. Check your approved combination.','edu-subtitle'));
 for(const [group,papers] of Object.entries(track.electiveOptions)){
  const options=elem('ul');for(const paper of papers)options.append(elem('li',paper));
  root.append(elem('h3',group),options);
 }
}
function drawDirectory() {
  const {key,select,placeholder}=chapters[area];
  const matching=new Map(strings(scoped(content.catalog,{kind:area}),key).map(v=>[normal(v),v]));
  const legacyDirectory=area==='university' && ![...matching.values()].some(name=>legacyCompatible('B.Sc',name));
  if(legacyDirectory)matching.set('university of rajasthan','University of Rajasthan');
  const orgNames=[...matching.values()].sort((a,b)=>a.localeCompare(b,'en-IN'));
  const known=inApp?exploreDirectory(area,orgNames):orgNames;
  const selected=values[key];
  const crumbs=elem('nav','','edu-crumbs');crumbs.setAttribute('aria-label','Breadcrumbs');
  crumbs.append(link('Library',libraryHome),elem('span','›'),link(labels[area],catalogueHref(area)));
  if(selected)crumbs.append(elem('span','›'),link(selected,catalogueHref(area,{[key]:selected})));
  if(area==='university'&&values.course)crumbs.append(elem('span','›'),link(values.course,catalogueHref(area,{university:selected,course:values.course})));
  const title=values.subject || (area==='university'&&values.course) || selected || examDivisions[division] || (inApp?exploreHeading(area):'') || labels[area];
  const campusHeader=inApp&&area==='university'&&selected&&known.includes(selected)&&!values.course&&!values.subject;
  const courseHeader=inApp&&area==='university'&&selected&&values.course&&!values.subject;
  document.title=title+' · M EDUWORLD';
  if(!inApp)main.append(crumbs,elem('span',labels[area],'edu-kicker'));
  if(inApp&&(area==='university'||area==='board'||area==='exam')&&!selected){
    const top=elem('div','','library-university-title');
    const credits=link('ⓘ',area==='board'?'./school-board-sources.html':area==='exam'?'./government-exam-sources.html':'./university-image-credits.html','library-image-credit');
    credits.target='_blank';credits.rel='noopener';credits.setAttribute('aria-label',area==='board'?'School board images and directory sources':area==='exam'?'Exam images and directory sources':'University images and directory sources');
    top.append(elem('h1',title,'edu-section-title'),credits);main.append(top);
    if(division)main.append(elem('p',division==='entrance'?'Admissions and eligibility tests.':'Government recruitment exams.','edu-subtitle'));
  }else if(!inApp||!values.subject)main.append(campusHeader?universityIdentityHeader(title):courseHeader?courseIdentityHeader(selected,values.course,selectedTrack(programmeTracks(selected,values.course),values.variant)?.variant||''):elem('h1',title,'edu-section-title'));
  const controls=elem('div','','edu-controls');
  const orgOptions=[['',placeholder],...known.map(v=>[v,v])];
  if(selected&&!known.includes(selected))orgOptions.push([selected,selected]);
  if(!inApp)controls.append(selection(select,orgOptions,selected||'',v=>to(catalogueHref(area,{[key]:v}))));
  main.append(controls);

  const rootDetail=selected&&inApp&&!values.course&&!values.stage&&!values.subject&&!values.grade;
  const canonicalName=area==='board'?(schoolBoard(selected)?.name||known.find(name=>name===selected)):
    area==='exam'?(governmentExam(selected)?.name||known.find(name=>name===selected)):
    area==='university'?known.find(name=>name===selected):'';
  if(rootDetail&&canonicalName&&!campusHeader){
    main.append(engagementNote(),engagementStrip(canonicalName));
  }
  if(!selected&&inApp&&area==='board'){mountSchoolBoards(main,known);return;}
  if(!selected&&inApp&&area==='exam'){mountGovernmentExams(main,known);return;}
  if(!selected) {
    const carry=area==='board'&&legacyRows.some(row=>normal(row.course)==='12th');
    if(!known.length) main.append(missing(content.available?'No entries have been published yet.':'This catalogue could not be loaded.'));
    const isUniversityList=inApp&&area==='university';
    const grid=elem('div','',isUniversityList?'edu-grid library-university-list':'edu-grid'),orgCards=[];
    for(const name of known){
      const suppliedArt=isUniversityList?'':artwork(content,keyFor(area,name));
      const useGate=!isUniversityList&&area==='university'&&normal(name)==='university of rajasthan'&&!suppliedArt;
      const url=catalogueHref(area,{[key]:name});
      const card=isUniversityList?universityCard(name,url):tile(name,'Browse materials',url,area,suppliedArt);
      if(useGate)card.classList.add('edu-uniraj-gate');
      grid.append(card);orgCards.push({name,card});
    }
    if(carry){const card=tile('Existing Class 12 materials','Board not specified','./materials.html?course=other','board');grid.append(card);orgCards.push({name:'Existing Class 12 materials',card});}
    if(isUniversityList){mountUniversityList(main,orgCards);return;}
    if(inApp)mountOrgSearch(area,main,orgCards);
    if(grid.childElementCount)main.append(grid);
    if(grid.querySelector('.edu-uniraj-gate')){
      const credit=elem('p','','edu-photo-credit');
      credit.append('Entrance photo: ',link('Arjuncm3','https://commons.wikimedia.org/wiki/File:Rajasthan_University_Gate.JPG'),' · ',link('CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/'),' · resized and displayed cropped');
      main.append(credit);
    }
    return;
  }

  let legacySemester=0, track=null, firstPeriodDefault=false;
  let list=inApp&&area==='board'&&schoolBoard(selected)?scoped(content.catalog,{kind:area}).filter(row=>schoolBoard(row.board)?.name===schoolBoard(selected).name):scoped(content.catalog,{kind:area,[key]:selected});
  if(area==='university') {
    const canLegacy=legacyCompatible('B.Sc',selected);
    const verified=programmeTracks(selected);
    const courses=strings(list,'course').filter(c=>!verified.some(r=>r.variant&&courseKey(c)===courseKey(programmeCatalogueCourse(r))));
    for(const record of verified)if(!courses.some(c=>courseKey(c)===courseKey(record.course)))courses.push(record.course);
    if(isUniRajBA('B.A',selected)&&!courses.some(c=>isUniRajBA(c,selected)))courses.push('B.A');
    if(isUniRajBCA('B.C.A',selected)&&!courses.some(c=>isUniRajBCA(c,selected)))courses.push('B.C.A');
    if(canLegacy&&!courses.some(course=>legacyCompatible(course,selected)))courses.unshift('B.Sc');
    if(!values.course) {
      if(!courses.length){
        const org=inApp?universityData(selected):null;
        main.append(missing(org?'No materials have been added here yet.':undefined));
        if(org?.site&&/^https?:\/\//.test(org.site)){
          const site=link('Official university website',org.site,'edu-control');site.target='_blank';site.rel='noopener noreferrer';main.append(site);
        }
        return;
      }
      main.append(elem('h2','Courses',campusHeader?'uniraj-courses-heading':''));
      const grid=elem('div','','edu-grid');
      const cards=courses.map(name=>{
        const url=href({course:name});
        return {name,degreeLevel:(()=>{const found=[...new Set(verified.filter(record=>courseKey(record.course)===courseKey(name)).map(record=>record.level).filter(Boolean))];return found.length?found:undefined;})(),card:inApp?brandedCourseTile(name,url,selected):courseTile(name,'Choose a semester or year',url,selected,name,keyFor('course',selected,name))};
      });
      cards.forEach(({card})=>grid.append(card));
      if(normal(selected)==='university of rajasthan'||verified.length)addDegreeFilters(grid,cards);
      else main.append(grid);
      return;
    }
    const tracks=programmeTracks(selected,values.course);
    track=selectedTrack(tracks,values.variant);
    if(tracks.length&&!track){
      main.append(elem('h2','Choose your programme or specialisation'),elem('p','Verified tracks are listed here. Check the syllabus year for your batch.','edu-subtitle'));
      const grid=elem('div','','edu-grid');
      for(const record of tracks){
        const card=courseTile(record.variant||record.course,record.scheme,href({variant:programmeId(record),period:'',subject:''}),selected,record.course,keyFor('course',selected,programmeCatalogueCourse(record)));
        if(inApp){
          card.classList.add('programme-choice-tile');
          const batch=card.querySelector('small'),code=elem('span',universityCode(selected),'programme-choice-code');
          const label=/^\d{4}[–-]\d{2}(?: semester scheme)?$/i.test(record.scheme)?'Batch: ':'';
          batch.replaceChildren(code,elem('span',label+record.scheme,'programme-choice-batch'));
          if(record.coverage==='catalogue')batch.append(elem('span','Official listing only','programme-listing-only'));
          card.append(elem('span','Open','programme-choice-open'));
        }
        grid.append(card);
      }
      main.append(grid);return;
    }
    if(track?.coverage==='catalogue'){
      const empty=elem('p','Programme listed by the university. Semester-wise subjects are not verified yet.','edu-empty');
      main.append(empty);
      const official=webUrl(track.source);
      if(official){const ref=link('View official programme listing',official,'edu-control');ref.target='_blank';ref.rel='noopener noreferrer';main.append(ref);}
      return;
    }
    if(track){
      list=list.filter(row=>matchesProgrammeMaterial(row,track));
      if(!inApp){
        const scheme=elem('p','Syllabus reference: '+track.scheme+' · ','edu-subtitle');
        scheme.append(link('University syllabus',track.source));main.append(scheme);
        if(track.note)main.append(elem('p',track.note,'edu-subtitle'));
        if(tracks.length>1)controls.append(selection('Programme or specialisation',tracks.map(t=>[programmeId(t),t.variant||t.course]),programmeId(track),v=>to(href({variant:v,period:'',subject:''}))));
      }
    } else list=scoped(list,{course:values.course});
    if(isUniRajBA(values.course,selected))main.append(elem('p','Subject reference: UniRaj 2025–26. Options may vary by college and batch.','edu-subtitle'));
    if(isUniRajBCA(values.course,selected))main.append(elem('p',bcaSchemeNote,'edu-subtitle'));
    const periods=[...new Set([...list.map(periodFor),...Object.keys(track?.terms||{})].filter(Boolean))];
    if((canLegacy&&legacyCompatible(values.course,selected))||isUniRajBA(values.course,selected)||isUniRajBCA(values.course,selected)) for(let i=1;i<=6;i++)if(!periods.includes('Semester '+i))periods.push('Semester '+i);
    periods.sort((a,b)=>a.localeCompare(b,'en-IN',{numeric:true}));
    if(inApp&&!periods.includes(values.period)){
      if(values.period)values.subject='';
      values.period=periods[0]||'';
      firstPeriodDefault=Boolean(values.period);
    }
    const changePeriod=v=>to(href({period:v,subject:'',type:''}));
    if(periods.length){
      if(inApp){
        if(!values.subject) main.append(periodTabs(periods,values.period,changePeriod));
      }else{
        controls.append(selection('Semester or year',[['','Choose one'],...periods.map(v=>[v,v])],values.period||'',changePeriod));
      }
    }
    if(!values.period) {
      if(!periods.length)main.append(missing());
      else main.append(elem('p','Select a semester or year to see its subjects.','edu-empty'));
      appendElectiveOptions(main,track);
      return;
    }
    if(track?.overviewOnlyTerms?.includes(values.period)&&!values.subject)
      main.append(elem('p','Official paper list only. Detailed syllabus is not yet verified for this semester.','edu-subtitle'));
    list=list.filter(row=>periodFor(row)===values.period);
    if(canLegacy&&legacyCompatible(values.course,selected)&&/^Semester [1-6]$/.test(values.period)) {
      legacySemester=Number(values.period.split(' ')[1]);
      if(!inApp && values.subject && linkedLegacyCount(legacySemester,values.subject,values.access)>0) {
        main.append(link('View original B.Sc. materials',legacyLink('subject',legacySemester,values.subject,values.access),'edu-control'));
      }
    }
  } else if(area==='board') {
    const grades=strings(list,'grade');
    if(grades.length) controls.append(selection('Class',[['','Choose a class'],...grades.map(g=>[g,classFor(g)])],values.grade||'',v=>to(href({grade:v,subject:''}))));
    if(!values.grade) {
      main.append(missing(grades.length?'Select a class to see its subjects.':'No classes or materials have been added here yet.'));
      const board=inApp?schoolBoard(selected):null;
      if(!grades.length&&board?.site){
        const site=link('Official board website',board.site,'edu-control');site.target='_blank';site.rel='noopener noreferrer';main.append(site);
      }
      return;
    }
    list=scoped(list,{grade:values.grade});
  } else if(area==='exam') {
    const stages=strings(list,'stage');
    if(stages.length) controls.append(selection('Exam stage',[['','All stages'],...stages.map(v=>[v,v])],values.stage||'',v=>to(href({stage:v,subject:''}))));
    list=scoped(list,{stage:values.stage});
    const exam=inApp?governmentExam(selected):null;
    if(exam?.site){
      const source=link('Official exam source',exam.site,'edu-control');source.target='_blank';source.rel='noopener noreferrer';main.append(source);
    }
  }

  if(values.subject) {
    let rows=scoped(list,{subject:values.subject,access:values.access});
    if(inApp){
      if(area==='university'&&values.period){
        const {rows:matched}=classroomMaterials({area,fields:{university:selected,course:values.course,period:values.period}},
          {name:values.subject,variant:values.variant},content.catalog,legacyMaterials||legacyRows,url=>!!materialSources(url));
        if(matched.length)rows=scoped(matched,{access:values.access});
      }
      const pathLabel=area==='university'?[selected,values.course,track?.level?track.variant:'',values.period].filter(Boolean).join(' · '):
        area==='board'?[selected,classFor(values.grade)].filter(Boolean).join(' · '):[selected,values.stage].filter(Boolean).join(' · ');
      const view=renderSubjectScreen({subjectName:values.subject,pathLabel,materials:rows,requested:values.type,
        hrefForType:type=>href({type}),content,waiting:legacyLoading&&Boolean(legacySemester)});
      main.prepend(view);
      if(track?.level&&values.type==='Syllabus'){
        const primary=track.subjectSources?.[values.period]?.[values.subject];
        const source=primary||track.source;
        if(source&&/^https:\/\//.test(source)){
          const overviewOnly=track.overviewOnlyTerms?.includes(values.period);
          const ref=link(overviewOnly?'Official paper list':primary?'Official subject syllabus':'Official university syllabus',source,'edu-control');
          ref.target='_blank';ref.rel='noopener noreferrer';view.append(ref);
          if(track.note)view.append(elem('p',track.note,'edu-subtitle'));
        }
      }
      if(legacySemester&&linkedLegacyCount(legacySemester,values.subject,values.access)>0){
        main.append(link('View original B.Sc. materials',legacyLink('subject',legacySemester,values.subject,values.access),'edu-control'));
      }
    }else{
      main.append(elem('h2','Study materials'));
      if(rows.length||!main.querySelector('a.edu-control'))renderMaterials(main,rows,content);
    }
    return;
  }
  const subjects=strings(scoped(list,{access:values.access}),'subject');
  if(track&&values.access!=='paid')for(const name of track.terms[values.period]||[])if(!subjects.some(s=>normal(s)===normal(name)))subjects.push(name);
  if(area==='university') for(const name of [...uniRajBASubjects(values.course,selected,values.period,values.access),...uniRajBCASubjects(values.course,selected,values.period,values.access)])if(!subjects.some(s=>normal(s)===normal(name)))subjects.push(name);
  if(legacySemester) for(const name of legacySubjectsFor(legacySemester,values.access)){
    if(!subjects.some(subject=>normal(subject)===normal(name)))subjects.push(name);
  }
  if(!subjects.length) {
    if(!main.querySelector('a.edu-control')) main.append(missing());
    if(firstPeriodDefault)appendElectiveOptions(main,track);
    return;
  }
  main.append(elem('h2','Subjects'));
  const grid=elem('div','',inApp?'grid':'edu-grid');
  for(const subject of subjects) {
    const count=scoped(list,{subject,access:values.access}).length;
    const legacyCount=linkedLegacyCount(legacySemester,subject,values.access);
    const destination=!inApp&&!count&&legacySemester&&legacyCount?legacyLink('subject',legacySemester,subject,values.access):href({subject});
    const total=count+legacyCount;
    const description=total?total+' '+(total===1?'material':'materials'):(content.available?'No material yet':'Published materials unavailable');
    const background=artwork(content,keyFor('subject',selected,values.course,subject))||(legacySemester?artwork(content,keyFor('subject','b.sc',subject)):'');
    grid.append(inApp?subjectTile({name:subject,count:total},destination,background):tile(subject,description,destination,'subject',background));
  }
  main.append(grid);
  if(firstPeriodDefault)appendElectiveOptions(main,track);
}

}
const directMain=document.getElementById('edu-catalog-main');
if(directMain){
 const search=location.search,params=new URLSearchParams(search);
 const pendingText=directMain.querySelector('.edu-route-loading .edu-load-note');
 if(pendingText)pendingText.textContent=params.has('subject')?'Loading subject…':params.has('period')?'Loading semester…':params.has('course')?'Loading course…':params.has('university')?'Loading university…':params.get('area')==='university'?'Loading universities…':'Loading the library…';
 directMain.setAttribute('aria-busy','true');
 getContent().then(content=>{
  directMain.setAttribute('aria-busy','false');renderCatalogue(directMain,search,content);
 });
}
