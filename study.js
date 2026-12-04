(() => {
    const el = id => document.getElementById(id);
    const read = (key, fallback) => JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
    const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
    const dayKey = d => [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
    let user = read('studyRoomUser', {});
    const courses = ['B.Sc','M.Sc','B.C.A','M.C.A','B.A','M.A','B.Com','M.com'];
    for (const course of new Set([...courses,user.course || 'B.Sc'])) el('course').add(new Option(course));
    function displayProfile() {
        el('greeting').textContent = [user.name,user.college].filter(Boolean).join(' · ') || 'Your bookshelf and daily planner';
        el('otherCourses').hidden = !user.course || user.course === 'B.Sc';
    }
    displayProfile();
    el('editProfile').onclick = () => {
        el('studentName').value = user.name || '';
        el('studentCollege').value = user.college || '';
        el('course').value = user.course || 'B.Sc';
        el('profile').showModal();
    };
    el('profileForm').onsubmit = () => {
        user = {...user,name:el('studentName').value.trim(),college:el('studentCollege').value.trim(),course:el('course').value,semester:el('semester').selectedOptions[0].text.replace('semester','Sem')};
        write('studyRoomUser', user);
        displayProfile();
    };
    el('cancelProfile').onclick = () => el('profile').close();
    el('semester').addEventListener('change', () => {
        user.semester = el('semester').selectedOptions[0].text.replace('semester','Sem');
        write('studyRoomUser',user);
    });
    function button(text, action) {
        const b = document.createElement('button'); b.className='quiet'; b.textContent=text; b.onclick=action; return b;
    }
    function line(list, label, actions) {
        const li = document.createElement('li'); const group=document.createElement('div');
        group.append(...actions); li.append(label,group); list.append(li);
    }
    function remove(key,index,render) {
        const rows=read(key,[]);rows.splice(index,1);write(key,rows);render();
    }
    function shelves() {
        for (const [id,key] of [['saved','userRoomLibrary'],['done','userRoomCompleted']]) {
            const list=el(id), rows=read(key,[]); list.replaceChildren();
            if (!rows.length) list.textContent='No materials yet.';
            rows.forEach((item,i) => {
                const a=document.createElement(item.title&&item.subject&&item.semester&&item.link?'a':'span');
                if(a.tagName==='A'){
                    const q=new URLSearchParams({from:'study',open:item.title});
                    if(String(item.course).toLowerCase()==='b.sc'){
                        q.set('sem',String(item.semester).match(/^\s*([1-6])/)?.[1]||'3');
                        q.set('subject',item.subject);
                    }else q.set('course','other');
                    a.href='./materials.html?'+q;
                }
                a.textContent=item.title;
                line(list,a,[button('Remove',()=>remove(key,i,shelves))]);
            });
        }
    }
    const scheduleStart = slot => slot.startTime || slot.time || '';
    const isTime = value => /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(value);
    function schedule() {
        const list=el('schedule'),rows=read('roomTimetableData',[]);list.replaceChildren();
        if(!rows.length) list.textContent='Your schedule is empty.';
        rows.forEach((slot,i) => {
            const complete=slot.doneOn===dayKey(new Date()), start=scheduleStart(slot);
            const details=document.createElement('div');details.className='schedule-entry';
            const name=document.createElement('strong');name.textContent=slot.task||slot.subject||'Study task';
            const info=document.createElement('small');
            const range=[start,slot.endTime].filter(Boolean).join(' – ');
            info.textContent=[slot.task?slot.subject:'',range].filter(Boolean).join(' · ');
            details.append(name,info);
            line(list,details,[button(complete?'Undo':'Done today',()=>{
                const slots=read('roomTimetableData',[]);if(!slots[i])return;
                slots[i].doneOn=complete?'':dayKey(new Date());write('roomTimetableData',slots);schedule();
            }),button('Remove',()=>remove('roomTimetableData',i,schedule))]);
        });
    }
    el('scheduleForm').onsubmit=e=>{
        e.preventDefault();
        const rows=read('roomTimetableData',[]),task=el('task').value.trim(),subject=el('taskSubject').value.trim();
        const startTime=el('taskTime').value,endTime=el('taskEndTime').value;
        if(!task||!subject||!isTime(startTime)||!isTime(endTime)){
            el('scheduleStatus').textContent='Enter the task, subject, start time and end time.';return;
        }
        if(endTime<=startTime){el('scheduleStatus').textContent='End time must be after start time.';el('taskEndTime').focus();return;}
        if(rows.some(slot=>scheduleStart(slot)===startTime)){
            el('scheduleStatus').textContent='A task already starts at that time.';el('taskTime').focus();return;
        }
        rows.push({task,subject,startTime,endTime,time:startTime});
        rows.sort((a,b)=>scheduleStart(a).localeCompare(scheduleStart(b)));write('roomTimetableData',rows);
        e.target.reset();el('scheduleStatus').textContent='Added to your daily schedule.';schedule();
    };
    let audio,repeat,lastCheck=Date.now()-1000,lastDay='';
    async function unlock() {
        try {audio ||= new (window.AudioContext || window.webkitAudioContext)();await audio.resume();} catch {el('alarmStatus').textContent='Sound unavailable on this browser.';}
    }
    function beep() {
        if(audio?.state!=='running') return;
        const osc=audio.createOscillator(), gain=audio.createGain();osc.frequency.value=740;osc.connect(gain);gain.connect(audio.destination);
        gain.gain.setValueAtTime(.15,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.35);osc.start();osc.stop(audio.currentTime+.36);
    }
    el('enableSound').onclick=async()=>{await unlock();beep();};
    function alarms(){
        const list=el('alarms'),rows=read('roomSavedAlarmsStack',[]);list.replaceChildren();
        if(!rows.length)list.textContent='No alarms set.';
        rows.forEach((time,i)=>line(list,time,[button('Remove',()=>remove('roomSavedAlarmsStack',i,alarms))]));
    }
    el('alarmForm').onsubmit=e=>{
        e.preventDefault();unlock();const time=el('alarmTime').value, rows=read('roomSavedAlarmsStack',[]);
        if(rows.includes(time)){el('alarmStatus').textContent='This alarm already exists.';return;}
        rows.push(time);write('roomSavedAlarmsStack',rows.sort());el('alarmStatus').textContent='Daily alarm saved.';e.target.reset();alarms();
    };
    function tick(){
        const now=new Date(),day=dayKey(now);
        if(lastDay!==day){schedule();lastDay=day;}
        const fired=read('roomAlarmLastDay',{}),due=[];
        for(const time of read('roomSavedAlarmsStack',[])){
            const [h,m]=time.split(':').map(Number), target=new Date(now).setHours(h,m,0,0);
            if(fired[time]!==day && target<=+now && (target>lastCheck || +now-target<60000) && +now-target<300000){fired[time]=day;due.push(time);}
        }
        lastCheck=+now;
        if(due.length){write('roomAlarmLastDay',fired);el('ringTime').textContent=due.join(', ');if(!el('ring').open)el('ring').showModal();beep();clearInterval(repeat);repeat=setInterval(beep,900);}
    }
    el('dismiss').onclick=()=>el('ring').close();el('ring').onclose=()=>clearInterval(repeat);
    window.addEventListener('storage',()=>{shelves();alarms();schedule();});
    window.addEventListener('pageshow',shelves); document.addEventListener('visibilitychange',tick);
    alarms();shelves();tick();setInterval(tick,1000);
})();
