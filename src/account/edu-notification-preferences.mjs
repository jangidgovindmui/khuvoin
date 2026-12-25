export const noticeTypes=Object.freeze([
 ['exam','Exam alerts'],['notes','New study material'],['announcement','Announcements']
]);
const aliases=Object.freeze({exam:'exam',exams:'exam','exam-alert':'exam','exam-alerts':'exam',notes:'notes',material:'notes','new-notes':'notes','new-material':'notes',announcement:'announcement',announcements:'announcement',general:'announcement'});
export function noticeType(raw){
 const value=typeof raw==='string'?raw.trim().toLowerCase().replace(/[\s_]+/g,'-'):'';
 return Object.hasOwn(aliases,value)?aliases[value]:'announcement';
}
const preferencesKey=scope=>'m-eduworld:notice-preferences:v1:'+encodeURIComponent(scope);
function clean(raw){
 return Object.fromEntries(noticeTypes.map(([name])=>[name,raw?.[name]!==false]));
}
export function loadNoticePreferences(scope,getStorage=()=>window.localStorage){
 try{return clean(JSON.parse(getStorage().getItem(preferencesKey(scope))));}catch{return clean(null);}
}
export function saveNoticePreferences(scope,data,getStorage=()=>window.localStorage){
 try{getStorage().setItem(preferencesKey(scope),JSON.stringify(clean(data)));return true;}catch{return false;}
}
export function visibleNotices(notices,preferences){
 return (Array.isArray(notices)?notices:[]).filter(n=>n&&preferences?.[noticeType(n.category)]!==false);
}

const readKey=scope=>'m-eduworld:notice-read:v1:'+encodeURIComponent(scope);
export function noticeReadId(n){
 if(n.id)return 'id:'+n.id;
 let hash=2166136261;
 for(const c of JSON.stringify([n.title,n.text,n.href,n.updatedAt]))hash=Math.imul(hash^c.codePointAt(0),16777619);
 return 'notice:'+(hash>>>0).toString(36);
}
export function loadNoticeReads(scope,getStorage=()=>window.localStorage){
 try{const rows=JSON.parse(getStorage().getItem(readKey(scope)));return new Set(Array.isArray(rows)?rows.filter(x=>typeof x==='string'&&x.length<=230).slice(-500):[]);}catch{return new Set();}
}
export function saveNoticeReads(scope,ids,getStorage=()=>window.localStorage){
 try{getStorage().setItem(readKey(scope),JSON.stringify([...ids].slice(-500)));return true;}catch{return false;}
}
