(() => {
    const root=document.documentElement;
    const atHome=['/','/index.html'].includes(location.pathname);
    const installed=window.matchMedia?.('(display-mode: standalone)')?.matches===true || navigator.standalone===true;
    const publicHome=atHome&&!installed&&!location.hash;
    const boot=root.dataset.eduBoot==='splash';
    const animated=boot&&root.dataset.eduIntro!=='static';
    const started=Number.isFinite(window.eduBootStarted)?window.eduBootStarted:performance.now();
    const settle=fn=>{
        const remaining=animated?4800-(performance.now()-started):0;
        if(remaining>0)setTimeout(fn,remaining);else fn();
    };
    if(!publicHome&&!boot)root.style.visibility='hidden';
    const signedOut=()=>{
        if(!publicHome){redirect();return}
        root.style.visibility='';
        if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
    };
    const reveal=()=>{
        const unmask=()=>{
            const landing=document.getElementById('edu-public-home');
            const shell=document.getElementById('edu-app-shell');
            if(landing&&shell){landing.hidden=true;shell.hidden=false;document.title='M EDUWORLD';}
        };
        const finish=()=>{
            const loader=document.getElementById('edu-loading');
            if(loader)loader.hidden=true;
            const legacy=document.getElementById('edu-legacy-loading');
            if(legacy)legacy.hidden=true;
            delete root.dataset.eduBoot;
            delete root.dataset.eduIntro;
            delete root.dataset.eduBootReady;
            root.style.visibility='';
        };
        if(!boot){unmask();finish();return;}
        const ready=()=>settle(()=>{
            unmask();
            finish();
        });
        if(window.eduFolioBootReady){ready();return;}
        const recovery=setTimeout(()=>{
            const note=document.getElementById('edu-boot-status'),retry=document.getElementById('edu-boot-retry');
            if(note)note.textContent='The classroom is taking longer to open.';
            if(retry){retry.hidden=false;retry.onclick=()=>location.reload();}
        },8000);
        window.addEventListener('edu:folio-ready',()=>{clearTimeout(recovery);ready();},{once:true});
    };
    const account=new URL('./account.html',location.href);
    account.searchParams.set('from','home');
    if(location.hash==='#subjects')account.searchParams.set('next','subjects');
    if(location.hash==='#rate-this-app')account.searchParams.set('next','review');
    const redirect=()=>settle(()=>location.replace(account.href));
    const timer=setTimeout(signedOut,12000);
    (async()=>{
        try{
            const params=new URLSearchParams(location.search);
            try{sessionStorage.removeItem('meduworld.entry')}catch{}
            if(params.has('entry')){
                params.delete('entry');
                history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);
            }
            const [{default:config},app,sdk,firestore,{readLearner,normalizeLearner,LEARNER_COLLECTION},{checkAccountAccess,accountServiceAvailable}]=await Promise.all([
                import('../account/edu-auth-config.js'),
                import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
                import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),
                import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js'),
                import('../account/edu-profile.mjs'),
                import('../account/edu-account-access.mjs')
            ]);
            const client=app.getApps().length?app.getApp():app.initializeApp(config);
            const auth=sdk.getAuth(client);
            await auth.authStateReady();
            const user=auth.currentUser;
            if(!user||!(user.emailVerified||user.providerData.some(p=>p.providerId==='google.com'))){clearTimeout(timer);signedOut();return}
            const offlineReader=location.pathname.endsWith('/downloads.html') ||
                (location.pathname.endsWith('/materials.html')&&params.has('download'));
            if(offlineReader&&!navigator.onLine){clearTimeout(timer);reveal();return}
            if(!await checkAccountAccess(user)){
                clearTimeout(timer);await sdk.signOut(auth);account.searchParams.set('reason','session-ended');redirect();return;
            }
            const db=firestore.getFirestore(client);
            const saved=await readLearner(firestore,db,user.uid);
            clearTimeout(timer);
            if(!saved.profile){account.searchParams.set('view','profile');redirect();return}
            const isFolio=location.pathname==='/'||['/index.html','/folio-app.html'].includes(location.pathname);
            if(isFolio&&location.hash==='#subjects')history.replaceState(null,'',location.pathname+location.search+'#classroom');
            if(isFolio&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
            const academic={};
            for(const k of ['kind','board','university','institution','grade','course','semester','year','exam'])
                if(saved.profile[k]!=null)academic[k]=saved.profile[k];
            if(isFolio){
                const command={
                    own:()=>auth.currentUser?.uid===user.uid?{uid:user.uid,profile:saved.profile,email:user.email||'',photoURL:user.photoURL||''}:null,
                    review:async(method,data)=>{
                        if(auth.currentUser?.uid!==user.uid)throw Error('Your session changed. Open the app again.');
                        const token=await user.getIdToken();
                        if(auth.currentUser?.uid!==user.uid)throw Error('Your session changed. Open the app again.');
                        const headers={Authorization:'Bearer '+token};
                        if(method==='POST')headers['Content-Type']='application/json';
                        const res=await fetch('https://meduworld-admin.marutytechs.workers.dev/app/reviews/mine',{
                            method,headers,body:method==='POST'?JSON.stringify({...data,source:'app-v1'}):undefined,
                            cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(18000)
                        });
                        const result=await res.json();
                        if(auth.currentUser?.uid!==user.uid)throw Error('Your session changed. Open the app again.');
                        if(!res.ok)throw Error(result.error||'Please try again.');
                        return result.mine;
                    },
                    updateProfile:async(next)=>{
                        const own=auth.currentUser;
                        if(own?.uid!==user.uid||!await checkAccountAccess(own))throw Error('Your session ended. Sign in again.');
                        const fields=normalizeLearner({...next,mobile:saved.profile.mobile,district:saved.profile.district});
                        const ref=firestore.doc(db,LEARNER_COLLECTION,user.uid);
                        const stored=await firestore.runTransaction(db,async tx=>{
                            const current=await tx.get(ref);
                            const record=current.exists()?normalizeLearner({...fields,mobile:current.data().mobile,district:current.data().district}):fields;
                            const createdAt=current.exists()?current.data().createdAt:firestore.serverTimestamp();
                            tx.set(ref,{...record,createdAt,updatedAt:firestore.serverTimestamp()},{merge:true});
                            return record;
                        });
                        saved.profile=stored;
                        window.eduProfile=Object.freeze(stored);
                        return true;
                    },
                    signOut:async()=>{await sdk.signOut(auth);}
                };
                window.eduFolioSession=Object.freeze(command);
            }
            window.eduProfile=Object.freeze(academic);
            window.dispatchEvent(new CustomEvent('edu:profile',{detail:window.eduProfile}));
            reveal();
            void import('../account/edu-usage-settings.mjs?v=privacy-1').then(m=>m.mountUsageSettings(user,window.eduProfile)).catch(()=>{});
            if(accountServiceAvailable){
                let checking=false;
                const enforce=async()=>{
                    if(checking||document.hidden||auth.currentUser?.uid!==user.uid)return;
                    checking=true;
                    try{
                        if(!await checkAccountAccess(user)){
                            document.documentElement.style.visibility='hidden';
                            await sdk.signOut(auth);account.searchParams.set('reason','session-ended');redirect();
                        }
                    }catch{} finally{checking=false}
                };
                document.addEventListener('visibilitychange',enforce);
                setInterval(enforce,120000);
            }
        }catch{clearTimeout(timer);if(publicHome){signedOut();return}account.searchParams.set('view','profile');redirect()}
    })();
})();
