import {normal,scoped,periodFor,classFor,uniRajBASubjects,uniRajBCASubjects,isUniRaj,isBSc} from './edu-content.mjs';
import {courseKey,programmeTracks,programmeId} from './edu-uor-programmes.mjs';
const ord=['1st','2nd','3rd','4th','5th','6th'];
const val=v=>typeof v==='string'?v.trim():'';
export function studyPath(profile={},catalog=[],legacy=[],uorSubjects=[]){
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
  for(const name of [...uniRajBASubjects(course,university,fields.period),...uniRajBCASubjects(course,university,fields.period)])ensure(name);
  const tracks=programmeTracks(university,course);
  // Do not infer a student's specialisation. Link to the verified programme picker instead.
  if(tracks.length===1){
   const t=tracks[0];for(const name of t.terms[fields.period]||[])ensure(name,programmeId(t));
  }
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
