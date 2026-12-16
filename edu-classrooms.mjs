export const maxClassrooms=5, primaryClassroomId='primary';
export const classroomTypes=Object.freeze([
 ['college','University / College'],['school','School Boards'],
 ['entrance','GVT Entrance Exam Preparation'],['competitive','GVT Competitive Exam Preparation'],['books','Books']
]);
const allowed=['kind','university','course','semester','year','programme','board','grade','exam','examDivision'];
const clean=value=>typeof value==='string'?value.trim().slice(0,180):'';
export const classroomStoreKey=account=>'medu.classrooms.v1:'+JSON.stringify(String(account));
export function classroomPath(input){
 const path={};
 for(const field of allowed){
  if(['year','semester','grade'].includes(field)){
   const n=Number(input?.[field]);if(Number.isInteger(n)&&n>0&&n<=12)path[field]=n;
  }else{
   const text=clean(input?.[field]);if(text)path[field]=text;
  }
 }
 return path;
}
export function restoreClassrooms(raw){
 let data;try{data=JSON.parse(raw);}catch{}
 const rows=[],ids=new Set([primaryClassroomId]);
 for(const row of Array.isArray(data?.rows)?data.rows:[]){
  if(rows.length>=maxClassrooms-1)break;
  const id=clean(row?.id),name=clean(row?.name).slice(0,60),path=classroomPath(row?.path);
  if(!id||ids.has(id)||!name||!classroomComplete(path))continue;
  ids.add(id);rows.push({id,name,path});
 }
 return {rows,active:ids.has(data?.active)?data.active:primaryClassroomId};
}
export function classroomComplete(p){
 if(p?.kind==='college')return Boolean(p.university&&p.course&&(p.semester||p.year));
 if(p?.kind==='school')return Boolean(p.board&&p.grade);
 if(p?.kind==='exam')return Boolean(p.exam);
 if(p?.kind==='books')return true;
 return false;
}
export function addClassroom(state,row){
 if(state.rows.length>=maxClassrooms-1)return null;
 const next=restoreClassrooms(JSON.stringify({rows:[...state.rows,row],active:row.id}));
 return next.rows.length===state.rows.length+1?next:null;
}
export function removeClassroom(state,id){
 if(id===primaryClassroomId||!state.rows.some(row=>row.id===id))return null;
 return {rows:state.rows.filter(row=>row.id!==id),active:state.active===id?primaryClassroomId:state.active};
}
export const classroomAlphabet=Object.freeze(['#',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']);
export function classroomLetter(label){
 const first=String(label).trim().normalize('NFD').replace(/\p{Mark}/gu,'').charAt(0).toUpperCase();
 return /^[A-Z]$/.test(first)?first:'#';
}
