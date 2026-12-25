import {studySessionKey,readStudySessions,studyDuration as duration,mountDetailedWellbeing} from '../dashboard/edu-folio-wellbeing.mjs?v=1';
const states=new Map();
const dayKey=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
const timeOk=v=>/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(v);
const timeCode=ms=>[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':');
const safeRead=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const safeWrite=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
const readList=key=>{const rows=safeRead(key,[]);return Array.isArray(rows)?rows:[];};
const create=(tag,text='',cls='')=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
const action=(label,fn,cls='btn out')=>{const b=create('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;};
const elapsed=s=>s.ms+(s.started==null?0:Math.max(0,performance.now()-s.started));
let activeState=null,indicator=null,indicatorTimer=null;
function drawIndicator(){
 if(!indicator)return;
 const running=activeState?.started!=null;
 indicator.hidden=!running;
 if(running){
  const label=indicator.querySelector('[data-focus-label]');if(label)label.textContent=activeState.label||'Focus';
  indicator.querySelector('[data-focus-elapsed]').textContent=timeCode(elapsed(activeState));
 }
}
export function connectStudyIndicator(el){indicator=el;drawIndicator();}
function pulseIndicator(){
 drawIndicator();
 if(activeState?.started!=null&&indicatorTimer==null)indicatorTimer=setInterval(drawIndicator,250);
 if(activeState?.started==null&&indicatorTimer!=null){clearInterval(indicatorTimer);indicatorTimer=null;}
}
function pause(s){s.ms=elapsed(s);s.started=null;if(activeState===s)activeState=null;pulseIndicator();}
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const s of states.values())if(s.started!=null)pause(s);});
export function mountStudyRoom(main,{demo=false,getClassroom=()=>null}={}){
 const own=window.eduFolioSession?.own()?.email||'';
 const page=create('section','','folio-study-room');
 page.innerHTML=`<header class="hero brand-card study-hero">
 <span class="maruty-corner"><img src="./maruty-account-mark.png" alt="MARUTY" width="56" height="56"></span>
 <p class="kicker">YOUR FOCUS DESK</p><h1>Study Tracker</h1><p>Track your study time and plan what’s next.</p></header>
 <section class="box study-focus" aria-labelledby="study-focus-title"><p class="kicker">FOCUS TRACKER</p>
 <h2 id="study-focus-title">Track your study time</h2>
 <output class="study-clock" aria-label="Elapsed study time">00:00:00</output>
 <label class="study-field">Subject or task <input data-study="focus-label" maxlength="80" list="study-focus-subjects" placeholder="e.g. Physics"><datalist id="study-focus-subjects"></datalist></label>
 <p class="study-hint" data-study="focus-classroom"></p>
 <div class="study-actions" data-study="focus-actions"></div>
 <p class="study-hint" data-study="focus-status" role="status">Start the timer when you begin studying.</p>
 <div class="study-stats"><div><strong data-study="today">0 min</strong><span>Studied today</span></div><div><strong data-study="week">0 min</strong><span>Last 7 days</span></div><div><strong data-study="count">0</strong><span>Sessions today</span></div></div>
 <figure class="study-week"><figcaption><strong>Daily activity</strong><span>Last 7 days</span></figcaption><ul class="study-bars" data-study="bars" aria-label="Study time by day"></ul><p class="study-hint" data-study="chart-note"></p></figure>
 <h3>Recent sessions</h3><ul class="study-rows" data-study="history"></ul></section>
 <section class="box" data-study="breakdown"></section>
 <section class="box study-plan" aria-labelledby="study-plan-title"><p class="kicker">PLANNING</p><h2 id="study-plan-title">Daily Plan</h2>
 <form class="study-form" data-study="schedule-form"><label class="study-field">Task<input name="task" maxlength="100" required placeholder="e.g. Revise Unit 1"></label><label class="study-field">Subject<input name="subject" maxlength="80" required placeholder="e.g. Physics"></label>
 <label class="study-field">Start time<input type="time" name="start" required></label><label class="study-field">End time<input type="time" name="end" required></label><button class="btn" type="submit">Add to plan</button></form>
 <p class="study-hint" data-study="plan-status" role="status"></p><ul class="study-rows" data-study="plan"></ul></section>
 <section class="box study-alarm" aria-labelledby="study-alarm-title"><h2 id="study-alarm-title">Study Alarms</h2><p>Daily, in your local time. Keep Study Tracker open for sound.</p>
 <form class="study-form" data-study="alarm-form"><label class="study-field">Alarm time<input name="alarm" type="time" required></label><button class="btn" type="submit">Add alarm</button></form>
 <div class="study-actions" data-study="alarm-actions"></div><p class="study-hint" data-study="alarm-status" role="status"></p><ul class="study-rows" data-study="alarms"></ul></section>
 <dialog class="study-ring" aria-labelledby="study-ring-title"><h2 id="study-ring-title">Study alarm</h2><p data-study="ring-time"></p><div data-study="ring-actions"></div></dialog>
 <p class="study-device-note">Study sessions and plans are saved on this device.</p>`;
 main.append(page);
 const q=key=>page.querySelector('[data-study="'+key+'"]');
 const clock=page.querySelector('output'),label=q('focus-label'),status=q('focus-status');
 const updateBreakdown=mountDetailedWellbeing(q('breakdown'));
 const classroom=()=>{
  const value=getClassroom();
  if(!value||typeof value.id!=='string'||typeof value.name!=='string'||!value.id.trim()||!value.name.trim())return null;
  return {classroomId:value.id.slice(0,130),classroomName:value.name.slice(0,100)};
 };
 const paintClassroom=()=>{
  const context=s?.context||classroom();
  q('focus-classroom').textContent=context?'Classroom: '+context.classroomName:'No classroom selected for this session.';
 };
 const suggestions=getClassroom()?.subjects;
 if(Array.isArray(suggestions))for(const name of [...new Set(suggestions)].slice(0,100)){
  if(typeof name!=='string'||!name.trim())continue;
  const option=create('option');option.value=name;page.querySelector('#study-focus-subjects').append(option);
 }
 const sessions=()=>{try{return readStudySessions(focusKey);}catch{return [];}};

 const demoPrefix=demo?'meduworld.study-preview.':'',planKey=demoPrefix+'roomTimetableData',alarmKey=demoPrefix+'roomSavedAlarmsStack',firedKey=demoPrefix+'roomAlarmLastDay';
 let s,focusKey,audio,ringRepeater,lastAlarmCheck=Date.now()-1000,lastDay=dayKey(new Date());
 const startBtn=action('Start studying',()=>{
  if(!s)return;
  if(s.started!=null){pause(s);status.textContent='Timer paused.';}
  else{if(s.ms===0)s.context=classroom();paintClassroom();s.label=label.value.trim();s.started=performance.now();activeState=s;pulseIndicator();status.textContent='Timer running. Tap Finish to save this session.';}
  drawTimer();
 },'btn');
 const finishBtn=action('Finish & save',()=>{
  if(!s)return;
  pause(s);
  const seconds=Math.floor(s.ms/1000);
  if(seconds<1){status.textContent='Study for at least one second before saving.';drawTimer();return;}
  const existing=sessions(),subject=label.value.trim();
  if(!safeWrite(focusKey,[{...s.context,label:subject||'Focus session',subject,seconds,at:Date.now()},...existing].slice(0,400))){status.textContent='This device could not save the session. Your timer is paused; try again.';drawTimer();return;}
  s.ms=0;s.label='';s.context=null;label.value='';paintClassroom();status.textContent='Study session saved on this device.';drawTimer();drawStats();
 });
 startBtn.disabled=true;finishBtn.disabled=true;q('focus-actions').append(startBtn,finishBtn);
 function drawTimer(){
  clock.value=timeCode(s?elapsed(s):0);
  label.disabled=s?.started!=null;
  startBtn.textContent=s?.started!=null?'Pause':s?.ms>0?'Resume':'Start studying';
  finishBtn.disabled=!s||elapsed(s)<1000;
 }
 function drawStats(){
  const saved=sessions();updateBreakdown(saved);
  const now=new Date(),today=dayKey(now),since=new Date(now.getFullYear(),now.getMonth(),now.getDate()-6).getTime();
  const todayRows=saved.filter(x=>dayKey(new Date(x.at))===today);
  const sum=rows=>rows.reduce((n,x)=>n+x.seconds,0);
  q('today').textContent=todayRows.length?duration(sum(todayRows)):'0 min';
  q('week').textContent=saved.some(x=>x.at>=since)?duration(sum(saved.filter(x=>x.at>=since))):'0 min';
  q('count').textContent=todayRows.length;
  const labels=Array.from({length:7},(_,i)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()-6+i));
  const days=labels.map(date=>({date,seconds:sum(saved.filter(x=>dayKey(new Date(x.at))===dayKey(date)))}));
  const max=Math.max(60,...days.map(x=>x.seconds));
  const bars=days.map(({date,seconds},i)=>{
   const li=create('li'),label=date.toLocaleDateString('en',{weekday:'short'});
   const val=seconds?duration(seconds):'0 min';
   li.setAttribute('aria-label',label+', '+val);
   li.title=label+' · '+val;
   li.append(create('small',seconds>0&&seconds<60?'<1m':Math.round(seconds/60)+'m','study-bar-value'));
   const track=create('span','','study-bar-track'),bar=create('span','','study-bar-fill');track.setAttribute('aria-hidden','true');
   bar.style.height=(seconds/max*100)+'%';if(i===6)bar.classList.add('today');
   track.append(bar);li.append(track,create('small',i===6?'Today':label,'study-bar-label'));
   return li;
  });
  q('bars').replaceChildren(...bars);
  q('chart-note').textContent=demo?'Sample activity for this preview.':days.some(x=>x.seconds)?'':'Finish a study session to add it to your graph.';
  const logs=saved.slice(0,5).map(x=>{const li=create('li'),txt=create('span',String(x.label||'Focus session').slice(0,80));li.append(txt,create('small',duration(x.seconds)));return li;});
  q('history').replaceChildren(...(logs.length?logs:[create('li','No sessions saved yet.','study-muted')]));
 }
 async function init(){
  try{
   const key=await studySessionKey({email:own,demo});
   if(!page.isConnected)return;
   focusKey=key;
   if(demo&&safeRead(focusKey,null)===null){
    const today=new Date();
    safeWrite(focusKey,[[0,42,'Physics'],[1,27,'Maths'],[2,65,'Chemistry'],[4,36,'Physics'],[5,48,'Maths'],[6,18,'Chemistry']].map(([days,minutes,label])=>({label,seconds:minutes*60,at:new Date(today.getFullYear(),today.getMonth(),today.getDate()-days,12).getTime()})));
   }
   if(!states.has(focusKey))states.set(focusKey,{ms:0,started:null,label:''});
   s=states.get(focusKey);label.value=s.label;label.addEventListener('input',()=>{s.label=label.value.trim();});
   startBtn.disabled=false;paintClassroom();drawTimer();drawStats();
  }catch{if(page.isConnected)status.textContent='Study tracking is unavailable in this browser.';}
 }
 const row=(title,detail,...buttons)=>{
  const li=create('li'),text=create('div');text.append(create('strong',title),create('small',detail));
  const group=create('div','','study-actions');group.append(...buttons);li.append(text,group);return li;
 };
 function plan(){
  const rows=readList(planKey).filter(x=>x&&typeof x==='object');
  const items=rows.map((slot,i)=>{
   const done=slot.doneOn===dayKey(new Date()),title=slot.task||slot.subject||'Study task';
   return row(title,[slot.task?slot.subject:'',[slot.startTime||slot.time,slot.endTime].filter(Boolean).join(' – ')].filter(Boolean).join(' · '),
    action(done?'Undo':'Done today',()=>{const next=rows.map((x,j)=>j===i?{...x,doneOn:done?'':dayKey(new Date())}:x);writePlan(next);}),
    action('Remove',()=>writePlan(rows.filter((_,j)=>j!==i))));
  });q('plan').replaceChildren(...(items.length?items:[create('li','No tasks planned yet.','study-muted')]));
 }
 function writePlan(rows){if(!safeWrite(planKey,rows)){q('plan-status').textContent='Could not save your plan on this device.';return false;}plan();return true;}
 q('schedule-form').addEventListener('submit',e=>{
  e.preventDefault();const f=new FormData(e.currentTarget),rows=readList(planKey).filter(x=>x&&typeof x==='object');
  const task=String(f.get('task')).trim(),subject=String(f.get('subject')).trim(),startTime=String(f.get('start')),endTime=String(f.get('end'));
  const msg=q('plan-status');
  if(!task||!subject||!timeOk(startTime)||!timeOk(endTime)||endTime<=startTime){msg.textContent='Enter a task and subject, and set an end time after the start.';return;}
  if(rows.some(x=>(x.startTime||x.time)===startTime)){msg.textContent='A task already starts at that time.';return;}
  rows.push({task,subject,startTime,endTime,time:startTime});rows.sort((a,b)=>String(a.startTime||a.time||'').localeCompare(String(b.startTime||b.time||'')));
  if(writePlan(rows)){e.currentTarget.reset();msg.textContent='Added to your daily plan.';}
 });
 const alarmStatus=q('alarm-status'),ring=page.querySelector('.study-ring');
 const alarms=()=>readList(alarmKey).filter(v=>typeof v==='string'&&timeOk(v));
 function drawAlarms(){
  const list=alarms(),items=list.map(t=>row(t,'Daily',action('Remove',()=>{if(safeWrite(alarmKey,alarms().filter(v=>v!==t)))drawAlarms();else alarmStatus.textContent='Could not update alarms.';})));
  q('alarms').replaceChildren(...(items.length?items:[create('li','No alarms set.','study-muted')]));
 }
 async function unlock(){
  try{const AC=window.AudioContext||window.webkitAudioContext;audio ||= new AC();await audio.resume();return audio.state==='running';}
  catch{alarmStatus.textContent='Sound is unavailable in this browser.';return false;}
 }
 function beep(){
  if(audio?.state!=='running')return;
  const osc=audio.createOscillator(),gain=audio.createGain();osc.frequency.value=740;osc.connect(gain);gain.connect(audio.destination);
  gain.gain.setValueAtTime(.13,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.30);osc.start();osc.stop(audio.currentTime+.31);
 }
 q('alarm-actions').append(action('Enable / test sound',async()=>{if(await unlock())beep();}));q('ring-actions').append(action('Stop alarm',()=>ring.close(),'btn'));ring.addEventListener('close',()=>clearInterval(ringRepeater));
 q('alarm-form').addEventListener('submit',e=>{
  e.preventDefault();const t=new FormData(e.currentTarget).get('alarm'),rows=alarms();
  if(!timeOk(t))return;
  if(rows.includes(t)){alarmStatus.textContent='This daily alarm already exists.';return;}
  if(!safeWrite(alarmKey,[...rows,t].sort())){alarmStatus.textContent='Could not save alarm.';return;}
  e.currentTarget.reset();drawAlarms();alarmStatus.textContent='Daily alarm saved.';void unlock();
 });
 function tick(){
  if(!page.isConnected){clearInterval(timer);clearInterval(ringRepeater);void audio?.close().catch(()=>{});return;}
  drawTimer();const now=new Date(),today=dayKey(now);
  if(today!==lastDay){plan();drawStats();lastDay=today;}
  const data=safeRead(firedKey,{});
  const fired=data&&typeof data==='object'&&!Array.isArray(data)?data:{};
  const due=alarms().filter(t=>{const [h,m]=t.split(':').map(Number),target=new Date(now).setHours(h,m,0,0);return fired[t]!==today && target<=+now && (target>lastAlarmCheck||+now-target<60000)&&+now-target<300000;});
  lastAlarmCheck=+now;
  if(due.length){for(const t of due)fired[t]=today;safeWrite(firedKey,fired);q('ring-time').textContent=due.join(', ');if(!ring.open)ring.showModal();beep();clearInterval(ringRepeater);ringRepeater=setInterval(beep,900);}
 }
 drawStats();plan();drawAlarms();void init();
 const timer=setInterval(tick,250);
}
