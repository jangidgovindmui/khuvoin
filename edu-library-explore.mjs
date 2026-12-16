import {nationalRoster} from './edu-national-directory.mjs';
import {rajasthanRoster} from './edu-rajasthan-directory.mjs?v=179';
const headings={university:'Universities',board:'School Boards',exam:'Government Exams',book:'Books'};
const fold=v=>String(v??'').normalize('NFKC').toLocaleLowerCase('en-IN').trim();
const licensedPhotoFiles={
 'suresh gyan vihar university':'sgvu-main-campus-2017.jpg',
 'birla institute of technology and science, pilani':'bits-pilani-2020.jpg',
 'jagannath university':'jagannath-jaipur-entrance.jpg',
 'niit university':'niit-campus.jpg'
};
export function universityIdentity(name){
 const file=licensedPhotoFiles[fold(name)];
 return file?{photo:'./assets/university-identity/'+file,photoAlt:name+' campus',kind:'university'}:null;
}
export const exploreHeading=area=>Object.hasOwn(headings,area)?headings[area]:'';
export const searchLabel=area=>({university:'Search University',board:'Search School Board',exam:'Search Government Exam',book:'Search Books'})[area]||'Search';
const directory=new Map([...rajasthanRoster,...nationalRoster].map(r=>[fold(r.name),r]));
const featured=[
 'University of Rajasthan','Maharshi Dayanand Saraswati University','University of Kota',
 'University of Delhi','Banaras Hindu University','Jawaharlal Nehru University',
 'University of Madras','University of Hyderabad'
];
const featuredKeys=new Set(featured.map(fold));
export const universityIsFeatured=name=>featuredKeys.has(fold(name));
export function universityData(name){return directory.get(fold(name))||null;}
export function universityEntries(known){
 const rows=new Map(directory);
 for(const name of known)if(!rows.has(fold(name)))rows.set(fold(name),{name,state:''});
 const values=[...rows.values()];
 const alphabetical=(x,y)=>x.name.localeCompare(y.name,'en-IN');
 return [
  ...featured.map(name=>rows.get(fold(name))).filter(Boolean),
  ...values.filter(r=>r.state==='Rajasthan'&&!featuredKeys.has(fold(r.name))).sort(alphabetical),
  ...values.filter(r=>r.state!=='Rajasthan'&&!featuredKeys.has(fold(r.name))).sort(alphabetical),
 ];
}
export function exploreDirectory(area,names){
 return area==='university'?universityEntries(names).map(r=>r.name):names;
}
export function universityInitials(name){
 const parts=String(name).replace(/[^\p{L}\p{N}]+/gu,' ').trim().split(/\s+/)
  .filter(w=>!['of','the','and','to','in','for','deemed','be'].includes(w.toLowerCase()));
 const initials=parts.length===1?parts[0]?.slice(0,3):parts.slice(0,4).map(w=>w[0]).join('');
 return (initials||'U').toUpperCase();
}
export function matchesOrg(area,name,query){
 const hint=area==='university'?universityData(name):null,words=fold(query).split(/\s+/).filter(Boolean);
 const haystack=fold([name,hint?.city,hint?.state,hint?.type,hint?.aliases].flat().filter(Boolean).join(' ')+(fold(name)==='university of rajasthan'?' UniRaj Rajasthan UOR':''));
 return words.every(word=>haystack.includes(word));
}
export function searchBooks(rows,query){
 const terms=fold(query).split(/\s+/).filter(Boolean);
 return rows.filter(r=>terms.every(term=>fold(r.title).includes(term)));
}
export function exploreParent(search){
 const q=new URLSearchParams(search),area=q.get('area');
 if(!exploreHeading(area))return '#library';
 if(area==='university'&&q.get('variant')&&!q.get('type')&&!q.get('subject')){
  q.delete('variant');q.delete('period');return '#library?'+q;
 }
 const path={university:['subject','period','variant','course','university'],board:['subject','grade','board'],exam:['subject','stage','exam'],book:['book']}[area];
 const key=['type',...path].find(k=>q.has(k));
 if(!key)return '#library';
 q.delete(key);
 return '#library?'+q;
}
