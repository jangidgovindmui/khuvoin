import {getContent,isUniRajBA,uniRajBASubjects,isUniRajBCA,uniRajBCASubjects,bcaSchemeNote,scoped} from './edu-content.mjs?v=programmes-1';
import {courseKey,programmeTracks,selectedTrack,programmeId,programmeCatalogueCourse,matchesProgrammeMaterial} from './edu-uor-programmes.mjs?v=programmes-1';
import {
  artwork,catalogueHref,chapters,classFor,elem,keyFor,labels,legacyCompatible,legacyLink,link,
  missing,normal,periodFor,renderMaterials,selection,strings,tile
} from './edu-directory.mjs';

const request=new URLSearchParams(location.search), main=document.getElementById('edu-catalog-main');
const allowed=Object.keys(labels);
const area=allowed.includes(request.get('area'))?request.get('area'):'';
const values={};
for(const k of ['university','course','board','grade','exam','stage','period','subject','access','variant']){
  const v=request.get(k);
  if(v && v.length<=180)values[k]=v;
}
const href=(overrides={})=>catalogueHref(area,{...values,...overrides});
const to=url=>location.assign(url);
const content=await getContent();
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
  main.append(elem('span','Learning library','edu-kicker'),elem('h1','Books','edu-section-title'),elem('p','Browse the published book collection.','edu-subtitle'));
  const rows=scoped(content.catalog,{kind:area});
  if(rows.length) renderMaterials(main,rows,content);
  else main.append(missing(content.available?'No published books yet.':'The book catalogue could not be loaded.'));
} else drawDirectory();

