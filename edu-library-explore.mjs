import {nationalRoster} from './edu-national-directory.mjs';
import {rajasthanRoster} from './edu-rajasthan-directory.mjs?v=179';
const headings={university:'Universities',board:'School Boards',exam:'Government Exams',book:'Books'};
const fold=v=>String(v??'').normalize('NFKC').toLocaleLowerCase('en-IN').trim();
const licensedPhotoFiles={
 'indira gandhi national open university':'ignou-gate-2006.webp',
 'national law university, jodhpur':'nlu-jodhpur-2013.webp',
 'the lnm institute of information technology':'lnmiit-jaipur-2018.webp',
 'jk lakshmipat university':'jklu-engineering-2025.webp',
 'poornima university':'poornima-admin-2013.webp',
 'university of engineering and management, jaipur':'uem-jaipur-2012.webp',
 'vivekananda global university':'vgu-campus-statue.webp',
 'central university of rajasthan':'curaj-campus-2015.webp',

 'aligarh muslim university':'amu-gate.webp',
 'university of mumbai':'mumbai-fort.webp',
 'panjab university':'panjab-gandhi-bhawan.webp',
 'university of calcutta':'calcutta-alipore.webp',
 'jadavpur university':'jadavpur-arts.webp',
 'osmania university':'osmania-arts.webp',
 'university of allahabad':'allahabad-senate.webp',
 'north-eastern hill university':'nehu-mawlai.webp',
 'university of rajasthan':'../uniraj-gate.webp',
 'university of delhi':'du-campus.jpg',
 'banaras hindu university':'bhu-campus.jpg',
 'jamia millia islamia':'jamia-campus.jpg',
 'jawaharlal nehru university':'jnu-campus.jpg',
 'university of madras':'madras-campus.jpg',
 'university of hyderabad':'hyderabad-campus.jpg',
 'suresh gyan vihar university':'sgvu-main-campus-2017.jpg',
 'birla institute of technology and science, pilani':'bits-pilani-2020.jpg',
 'jagannath university':'jagannath-jaipur-entrance.jpg',
 'niit university':'niit-campus.jpg'
};
const campusPhotoDescriptions={
 'indira gandhi national open university':'Archival view of the New Delhi campus gate (uploaded 2006)',
 'national law university, jodhpur':'Archival campus view in Jodhpur (2013)',
 'the lnm institute of information technology':'Archival campus view in Jaipur (2018)',
 'jk lakshmipat university':'Institute of Engineering on the Jaipur campus (2025)',
 'poornima university':'Archival photo of the Poornima University Administration Block (2013)',
 'university of engineering and management, jaipur':'Archival photo of the UEM Jaipur campus (2012)',
 'vivekananda global university':'Swami Vivekananda statue on the Jaipur campus',
 'central university of rajasthan':'Archival campus photo: semi-permanent buildings 2–4 (2015)',
};
export function universityIdentity(name){
 const key=fold(name),file=licensedPhotoFiles[key];
 return file?{photo:file.startsWith('../')?'./assets/'+file.slice(3):'./assets/university-identity/'+file,photoAlt:campusPhotoDescriptions[key]||name+' campus',kind:'university',caption:campusPhotoDescriptions[key]||''}:null;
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
