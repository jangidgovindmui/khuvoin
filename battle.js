(() => {
    const el = id => document.getElementById(id);
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const firebaseBase = 'https://www.gstatic.com/firebasejs/11.10.0/';
    let profileName = 'Student', profileVersion = 0, profileReady, starting = false;
    function publicName(raw) {
        if (typeof raw !== 'string') return '';
        const name = raw.replace(/\s+/g,' ').trim();
        if (!name || /[^\s@]+@[^\s@]+/.test(name)) return '';
        return [...name].slice(0,30).join('').trim();
    }
    function loadProfileName() {
        const version = ++profileVersion;
        let deadline;
        const show = name => {
            if (version !== profileVersion) return;
            profileName = name || 'Student';
            el('battle-profile-name').textContent = profileName;
        };
        const resolve = (async () => {
            const [{default:config}, app, authSdk] = await Promise.all([
                import('./edu-auth-config.js'), import(firebaseBase+'firebase-app.js'), import(firebaseBase+'firebase-auth.js')
            ]);
            const client = app.getApps().length ? app.getApp() : app.initializeApp(config);
            const auth = authSdk.getAuth(client);
            await auth.authStateReady();
            const user = auth.currentUser;
            if (!user) return;
            const uid = user.uid, cacheKey = 'medu.math-profile.'+uid;
            const authName = publicName(user.displayName);
            let savedName;
            try { savedName=publicName(localStorage.getItem(cacheKey)); } catch {}
            show(savedName || authName);
            if (navigator.onLine === false) return;
            const dbSdk = await import(firebaseBase+'firebase-firestore.js');
            const snapshot = await dbSdk.getDoc(dbSdk.doc(dbSdk.getFirestore(client),'students',uid));
            if (auth.currentUser?.uid !== uid || version !== profileVersion) return;
            const chosen = publicName(snapshot.exists() ? snapshot.data().displayName : '');
            try {
                if (chosen) localStorage.setItem(cacheKey,chosen);
                else localStorage.removeItem(cacheKey);
            } catch {}
            show(chosen || authName);
        })().catch(() => {});
        const limit = new Promise(resolve => { deadline = setTimeout(resolve,3200); });
        profileReady = Promise.race([resolve,limit]).finally(() => {
            clearTimeout(deadline);
            if (version === profileVersion) show(profileName);
        });
    }
    loadProfileName();
    const initials = ['AK','RJ','MS','PV','KR','AS','VG','NJ','SK','AD','RG','TS'];
    for (const text of [...initials,...initials]) {
        const icon=document.createElement('span');icon.className='avatar';icon.textContent=text;el('avatars').append(icon);
    }
    let state='lobby', peer, channel, host=false, solo=false, player, rival;
    let scores=[0,0], round=0, solution, countdown, deadline, connectTimer, searchTimer, retirement;
    let speech, libraryPromise, ticket=0, customPad=false;
    const wire = data => { if(channel?.open) channel.send(data); };
    function screen(id) {
        for(const section of ['lobby','search','match','result']) el(section).hidden=section!==id;
        state=id;
    }
    function cleanup() {
        ticket++;
        clearInterval(countdown); clearTimeout(deadline); clearTimeout(connectTimer); clearTimeout(searchTimer);clearTimeout(retirement);
        stopVoice();const old=peer;peer=null;channel=null;old?.destroy();
    }
    function saveScore() {
        const score=scores[host||solo?0:1];
        if(!score)return;
        const board=JSON.parse(localStorage.getItem('math_battle_scores')||'[]');
        const old=board.find(entry=>entry.name===player);
        if(old)old.score=Math.max(old.score,score);
        else board.push({name:player,score,date:new Date().toLocaleDateString()});
        localStorage.setItem('math_battle_scores',JSON.stringify(board.sort((a,b)=>b.score-a.score).slice(0,10)));
    }
    function finish(text) {
        if(state==='match')saveScore();
        screen('result');el('outcome').textContent=text;
        clearInterval(countdown);clearTimeout(deadline);stopVoice();
        // Allow reliable leave and final-score messages to flush before closing the channel.
        retirement=setTimeout(cleanup,400);
    }
    function prepare(offline) {
        cleanup();solo=offline;host=offline;round=0;scores=[0,0];rival='';
        player=profileName;el('round').hidden=true;
        el('feedback').textContent='';el('answer').value='';el('pad').hidden=true;customPad=false;
        el('answer').readOnly=false;el('answer').inputMode='numeric';el('padToggle').setAttribute('aria-expanded','false');
    }
    function ownScore() {return host||solo?0:1;}
    function updateScore() {
        const i=ownScore();
        el('score').textContent=solo?'Practice · '+scores[0]+' points':player+' '+scores[i]+' · '+rival+' '+scores[1-i];
    }
    function displayRound(prompt) {
        el('round').hidden=false;el('countdown').textContent='';
        el('question').textContent=prompt;el('feedback').textContent='';el('answer').value='';
        updateScore();if(!customPad)el('answer').focus({preventScroll:true});
    }
    function nextRound() {
        if(state!=='match')return;
        clearTimeout(deadline);
        let a=2+Math.floor(Math.random()*13),b=2+Math.floor(Math.random()*11);
        const op=['+','−','×'][Math.floor(Math.random()*3)];
        if(op==='−'&&a<b)[a,b]=[b,a];
        solution=op==='+'?a+b:op==='−'?a-b:a*b;
        const prompt=a+' '+op+' '+b;round++;
        displayRound(prompt);wire({kind:'question',round,prompt,scores});
        if(!solo)deadline=setTimeout(nextRound,20000);
    }
    function beginCountdown() {
        clearTimeout(searchTimer);clearTimeout(connectTimer);screen('match');
        for (const [id,name] of [['you',player],['them',rival]]) {
            el(id).textContent=name;
            el(id).dataset.initials=name.split(/\s+/).map(word=>word[0]).slice(0,2).join('').toUpperCase();
        }
        el('them').parentElement.hidden=false;
        let left=3;
        el('countdown').textContent='Match starts in 3 seconds';
        countdown=setInterval(()=>{
            left--;if(left>0)el('countdown').textContent='Match starts in '+left+'…';
            else {clearInterval(countdown);if(host)nextRound();}
        },1000);
    }
    function grade(value,id,index) {
        if(state!=='match'||id!==round||!round||Number(value)!==solution)return false;
        scores[index]+=10;
        if(!solo && scores[index]>=50) {
            wire({kind:'finished',winner:index,scores});
            finish(index===ownScore()?'You win!':rival+' wins.');
        } else nextRound();
        return true;
    }
    function submit(value) {
        if(state!=='match'||el('round').hidden||!/^\d{1,5}$/.test(value))return;
        if(!host&&!solo){wire({kind:'answer',round,value});el('feedback').textContent='Answer sent';}
        else if(!grade(value,round,0))el('feedback').textContent='Try again';
        el('answer').value='';
    }
    el('answerForm').onsubmit=e=>{e.preventDefault();submit(el('answer').value);};
    function retrySlot(slot) {
        if(state!=='search')return;
        clearTimeout(connectTimer);const old=peer;peer=null;channel=null;old?.destroy();
        connectTimer=setTimeout(()=>claimSlot(slot),180+Math.random()*220);
    }
    function attach(conn,slot) {
        const current=peer;channel=conn;
        const active=()=>peer===current && channel===conn;
        connectTimer=setTimeout(()=>{if(active()&&state==='search')retrySlot(slot+1);},9000);
        conn.on('open',()=>{if(active()&&!host)wire({kind:'hello',name:player});});
        conn.on('data',m=>{
            if(!active()||!m||typeof m!=='object')return;
            if(state==='search'){
                if(m.kind==='busy'){retrySlot(slot+1);return;}
                if((host&&m.kind==='hello')||(!host&&m.kind==='matched')){
                    rival=String(m.name||'Player').slice(0,30);
                    if(host)wire({kind:'matched',name:player});
                    beginCountdown();
                }
                return;
            }
            if(state!=='match')return;
            if(m.kind==='left'){finish(rival+' left the game. You win!');return;}
            if(host && m.kind==='answer' && m.round===round && /^\d{1,5}$/.test(m.value)){
                if(!grade(m.value,m.round,1))wire({kind:'wrong',round});
            }
            if(!host&&m.kind==='wrong'&&m.round===round)el('feedback').textContent='Try again';
            if(!host&&m.kind==='question'&&Number.isInteger(m.round)&&m.round>round&&Array.isArray(m.scores)){
                clearInterval(countdown);round=m.round;scores=m.scores;displayRound(String(m.prompt).slice(0,40));
            }
            if(!host&&m.kind==='finished'&&Array.isArray(m.scores)){scores=m.scores;finish(m.winner===1?'You win!':rival+' wins.');}
        });
        const lost=()=>{
            if(!active())return;
            if(state==='match')finish(navigator.onLine ? rival+' disconnected. You win!' : 'Connection lost. Match ended.');
            else if(state==='search')retrySlot(slot+1);
        };
        conn.on('close',lost);conn.on('error',lost);
    }
    function claimSlot(slot) {
        if(state!=='search')return;
        const room='meduworld-battle-v2-'+(slot%32);
        host=true;const waiting=new Peer(room);peer=waiting;
        waiting.on('connection',conn=>{
            if(peer!==waiting)return;
            if(channel||state!=='search'){conn.on('open',()=>{conn.send({kind:'busy'});setTimeout(()=>conn.close(),300);});return;}
            attach(conn,slot);
        });
        waiting.on('error',error=>{
            if(peer!==waiting||state!=='search')return;
            if(error.type!=='unavailable-id'){finish('Matchmaking unavailable. Try again or play offline.');return;}
            peer=null;waiting.destroy();host=false;
            const guest=new Peer();peer=guest;
            guest.on('open',()=>{if(peer===guest)attach(guest.connect(room,{reliable:true}),slot);});
            guest.on('error',()=>{if(peer===guest&&state==='search')retrySlot(slot+1);});
        });
    }
    async function online() {
        prepare(false);screen('search');const id=ticket;
        searchTimer=setTimeout(()=>{if(state==='search')finish('No opponent found. Try again.');},90000);
        try {
            if(!navigator.onLine)throw Error();
            if(!window.Peer){
                libraryPromise ||= new Promise((resolve,reject)=>{
                    const tag=document.createElement('script');tag.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
                    tag.onload=resolve;tag.onerror=()=>{libraryPromise=null;reject(Error());};document.head.append(tag);
                });
                await libraryPromise;
            }
            if(id===ticket&&state==='search')claimSlot(0);
        }catch{if(id===ticket&&state==='search')finish('Online matchmaking unavailable. Try offline practice.');}
    }
    function startWithProfile(start) {
        return async () => {
            if (state !== 'lobby' || starting) return;
            starting = true;
            el('online').disabled = el('offline').disabled = true;
            const id = ticket;
            try {
                await profileReady;
                if (state === 'lobby' && id === ticket) return start();
            } finally {
                starting = false;
                el('online').disabled = el('offline').disabled = false;
            }
        };
    }
    el('online').onclick=startWithProfile(online);
    el('offline').onclick=startWithProfile(()=>{
        prepare(true);screen('match');el('them').parentElement.hidden=true;nextRound();
    });
    el('cancel').onclick=el('again').onclick=()=>{cleanup();screen('lobby');};
    el('leave').onclick=()=>{wire({kind:'left'});finish(solo?'Practice finished · '+scores[0]+' points':'You left the game.');};
    window.addEventListener('pagehide',()=>{if(state==='match'){saveScore();wire({kind:'left'});}cleanup();});
    window.addEventListener('pageshow',e=>{if(e.persisted){screen('lobby');profileName='Student';loadProfileName();}});
    el('padToggle').onclick=()=>{
        customPad=!customPad;el('pad').hidden=!customPad;el('answer').readOnly=customPad;
        el('padToggle').setAttribute('aria-expanded',String(customPad));
        if(customPad)el('answer').blur();else el('answer').focus();
    };
    for(const key of ['1','2','3','4','5','6','7','8','9','⌫','0','Enter']){
        const button=document.createElement('button');button.textContent=key;button.onclick=()=>{
            if(key==='Enter')submit(el('answer').value);
            else if(key==='⌫')el('answer').value=el('answer').value.slice(0,-1);
            else if(el('answer').value.length<5)el('answer').value+=key;
        };el('pad').append(button);
    }
    function stopVoice(){if(speech){speech.onend=null;speech.abort();speech=null;}el('voice').textContent='🎙 Speak answer';}
    const words='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
    const tens='zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
    function spokenNumber(raw){
        const text=raw.toLowerCase().trim().replace(/[.,!?]$/,'').replace(/-/g,' ');
        if(/^\d{1,5}$/.test(text))return text;
        let total=0;
        for(const token of text.split(/\s+/)){
            if(words.includes(token))total+=words.indexOf(token);
            else if(tens.includes(token))total+=10*tens.indexOf(token);
            else if(token==='hundred')total*=100;
            else if(token!=='and')return null;
        }
        return String(total);
    }
    el('voice').disabled=!Recognition;
    if(!Recognition)el('voice').textContent='Voice unavailable';
    el('voice').onclick=()=>{
        if(speech){stopVoice();return;}
        const rec=new Recognition();speech=rec;rec.lang='en-IN';rec.continuous=true;rec.interimResults=false;
        el('voice').textContent='Stop microphone';
        rec.onresult=e=>{
            for(let i=e.resultIndex;i<e.results.length;i++){
                if(!e.results[i].isFinal)continue;
                const n=spokenNumber(e.results[i][0].transcript);
                if(n!==null)submit(n);else el('feedback').textContent='Say a number in English.';
            }
        };
        rec.onerror=e=>{el('feedback').textContent=e.error==='not-allowed'?'Microphone permission denied. Use the keypad.':'Voice unavailable. Tap to retry.';stopVoice();};
        rec.onend=()=>{if(speech===rec){speech=null;el('voice').textContent='🎙 Speak answer';}};
        try{rec.start();}catch{stopVoice();}
    };
})();