function drawDirectory() {
  const {key,select,placeholder}=chapters[area];
  const matching=new Map(strings(scoped(content.catalog,{kind:area}),key).map(v=>[normal(v),v]));
  const legacyDirectory=area==='university' && ![...matching.values()].some(name=>legacyCompatible('B.Sc',name));
  if(legacyDirectory)matching.set('university of rajasthan','University of Rajasthan');
  const known=[...matching.values()].sort((a,b)=>a.localeCompare(b,'en-IN'));
  const selected=values[key];
  const crumbs=elem('nav','','edu-crumbs');crumbs.setAttribute('aria-label','Breadcrumbs');
  crumbs.append(link('Other Materials','./index.html#other-materials'),elem('span','›'),link(labels[area],catalogueHref(area)));
  if(selected)crumbs.append(elem('span','›'),link(selected,catalogueHref(area,{[key]:selected})));
  if(area==='university'&&values.course)crumbs.append(elem('span','›'),link(values.course,catalogueHref(area,{university:selected,course:values.course})));
  const title=values.subject || (area==='university'&&values.course) || selected || labels[area];
  document.title=title+' · M EDUWORLD';
  main.append(crumbs,elem('span',labels[area],'edu-kicker'),elem('h1',title,'edu-section-title'));
  const controls=elem('div','','edu-controls');
  const orgOptions=[['',placeholder],...known.map(v=>[v,v])];
  if(selected&&!known.includes(selected))orgOptions.push([selected,selected]);
  controls.append(selection(select,orgOptions,selected||'',v=>to(catalogueHref(area,{[key]:v}))));
  main.append(controls);

  if(!selected) {
    const carry=area==='board'&&legacyRows.some(row=>normal(row.course)==='12th');
    if(!known.length) main.append(missing(content.available?'No entries have been published yet.':'This catalogue could not be loaded.'));
    const grid=elem('div','','edu-grid');
    for(const name of known)grid.append(tile(name,'Browse materials',catalogueHref(area,{[key]:name}),area,artwork(content,keyFor(area,name))));
    if(carry)grid.append(tile('Existing Class 12 materials','Board not specified','./materials.html?course=other','board'));
    if(grid.childElementCount)main.append(grid);
    return;
  }

  let legacySemester=0, track=null;
  let list=scoped(content.catalog,{kind:area,[key]:selected});
  if(area==='university') {
    const canLegacy=legacyCompatible('B.Sc',selected);
    const verified=programmeTracks(selected);
    const courses=strings(list,'course').filter(c=>!verified.some(r=>r.variant&&courseKey(c)===courseKey(programmeCatalogueCourse(r))));
    for(const record of verified)if(!courses.some(c=>courseKey(c)===courseKey(record.course)))courses.push(record.course);
    if(isUniRajBA('B.A',selected)&&!courses.some(c=>isUniRajBA(c,selected)))courses.push('B.A');
    if(isUniRajBCA('B.C.A',selected)&&!courses.some(c=>isUniRajBCA(c,selected)))courses.push('B.C.A');
    if(canLegacy&&!courses.some(course=>legacyCompatible(course,selected)))courses.unshift('B.Sc');
    if(!values.course) {
      if(!courses.length){main.append(missing());return;}
      main.append(elem('h2','Courses'));
      const grid=elem('div','','edu-grid');
      for(const course of courses)grid.append(tile(course,'Choose a semester or year',href({course}), 'course',artwork(content,keyFor('course',selected,course))));
      main.append(grid);return;
    }
    const tracks=programmeTracks(selected,values.course);
    track=selectedTrack(tracks,values.variant);
    if(tracks.length&&!track){
      main.append(elem('h2','Choose your programme or specialisation'),elem('p','Verified tracks are listed here. Check the syllabus year for your batch.','edu-subtitle'));
      const grid=elem('div','','edu-grid');
      for(const record of tracks)grid.append(tile(record.variant||record.course,record.scheme,href({variant:programmeId(record),period:'',subject:''}),'course',artwork(content,keyFor('course',selected,programmeCatalogueCourse(record)))));
      main.append(grid);return;
    }
    if(track){
      list=list.filter(row=>matchesProgrammeMaterial(row,track));
      const scheme=elem('p','Syllabus reference: '+track.scheme+' · ','edu-subtitle');
      scheme.append(link('University syllabus',track.source));
      main.append(scheme);
      if(track.note)main.append(elem('p',track.note,'edu-subtitle'));
      if(tracks.length>1)controls.append(selection('Programme or specialisation',tracks.map(t=>[programmeId(t),t.variant||t.course]),programmeId(track),v=>to(href({variant:v,period:'',subject:''}))));
    } else list=scoped(list,{course:values.course});
    if(isUniRajBA(values.course,selected))main.append(elem('p','Subject reference: UniRaj 2025–26. Options may vary by college and batch.','edu-subtitle'));
    if(isUniRajBCA(values.course,selected))main.append(elem('p',bcaSchemeNote,'edu-subtitle'));
    const periods=[...new Set([...list.map(periodFor),...Object.keys(track?.terms||{})].filter(Boolean))];
    if((canLegacy&&legacyCompatible(values.course,selected))||isUniRajBA(values.course,selected)||isUniRajBCA(values.course,selected)) for(let i=1;i<=6;i++)if(!periods.includes('Semester '+i))periods.push('Semester '+i);
    periods.sort((a,b)=>a.localeCompare(b,'en-IN',{numeric:true}));
    const period=selection('Semester or year',[['','Choose one'],...periods.map(v=>[v,v])],values.period||'',v=>to(href({period:v,subject:''})));
    if(periods.length)controls.append(period);
    if(!values.period) {
      if(!periods.length)main.append(missing());
      else main.append(elem('p','Select a semester or year to see its subjects.','edu-empty'));
      if(track?.electiveOptions){
       main.append(elem('h2','Elective options'),elem('p','These options are listed by UniRaj without a fixed semester here. Check your approved combination.','edu-subtitle'));
       for(const [group,papers] of Object.entries(track.electiveOptions)){
        const list=elem('ul');
        for(const paper of papers)list.append(elem('li',paper));
        main.append(elem('h3',group),list);
       }
      }
      return;
    }
    list=list.filter(row=>periodFor(row)===values.period);
    if(canLegacy&&legacyCompatible(values.course,selected)&&/^Semester [1-6]$/.test(values.period)) {
      legacySemester=Number(values.period.split(' ')[1]);
      if(values.subject && linkedLegacyCount(legacySemester,values.subject,values.access)>0) {
        main.append(link('View original B.Sc. materials',legacyLink('subject',legacySemester,values.subject,values.access),'edu-control'));
      }
    }
  } else if(area==='board') {
    const grades=strings(list,'grade');
    if(grades.length) controls.append(selection('Class',[['','Choose a class'],...grades.map(g=>[g,classFor(g)])],values.grade||'',v=>to(href({grade:v,subject:''}))));
    if(!values.grade) {
      main.append(missing(grades.length?'Select a class to see its subjects.':'No classes have been published here yet.'));
      return;
    }
    list=scoped(list,{grade:values.grade});
  } else if(area==='exam') {
    const stages=strings(list,'stage');
    if(stages.length) controls.append(selection('Exam stage',[['','All stages'],...stages.map(v=>[v,v])],values.stage||'',v=>to(href({stage:v,subject:''}))));
    list=scoped(list,{stage:values.stage});
  }

  if(values.subject) {
    main.append(elem('h2','Study materials'));
    const rows=scoped(list,{subject:values.subject,access:values.access});
    if(rows.length||!main.querySelector('a.edu-control'))renderMaterials(main,rows,content);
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
    return;
  }
  main.append(elem('h2','Subjects'));
  const grid=elem('div','','edu-grid');
  for(const subject of subjects) {
    const count=scoped(list,{subject,access:values.access}).length;
    const legacyCount=linkedLegacyCount(legacySemester,subject,values.access);
    const destination=!count&&legacySemester&&legacyCount?legacyLink('subject',legacySemester,subject,values.access):href({subject});
    const total=count+legacyCount;
    const description=total?total+' '+(total===1?'material':'materials'):(content.available?'No material yet':'Published materials unavailable');
    const background=artwork(content,keyFor('subject',selected,values.course,subject))||(legacySemester?artwork(content,keyFor('subject','b.sc',subject)):'');
    grid.append(tile(subject,description,destination,'subject',background));
  }
  main.append(grid);
}
