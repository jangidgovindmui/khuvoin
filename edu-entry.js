(() => {
    const root=document.documentElement;
    root.style.visibility='hidden';
    const reveal=()=>{
        const loader=document.getElementById('edu-loading');
        if(loader)loader.hidden=true;
        root.style.visibility='';
    };
    const account=new URL('./account.html',location.href);
    account.searchParams.set('from','home');
    if(location.hash==='#subjects')account.searchParams.set('next','subjects');
    const redirect=()=>location.replace(account.href);
    const timer=setTimeout(redirect,12000);
    (async()=>{
        try{
            const params=new URLSearchParams(location.search);
            try{sessionStorage.removeItem('meduworld.entry')}catch{}
            if(params.has('entry')){
                params.delete('entry');
                history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);
            }
            const [{default:config},app,sdk,firestore,{readLearner},{checkAccountAccess,accountServiceAvailable}]=await Promise.all([
                import('./edu-auth-config.js'),
                import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
                import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),
                import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js'),
                import('./edu-profile.mjs'),
                import('./edu-account-access.mjs')
            ]);
            const client=app.getApps().length?app.getApp():app.initializeApp(config);
            const auth=sdk.getAuth(client);
            await auth.authStateReady();
            const user=auth.currentUser;
            if(!user||!(user.emailVerified||user.providerData.some(p=>p.providerId==='google.com'))){clearTimeout(timer);redirect();return}
            const offlineReader=location.pathname.endsWith('/downloads.html') ||
                (location.pathname.endsWith('/materials.html')&&params.has('download'));
            if(offlineReader&&!navigator.onLine){clearTimeout(timer);reveal();return}
            if(!await checkAccountAccess(user)){
                clearTimeout(timer);await sdk.signOut(auth);account.searchParams.set('reason','session-ended');redirect();return;
            }
            const saved=await readLearner(firestore,firestore.getFirestore(client),user.uid);
            clearTimeout(timer);
            if(!saved.profile){account.searchParams.set('view','profile');redirect();return}
            const isFolio=location.pathname.endsWith('/folio-app.html');
            const inStandalone=window.matchMedia?.('(display-mode: standalone)')?.matches===true||navigator.standalone===true;
            if(isFolio&&!inStandalone){location.replace(new URL('./index.html',location.href).href);return;}
            if(inStandalone&&!isFolio&&(location.pathname==='/'||location.pathname==='/index.html')&&
                (await import('./edu-folio-mode.mjs')).useFolioAtRoot(location.href,true)){
                location.replace(new URL('./folio-app.html',location.href).href);return;
            }
            const academic={};
            for(const k of ['kind','board','university','institution','grade','course','semester','year','exam'])
                if(saved.profile[k]!=null)academic[k]=saved.profile[k];
            if(isFolio){
                const command={
                    own:()=>auth.currentUser?.uid===user.uid?{profile:saved.profile,email:user.email||'',photoURL:user.photoURL||''}:null,
                    signOut:async()=>{await sdk.signOut(auth);}
                };
                window.eduFolioSession=Object.freeze(command);
            }
            window.eduProfile=Object.freeze(academic);
            window.dispatchEvent(new CustomEvent('edu:profile',{detail:window.eduProfile}));
            reveal();
            void import('./edu-usage-settings.mjs').then(m=>m.mountUsageSettings(user,window.eduProfile)).catch(()=>{});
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
        }catch{clearTimeout(timer);account.searchParams.set('view','profile');redirect()}
    })();
})();
