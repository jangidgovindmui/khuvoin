(() => {
    const params=new URLSearchParams(location.search);
    const guest=params.get('entry')==='guest';
    if(guest){
        try{
            sessionStorage.setItem('meduworld.entry','guest');
            params.delete('entry');
            history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);
        }catch{}
        return;
    }
    try{if(sessionStorage.getItem('meduworld.entry'))return}catch{}
    const account=new URL('account.html',location.href);
    // The homepage is a welcome screen, not an authorization gate for the public catalog.
    if(location.hash==='#subjects')account.searchParams.set('next','subjects');
    location.replace(account.href);
})();
