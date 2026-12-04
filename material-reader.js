(() => {
  function urls(raw) {
    let u;
    try {u=new URL(raw)} catch{return null}
    if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
    let inline=null;
    if(u.hostname==='drive.google.com'){
      const id=/^\/file\/d\/([A-Za-z0-9_-]+)(?:\/(?:view|preview|edit))?\/?$/.exec(u.pathname)?.[1]||(['\/open','\/uc'].includes(u.pathname)?u.searchParams.get('id'):null);
      if(id&&/^[A-Za-z0-9_-]{10,200}$/.test(id)){
        const preview=new URL('https://drive.google.com/file/d/'+id+'/preview'),resource=u.searchParams.get('resourcekey');
        if(resource&&/^[A-Za-z0-9_-]{1,160}$/.test(resource))preview.searchParams.set('resourcekey',resource);
        inline=preview.href;
      }
    }
    return {original:u.href,inline};
  }
  let opener,last;
  function close(){
    const dialog=document.getElementById('material-reader'),f=document.getElementById('material-frame');
    if(f)f.src='about:blank';
    opener?.focus();opener=null;last=null;
    if(dialog?.open)dialog.close();
  }
  function open(item,button){
    const info=urls(item.link),dialog=document.getElementById('material-reader');
    if(!info?.inline||!dialog?.showModal)return false;
    opener=button;last=info.inline;
    document.getElementById('material-name').textContent=item.title;
    const iframe=document.getElementById('material-frame');iframe.title=item.title;iframe.src=last;
    document.getElementById('material-original').href=info.original;
    dialog.showModal();return true;
  }
  const dialog=document.getElementById('material-reader');
  dialog?.querySelector('button')?.addEventListener('click',close);
  dialog?.addEventListener('close',()=>{if(last)close()});
  window.eduMaterialReader={urls,open};
})();
