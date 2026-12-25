import {normal,scoped,periodFor,classFor,uniRajBASubjects,uniRajBCASubjects,isUniRaj,isBSc} from '../library/edu-content.mjs';
import {courseKey,programmeTracks,programmeId,matchesProgrammeMaterial} from '../library/edu-uor-programmes.mjs?v=national-catalogue-23';
const ord=['1st','2nd','3rd','4th','5th','6th'];
const val=v=>typeof v==='string'?v.trim():'';
export function studyPath(profile={},catalog=[],legacy=[],uorSubjects=[]){
 if(profile?.kind==='books')return {area:'book',fields:{},label:'Published Books',subjects:[],books:[],valid:true};
 const p=profile||{},kind=val(p.kind), course=val(p.course), university=val(p.university), board=val(p.board), exam=val(p.exam);
 const semester=Number(p.semester)||0,year=Number(p.year)||0,grade=Number(p.grade)||0;
 const uni=kind==='college'||kind==='self';
 const fields=uni?{university,course,period:semester?'Semester '+semester:year?'Year '+year:''}:
  kind==='school'?{board,grade:String(grade||'')}:kind==='exam'?{exam}:{};
 const area=uni?'university':kind==='school'?'board':kind==='exam'?'exam':'';
 // Missing fields must not widen a personalized Classroom to other programmes.
 const valid=uni?Boolean(university&&course&&fields.period):kind==='school'?Boolean(board&&grade):kind==='exam'?Boolean(exam):false;
 const label=uni?[university,course,fields.period].filter(Boolean).join(' · '):kind==='school'?[board,classFor(grade||'')].filter(Boolean).join(' · '):exam;
 if(!valid)return {area,fields,label,subjects:[],books:[],valid:false};
 const all=scoped(catalog,uni?{kind:area,university}:kind==='school'?{kind:area,board}:{kind:area,exam});
 const exact=all.filter(r=>uni?courseKey(r.course)===courseKey(course)&&periodFor(r)===fields.period:
   kind==='school'?normal(classFor(r.grade))===normal(classFor(grade)):true);
 const groups=new Map();
 const ensure=(name,variant='')=>{
  if(!val(name))return null;
  const id=normal(name)+'|'+variant;
  if(!groups.has(id))groups.set(id,{name,variant,count:0,legacy:false});
  return groups.get(id);
 };
 for(const row of exact)if(row.subject)ensure(row.subject).count++;
 if(uni){
  const chosen=val(p.programme);
  if(chosen)fields.variant=chosen;
  for(const name of [...uniRajBASubjects(course,university,fields.period),...uniRajBCASubjects(course,university,fields.period)])ensure(name);
  const tracks=programmeTracks(university,course);
  // Do not infer a student's specialisation. Link to the verified programme picker instead.
  const track=chosen?tracks.find(t=>programmeId(t)===chosen):tracks.length===1?tracks[0]:null;
  if(track)for(const name of track.terms?.[fields.period]||[])ensure(name,programmeId(track));
  if(isBSc(course)&&isUniRaj(university)&&semester>=1&&semester<=6){
   for(const name of uorSubjects)ensure(name);
   if(semester===3)ensure('MDC');
   for(const row of legacy)if(isBSc(row.course)&&normal(row.semester)===ord[semester-1]+' sem'&&row.subject){
    const g=ensure(row.subject);if(typeof row.link==='string'&&/^https:\/\//i.test(row.link)){g.count++;g.legacy=true;}
   }
  }
 }
 return {area,fields,label,subjects:[...groups.values()],books:exact.filter(r=>/^(book|books|textbook)$/i.test(val(r.type))),valid};
}

export const legacyTermFor=path=>path.area==='university'&&isUniRaj(path.fields.university)&&isBSc(path.fields.course)
 ?ord[Number(/^Semester ([1-6])$/.exec(path.fields.period||'')?.[1])-1]||'':'';

const rowKey=row=>normal(row.title)+'|'+String(row.downloadUrl||row.link||'').trim();
export function mergeLegacyRows(...lists){
 const rows=new Map();
 for(const list of lists)for(const row of list)if(row?.title&&row?.subject){
  const key=[normal(row.course),normal(String(row.semester||row.year||'')),normal(row.subject),rowKey(row)].join('|');
  if(!rows.has(key))rows.set(key,row);
 }
 return [...rows.values()];
}
export function classroomMaterials(path,subject,catalog,legacy,supportsLink){
 const f=path.fields,term=legacyTermFor(path);
 let rows=scoped(catalog,path.area==='university'?{kind:path.area,university:f.university,subject:subject.name}:
   path.area==='board'?{kind:path.area,board:f.board,subject:subject.name}:{kind:path.area,exam:f.exam,subject:subject.name});
 if(path.area==='university'){
  const tracks=programmeTracks(f.university,f.course);
  const track=tracks.find(x=>programmeId(x)===subject.variant)||(tracks.length===1?tracks[0]:null);
  if(tracks.length>1&&!track)return {chooseTrack:true,rows:[]};
  rows=rows.filter(r=>periodFor(r)===f.period&&(track?matchesProgrammeMaterial(r,track):courseKey(r.course)===courseKey(f.course)));
 }else if(path.area==='board'){
  rows=rows.filter(r=>normal(classFor(r.grade))===normal(classFor(f.grade)));
 }
 const old=term?legacy.filter(r=>normal(r.subject)===normal(subject.name)&&isBSc(r.course)&&normal(r.semester)===term+' sem'&&
    (normal(r.access)==='paid'?r.status==='published':supportsLink(r.link))).map(r=>{
  const key=normal(r.type),type=['paper','pyq','previous year questions'].includes(key)?'Previous year questions':key.includes('practical')?'Practicals':key.replace(/[-_]/g,' ').replace(/^./,c=>c.toUpperCase())||'Other';
  const paid=normal(r.access)==='paid';
  return {...r,semester:Number(f.period.split(' ')[1]),type,access:paid?'paid':'free',pricePaise:paid?r.price_paise||0:0,downloadUrl:paid?'':r.link};
 }):[];
 const unique=new Map();for(const row of [...rows,...old])if(!unique.has(rowKey(row)))unique.set(rowKey(row),row);
 return {chooseTrack:false,rows:[...unique.values()]};
}
