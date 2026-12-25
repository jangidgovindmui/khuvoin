const keyOf=s=>JSON.stringify([s.name,s.variant||'']);
export function preferenceKey(path,account='preview'){
 return 'medu.classroom.preferences.v1:'+JSON.stringify([account,path.area,...Object.entries(path.fields).sort()]);
}
export function restorePreference(raw){
 try{const o=JSON.parse(raw);return {order:Array.isArray(o?.order)?o.order.filter(x=>typeof x==='string'):[],hidden:Array.isArray(o?.hidden)?o.hidden.filter(x=>typeof x==='string'):[]};}
 catch{return {order:[],hidden:[]};}
}
export function subjectPreferences(subjects,prefs){
 const order=new Map(prefs.order.map((key,index)=>[key,index])),hidden=new Set(prefs.hidden);
 return subjects.map(subject=>({subject,key:keyOf(subject),hidden:hidden.has(keyOf(subject))}))
  .sort((a,b)=>(order.get(a.key)??Infinity)-(order.get(b.key)??Infinity)||0);
}
export function changePreference(rows,key,action){
 if(action==='reset')return {order:[],hidden:[]};
 const copy=rows.map(row=>({...row})),i=copy.findIndex(row=>row.key===key);
 if(i>=0){
  if(action==='toggle')copy[i].hidden=!copy[i].hidden;
  const j=i+(action==='up'?-1:action==='down'?1:0);
  if(j>=0&&j<copy.length&&i!==j)[copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return {order:copy.map(row=>row.key),hidden:copy.filter(r=>r.hidden).map(r=>r.key)};
}
