const defaults=Object.freeze({resume:true,zoom:'fit',pageMode:'vertical'});
const zoomOptions=new Set(['fit','75','100','125','150']);
const maxPositions=150;
const settingsKey=scope=>'m-eduworld:reading-preferences:v1:'+encodeURIComponent(String(scope??''));
const positionKey=scope=>'m-eduworld:reading-positions:v1:'+encodeURIComponent(String(scope??''));
function read(key){
 try{return JSON.parse(globalThis.localStorage.getItem(key));}catch{return null;}
}
function write(key,value){
 try{globalThis.localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}
}
export function loadReadingPreferences(scope=''){
 const value=read(settingsKey(scope));
 return {resume:typeof value?.resume==='boolean'?value.resume:defaults.resume,zoom:zoomOptions.has(value?.zoom)?value.zoom:defaults.zoom,pageMode:value?.pageMode==='horizontal'?'horizontal':defaults.pageMode};
}
export function saveReadingPreferences(scope,prefs){
 const previous=loadReadingPreferences(scope);
 const resume=typeof prefs?.resume==='boolean'?prefs.resume:previous.resume;
 const zoom=zoomOptions.has(prefs?.zoom)?prefs.zoom:previous.zoom;
 const pageMode=['horizontal','vertical'].includes(prefs?.pageMode)?prefs.pageMode:previous.pageMode;
 return write(settingsKey(scope),{resume,zoom,pageMode});
}
export function readingZoom(zoom){
 return zoomOptions.has(zoom)&&zoom!=='fit'?Number(zoom)/100:1;
}
const validPage=page=>Number.isSafeInteger(page)&&page>0;
const validId=id=>typeof id==='string'&&id.length>0&&id.length<=512;
function positions(key){
 const values=read(key);
 return Array.isArray(values)?values.filter(row=>Array.isArray(row)&&validId(row[0])&&validPage(row[1])):[];
}
export function loadReadingPosition(scope,id){
 if(!validId(id))return 1;
 return positions(positionKey(scope)).find(row=>row[0]===id)?.[1]??1;
}
export function saveReadingPosition(scope,id,page){
 if(!validId(id)||!validPage(page))return false;
 const key=positionKey(scope);
 const list=positions(key).filter(row=>row[0]!==id);
 list.unshift([id,page]);
 return write(key,list.slice(0,maxPositions));
}
