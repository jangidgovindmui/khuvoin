import {indiaRegions} from '../library/edu-library-regions.mjs';
import {examList,governmentExam} from '../library/edu-government-exams.mjs?v=2';
const examPaths={competitive:'GVT Competitive Exam',entrance:'GVT Entrance Exam'};
const divisionFor=value=>value==='competitive'||value==='entrance'?value:'';
const existingDivision=p=>divisionFor(p.examDivision)||divisionFor(governmentExam(p.exam)?.division);
const existingScope=p=>p.examScope==='central'||p.examScope==='state'?p.examScope:
 governmentExam(p.exam)?.group==='National'?'central':p.exam?'state':'';
const fields=[
 ['displayName','Name','text'],
 ['kind','Study path',[['college','College / University'],['school','School'],['self','Self-study'],...Object.entries(examPaths)]],
 ['examScope','Exam scope',[['state','State'],['central','Central']]],
 ['state','State / Union territory',[]],['university','University',[]],['board','School board','text'],['exam','Exam',[]],
 ['institution','School / College','text'],['grade','Class','number'],['course','Course','text'],
 ['period','Study period',[['semester','Semester'],['year','Year']]],
 ['semester','Semester','number'],['year','Year','number']
];
const allowedKinds=new Set(fields[1][2].map(([value])=>value));
const cleanText=(value,max=120)=>typeof value==='string'?value.trim().slice(0,max):'';
const bounded=(value,max)=>{const n=Number(value);return Number.isInteger(n)&&n>=1&&n<=max?n:undefined};
export function profileDetails(p={}){
 const school=p.kind==='school',exam=p.kind==='exam',uni=p.kind==='college'||p.kind==='self';
 const rows=[['displayName','Name',p.displayName],['mobile','Mobile number',p.mobile],['kind','Study path',{college:'College / University',school:'School',self:'Self-study',exam:examPaths[existingDivision(p)]||'Government exam'}[p.kind]]];
 if(school)rows.push(['board','School board',p.board],['institution','School',p.institution],['grade','Class',p.grade]);
 if(exam)rows.push(['examScope','Exam scope',{state:'State',central:'Central'}[existingScope(p)]],['exam','Exam',p.exam]);
 if(uni){
  rows.push(['university','University',p.university]);
  if(p.kind==='college')rows.push(['institution','College',p.institution]);
  rows.push(['course','Course',p.course],[p.year?'year':'semester',p.year?'Year':'Semester',p.year||p.semester]);
 }
 rows.push(['state','State / Union territory',p.state],['district','District',p.district]);
 return rows;
}
export function readProfileEditor(values,initial={}){
 const path=allowedKinds.has(values.kind)?values.kind:'college';
 const division=divisionFor(path),kind=division?'exam':path;
 const displayName=cleanText(values.displayName,60);
 if(!displayName)return {field:'displayName',message:'Enter a name.'};
 const selectedState=cleanText(values.state);
 const state=selectedState===initial.state||indiaRegions.includes(selectedState)?selectedState:initial.state;
 const profile={kind,displayName,mobile:initial.mobile,state,district:initial.district};
 if(kind==='school')Object.assign(profile,{board:cleanText(values.board),institution:cleanText(values.institution),grade:bounded(values.grade,12)});
 if(kind==='exam'){
  const examScope=values.examScope;
  if(examScope!=='central'&&examScope!=='state')return {field:'examScope',message:'Choose State or Central.'};
  if(examScope==='state'&&!state)return {field:'state',message:'Choose a state first.'};
  const names=profileExamNames(division,examScope,state);
  const exam=cleanText(values.exam);
  if(!names.includes(exam))return {field:'exam',message:names.length?'Choose an exam from the list.':'No matching exam is listed yet. Choose another scope or study path.'};
  Object.assign(profile,{exam,examDivision:division,examScope});
 }
 if(kind==='college'||kind==='self'){
  Object.assign(profile,{university:cleanText(values.university),course:cleanText(values.course)});
  if(kind==='college')profile.institution=cleanText(values.institution);
  if(values.period==='year')profile.year=bounded(values.year,12);
  else profile.semester=bounded(values.semester,18);
 }
 return {profile};
}
const normalized=value=>cleanText(value).toLocaleLowerCase('en-IN');
export function profileExamNames(division,scope,state){
 if(!divisionFor(division)||!['central','state'].includes(scope)||(scope==='state'&&!state))return [];
 return examList([],division).filter(row=>scope==='central'?row.group==='National':row.group!=='National'&&normalized(row.state)===normalized(state))
  .map(row=>row.name).sort((a,b)=>a.localeCompare(b,'en-IN'));
}
export function universitiesForProfileState(campuses,state){
 const names=campuses.filter(row=>!state||normalized(row.state)===normalized(state)).map(row=>cleanText(row.name));
 return [...new Set(names.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'en-IN'));
}
export function profilePickerPlacement(anchor,viewport){
 const below=Math.max(0,viewport.bottom-anchor.bottom-8),above=Math.max(0,anchor.top-viewport.top-8);
 const up=below<180&&above>below;
 return {up,height:Math.max(42,Math.min(205,Math.floor(up?above:below)))};
}
export function buildProfileEditor({elem,initial,campuses=[],onSave,onCancel}){
 const form=elem('form','','preview-profile-form'),controls={},wrappers={},pickers={};
 const note=elem('p','Changes are saved to your student profile.','preview-profile-note');
 const grid=elem('div','','preview-profile-grid'),status=elem('p','','preview-profile-status');
 const universityHint=elem('small','','preview-profile-note');universityHint.id='preview-profile-university-hint';universityHint.setAttribute('aria-live','polite');
 const option=(value,text)=>{const node=elem('option',text);node.value=value;return node;};
 const prompts={kind:'Choose a study path',state:'Choose a state or union territory',university:'Choose a university',period:'Choose a study period',examScope:'Choose State or Central',exam:'Choose an exam'};
 function setupPicker(name,label,input){
  input.hidden=true;
  const disclosure=elem('details','','preview-profile-picker'),summary=elem('summary','','preview-profile-picker-current');
  const current=elem('span'),caret=elem('span','','reader-preference-chevron');caret.setAttribute('aria-hidden','true');
  summary.append(current,caret);disclosure.append(summary);
  const heading=elem('p',prompts[name],'preview-profile-picker-heading');
  const list=elem('div','','preview-profile-picker-list');list.setAttribute('role','group');list.setAttribute('aria-label',label);
  const menu=elem('div','','preview-profile-picker-menu');menu.append(heading,list);disclosure.append(menu);
  let choices=[],placeholder=prompts[name],locked=false;
  summary.addEventListener('click',event=>{if(locked)event.preventDefault();});
  disclosure.addEventListener('toggle',()=>{
   if(!disclosure.open)return;
   for(const picker of Object.values(pickers))if(picker.disclosure!==disclosure)picker.disclosure.open=false;
   const outer=form.closest('dialog')?.getBoundingClientRect();
   const height=summary.ownerDocument.defaultView.innerHeight;
   const viewport={top:Math.max(0,outer?.top??0),bottom:Math.min(height,outer?.bottom??height)};
   const placement=profilePickerPlacement(summary.getBoundingClientRect(),viewport);
   menu.dataset.side=placement.up?'up':'down';
   menu.style.maxBlockSize=placement.height+'px';
  });
  function draw(){
   current.textContent=choices.find(([value])=>value===input.value)?.[1]||placeholder;
   summary.setAttribute('aria-label',label+': '+current.textContent);
   summary.setAttribute('aria-disabled',String(locked));
   heading.textContent=prompts[name];
   list.replaceChildren(...choices.map(([value,text])=>{
    const row=elem('button','','preview-profile-picker-option'),tick=elem('span','','reader-preference-tick');
    row.type='button';row.setAttribute('aria-pressed',String(input.value===value));tick.setAttribute('aria-hidden','true');
    row.append(elem('span',text),tick);
    row.addEventListener('click',()=>{
     input.value=value;draw();disclosure.open=false;summary.focus({preventScroll:true});
     if(name==='state')onStateChange();
     if(name==='kind'||name==='examScope'){updateFields();populateExams(controls.exam.value);}
     if(name==='period')updateFields();
    });
    return row;
   }));
  }
  function set(next,prompt=prompts[name],preferred=input.value){
   choices=next.filter(([value])=>value!=='');placeholder=prompt;locked=!choices.length;
   input.replaceChildren(option('',prompt),...choices.map(([v,t])=>option(v,t)));
   input.value=choices.some(([v])=>v===preferred)?preferred:'';
   if(locked)disclosure.open=false;
   draw();
  }
  pickers[name]={disclosure,summary,set,draw};
  return disclosure;
 }
 for(const [name,label,spec] of fields){
  const custom=Array.isArray(spec);
  const input=elem(custom?'select':'input'),row=elem(custom?'div':'label','','preview-profile-field');
  const caption=elem('span',label);input.name=name;controls[name]=input;wrappers[name]=row;
  if(custom){
   let options=spec;
   if(name==='state'){
    const state=cleanText(initial.state),names=[...new Set([...indiaRegions,...(state?[state]:[])])].sort((a,b)=>a.localeCompare(b,'en-IN'));
    options=names.map(n=>[n,n]);
   }
   const disclosure=setupPicker(name,label,input);
   const preferred=name==='period'?(initial.year?'year':'semester'):
    name==='kind'?(initial.kind==='exam'?(existingDivision(initial)||''):(allowedKinds.has(initial.kind)?initial.kind:'college')):
    name==='examScope'?existingScope(initial):String(initial[name]??'');
   pickers[name].set(options,prompts[name],preferred);
   row.append(caption,input,disclosure);
  }else{
   input.type=spec;input.autocomplete='off';
   if(spec==='number'){input.min='1';input.max=name==='semester'?'12':name==='grade'?'12':'6';input.step='1';}
   else input.maxLength=name==='displayName'?80:120;
   if(name==='displayName')input.required=true;
   input.value=String(initial[name]??'');row.append(caption,input);
  }
  if(name==='university'){pickers.university.summary.setAttribute('aria-describedby',universityHint.id);row.append(universityHint);}
  grid.append(row);
 }
 function populateUniversities(preferred,allowOriginal){
  const state=controls.state.value,names=state?universitiesForProfileState(campuses,state):[];
  if(state&&allowOriginal&&preferred&&!names.includes(preferred))names.unshift(preferred);
  const prompt=!state?'Choose a state first':names.length?'Choose a university':'No university listed here';
  pickers.university.set(names.map(name=>[name,name]),prompt,preferred);
  universityHint.textContent=state&&!names.length?'No university is listed for the selected state yet.':'';
 }
 function populateExams(preferred){
  const scope=controls.examScope.value,state=controls.state.value;
  const names=profileExamNames(controls.kind.value,scope,state);
  const prompt=!scope?'Choose State or Central first':scope==='state'&&!state?'Choose a state first':names.length?'Choose an exam':'No exams listed here';
  pickers.exam.set(names.map(name=>[name,name]),prompt,preferred);
 }
 function onStateChange(){
  populateUniversities(controls.university.value,controls.state.value===initial.state);
  populateExams(controls.exam.value);
 }
 populateUniversities(cleanText(initial.university),true);
 populateExams(cleanText(initial.exam));
 controls.state.addEventListener('change',onStateChange);
 form.addEventListener('pointerdown',event=>{
  for(const picker of Object.values(pickers))if(picker.disclosure.open&&!picker.disclosure.contains(event.target))picker.disclosure.open=false;
 });
 form.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  const open=Object.values(pickers).find(picker=>picker.disclosure.open);
  if(!open)return;
  event.preventDefault();event.stopPropagation();open.disclosure.open=false;open.summary.focus({preventScroll:true});
 });
 function updateFields(){
  const kind=controls.kind.value;
  const uni=kind==='college'||kind==='self',exam=Boolean(divisionFor(kind));
  const only={university:uni,board:kind==='school',examScope:exam,state:!exam||controls.examScope.value==='state',exam:exam&&Boolean(controls.examScope.value),institution:kind==='school'||kind==='college',grade:kind==='school',course:uni,
   period:uni,semester:uni&&controls.period.value==='semester',year:uni&&controls.period.value==='year'};
  for(const [name,show] of Object.entries(only)){wrappers[name].hidden=!show;controls[name].disabled=!show;if(!show&&pickers[name])pickers[name].disclosure.open=false;}
  wrappers.institution.children[0].textContent=kind==='school'?'School':'College';
 }
 const refreshExamFields=()=>{updateFields();populateExams(controls.exam.value);};
 controls.kind.addEventListener('change',refreshExamFields);controls.examScope.addEventListener('change',refreshExamFields);controls.period.addEventListener('change',updateFields);updateFields();
 const actions=elem('div','','preview-profile-actions'),save=elem('button','Save changes','btn'),cancel=elem('button','Cancel','btn out');
 save.type='submit';cancel.type='button';cancel.addEventListener('click',onCancel);
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  const {profile,field,message}=readProfileEditor(Object.fromEntries(Object.entries(controls).map(([k,input])=>[k,input.value])),initial);
  if(!profile){status.textContent=message;(pickers[field]?.summary||controls[field])?.focus();return;}
  if(save.disabled)return;
  save.disabled=true;cancel.disabled=true;status.textContent='Saving profile…';
  try {if(!await onSave(profile))throw Error();}
  catch(e){status.textContent=e?.code==='permission-denied'?'Could not save this profile. Reopen the app and try again.':e?.message||'Could not save the profile. Try again.';}
  finally {save.disabled=false;cancel.disabled=false;}
 });
 actions.append(save,cancel);form.append(note,grid,status,actions);
 return {form,focus(field){const input=controls[field],target=pickers[field]?.summary||input;if(target&&!input.disabled){target.focus({preventScroll:true});target.scrollIntoView?.({block:'nearest'});}}};
}
