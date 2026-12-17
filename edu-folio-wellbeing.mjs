const el=(tag,text='',cls='')=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const day=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
export const studyDuration=s=>s<60?s+' sec':s<3600?Math.floor(s/60)+' min':Math.floor(s/3600)+' hr '+Math.floor(s/60)%60+' min';
export async function studySessionKey({email='',demo=false}={}){
 const value=demo?'preview':clean(email,320).toLowerCase();
 if(!value)throw new Error('No signed-in student');
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return (demo?'meduworld.study-preview.':'')+'meduworld.focus.'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
}
export function readStudySessions(key){
 const raw=key?JSON.parse(localStorage.getItem(key)):null;
 return Array.isArray(raw)?raw.filter(x=>x&&Number.isFinite(x.seconds)&&x.seconds>0&&Number.isFinite(x.at)&&Number.isFinite(+new Date(x.at))):[];
}
export function studyBreakdown(rows,{range=7,now=new Date()}={}){
 const windowDays=Number.isFinite(range)?range:7;
 const days=Array.from({length:windowDays},(_,i)=>({date:new Date(now.getFullYear(),now.getMonth(),now.getDate()-windowDays+1+i),seconds:0}));
 const chartDays=new Map(days.map(x=>[day(x.date),x]));
 const from=Number.isFinite(range)?+days[0].date:-Infinity,until=+new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
 const classes=new Map();let total=0,count=0;
 for(const row of rows){
  if(row.at<from||row.at>=until)continue;
  total+=row.seconds;count++;
  const date=chartDays.get(day(new Date(row.at)));if(date)date.seconds+=row.seconds;
  const name=clean(row.classroomName,100),id=clean(row.classroomId,130);
  const key=id&&name?'class:'+id:'legacy';
  let group=classes.get(key);
  if(!group){group={name:id&&name?name:'Classroom not recorded',known:key!=='legacy',seconds:0,count:0,subjects:new Map()};classes.set(key,group);}
  group.seconds+=row.seconds;group.count++;
  // Older labels are free-form subjects/tasks, not official subject metadata.
  const subject=clean(row.subject,80)||(key==='legacy'&&!Object.hasOwn(row,'subject')?clean(row.label,80):'');
  const label=subject&&subject!=='Focus session'?subject:'Subject not recorded';
  const skey=label.toLocaleLowerCase(),part=group.subjects.get(skey)||{name:label,seconds:0,count:0};
  part.seconds+=row.seconds;part.count++;group.subjects.set(skey,part);
 }
 const compare=(a,b)=>b.seconds-a.seconds||a.name.localeCompare(b.name);
 return {total,count,days,groups:[...classes.values()].map(x=>({...x,subjects:[...x.subjects.values()].sort(compare)})).sort(compare)};
}
function bar(percent){
 const track=el('span','','wellbeing-track'),fill=el('span','','wellbeing-fill');
 track.setAttribute('aria-hidden','true');fill.style.setProperty('--wellbeing-fill',Math.max(0,Math.min(100,percent))+'%');
 track.append(fill);return track;
}
function listFor(groups,detail){
 const list=el('ul','','wellbeing-groups'),max=groups[0].seconds;
 for(const group of groups){
  const li=el('li','','wellbeing-group'),line=el('div','','wellbeing-line');
  line.append(el('strong',group.name),el('span',studyDuration(group.seconds),'wellbeing-value'));
  li.append(line,bar(group.seconds/max*100));
  if(detail){
   const subjects=el('ul','','wellbeing-subjects');
   for(const subject of group.subjects){
    const row=el('li','','wellbeing-line'),label=el('div');
    label.append(el('strong',subject.name),el('small',subject.count+' '+(subject.count===1?'session':'sessions')));
    row.append(label,el('span',studyDuration(subject.seconds),'wellbeing-value'));subjects.append(row);
   }
   li.append(subjects);
  }else{
   const labels=group.known?group.subjects.slice(0,2).map(x=>x.name+' · '+studyDuration(x.seconds)).join('  /  '):'Older or unassigned sessions.';
   li.append(el('p',labels,'wellbeing-meta'));
  }
  list.append(li);
 }
 return list;
}
function dayChart(days){
 const fig=el('figure','','wellbeing-chart'),bars=el('ul','','wellbeing-week'),max=Math.max(1,...days.map(x=>x.seconds));
 for(const [i,{date,seconds}] of days.entries()){
  const day=i===days.length-1?'Today':date.toLocaleDateString(undefined,{weekday:'short'}),value=seconds?studyDuration(seconds):'0 min';
  const point=el('li'),short=el('span',day,'wellbeing-day');
  point.title=date.toLocaleDateString()+' · '+value;short.setAttribute('aria-hidden','true');
  point.append(el('span',day+': '+value,'wellbeing-sr'),bar(seconds/max*100),short);bars.append(point);
 }
 fig.append(el('figcaption','Study time by day'),bars);return fig;
}
export function mountStudyWellbeing(main){
 const section=el('section','','box folio-wellbeing'),header=el('header','','wellbeing-header'),title=el('div');
 const anchor=el('a','View study details','btn out');anchor.href='#study';
 const heading=el('h2','Digital Wellbeing');heading.id='dashboard-wellbeing-title';
 section.setAttribute('aria-labelledby',heading.id);
 title.append(el('p','YOUR STUDY TIME','kicker'),heading);header.append(title,anchor);
 const host=el('div');host.append(el('p','Loading saved study time…','wellbeing-empty'));
 section.append(header,host);main.append(section);
 const email=window.eduFolioSession?.own()?.email;
 studySessionKey({email}).then(key=>{
  if(!section.isConnected||window.eduFolioSession?.own()?.email!==email)return;
  const data=studyBreakdown(readStudySessions(key));
  if(!data.count){host.replaceChildren(el('p','No study time saved in the last 7 days. Finish a session in Study Tracker to see your activity here.','wellbeing-empty'));return;}
  const body=el('div','','wellbeing-layout'),activity=el('div'),split=el('div');
  activity.append(el('strong',studyDuration(data.total),'wellbeing-total'),el('p','Saved in the last 7 days','wellbeing-meta'),dayChart(data.days));
  split.append(el('h3','Time by classroom'),listFor(data.groups.slice(0,3),false));body.append(activity,split);host.replaceChildren(body);
 }).catch(()=>{if(section.isConnected)host.replaceChildren(el('p','Study activity is not available on this device.','wellbeing-empty'));});
 return section;
}
export function mountDetailedWellbeing(host){
 const title=el('h2','Study time by classroom and subject');title.id='tracker-breakdown-title';
 const control=el('label','Time range'),select=el('select','','toolbar-input');
 for(const [val,label] of [['7','Last 7 days'],['30','Last 30 days'],['all','All saved time']]){
  const option=el('option',label);option.value=val;select.append(option);
 }
 control.append(select);
 const head=el('header','','wellbeing-header'),body=el('div');
 host.classList.add('folio-wellbeing','wellbeing-detail');host.setAttribute('aria-labelledby',title.id);
 head.append(title,control);host.append(head,body);
 let stored=[];
 function draw(){
  const data=studyBreakdown(stored,{range:select.value==='all'?Infinity:Number(select.value)});
  if(!data.count){body.replaceChildren(el('p','No saved sessions in this time range.','wellbeing-empty'));return;}
  const total=el('p',studyDuration(data.total)+' · '+data.count+' '+(data.count===1?'saved session':'saved sessions'),'wellbeing-summary-line');
  body.replaceChildren(total,listFor(data.groups,true));
 }
 select.addEventListener('change',draw);draw();
 return rows=>{stored=rows;draw();};
}
