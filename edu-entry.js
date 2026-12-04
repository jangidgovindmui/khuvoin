(() => {
    const root=document.documentElement;
    root.style.visibility='hidden';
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
            const [{default:config},app,sdk]=await Promise.all([
                import('./edu-auth-config.js'),
                import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
                import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js')
            ]);
            const client=app.getApps().length?app.getApp():app.initializeApp(config);
            const auth=sdk.getAuth(client);
            await auth.authStateReady();
            clearTimeout(timer);
            const user=auth.currentUser;
            if(!user||!(user.emailVerified||user.providerData.some(p=>p.providerId==='google.com'))){redirect();return}
            root.style.visibility='';
        }catch{clearTimeout(timer);redirect()}
    })();
})();
