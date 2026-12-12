export function standalone() {
    return globalThis.matchMedia?.('(display-mode: standalone)')?.matches===true || globalThis.navigator?.standalone===true;
}
export function useFolioAtRoot(url,isStandalone) {
    if(!isStandalone) return false;
    const u=new URL(url);
    return (u.pathname==='/'||u.pathname==='/index.html')&&!u.hash&&!u.search;
}
export function afterAccount(url,isStandalone) {
    const u=new URL(url);
    if(!isStandalone||u.searchParams.get('next')||u.searchParams.get('from')==='admin')return '';
    return u.searchParams.get('return')==='folio-profile'?'./folio-app.html#profile':'./folio-app.html';
}
