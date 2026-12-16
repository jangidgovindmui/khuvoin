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
