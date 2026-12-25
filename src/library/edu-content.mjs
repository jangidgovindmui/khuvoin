export const CONTENT_ORIGIN = 'https://meduworld-admin.marutytechs.workers.dev';
const cardKey = v => normal(v).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9_.:-]+/g,'-').replace(/(^[-:]+|[-:]+$)/g,'');
const areas = new Set(['university','board','exam','book']);
const words = (value,max=180) => typeof value === 'string' ? value.trim().slice(0,max) : '';
export const normal = value => words(String(value ?? '')).toLowerCase().replace(/\s+/g,' ');
const integer = (value,max) => {
  if (typeof value !== 'number' && (typeof value !== 'string' || !/^\d+$/.test(value))) return 0;
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 && n <= max ? n : 0;
};
export function webUrl(raw) {
  if (!words(raw, 3000) || raw.length > 3000) return '';
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' && !u.username && !u.password && !u.port ? u.href : '';
  } catch { return ''; }
}
export const isBSc = v => normal(v).replace(/[. ]/g,'') === 'bsc';
export const isUniRaj = v => ['university of rajasthan','rajasthan university','university of rajasthan, jaipur','uniraj','uor'].includes(normal(v));
export const normalizedBoard=(v)=>{
 const k=normal(v).replace(/[.,]/g,'').replace(/\s*\([^)]*\)\s*/g,' ');
 if(['cbse','central board of secondary education'].includes(k.trim()))return 'cbse';
 if(['rbse','bser','rajasthan board','rajasthan board of secondary education','board of secondary education rajasthan'].includes(k.trim()))return 'rbse';
 return k.trim();
};
const areaLabel = Object.freeze({university:'Universities', board:'Boards', exam:'Government Exams', book:'Books'});
export const labels = areaLabel;
function fromArray(value,max,map) {
  return Array.isArray(value) ? value.slice(0,max).map(record => record && typeof record === 'object' && map(record)).filter(Boolean) : [];
}
export function freePdf(raw) {
  const url = webUrl(raw);
  if (!url) return '';
  const u = new URL(url);
  return u.origin === CONTENT_ORIGIN && /^\/app\/content\/free\/[0-9a-z_-]{1,100}$/i.test(u.pathname) && !u.search && !u.hash ? u.href : '';
}
export function parseContent(data={}) {
  if (!data || typeof data !== 'object') data = {};
  return {
    notices:fromArray(data.notices,100,n=>{
      const title=words(n.title), text=words(n.text ?? n.body,1500);
      if (!title || !text) return;
      return {id:words(n.id),title,text,href:webUrl(n.href),updatedAt:words(n.updatedAt),category:words(n.category ?? n.notificationType ?? n.type,50)};
    }),
    ads:fromArray(data.ads,50,a=>{
      const title=words(a.title), mediaType=words(a.mediaType ?? a.type), mediaUrl=webUrl(a.mediaUrl);
      if (!title || !['image','video'].includes(mediaType) || !mediaUrl) return;
      return {id:words(a.id), title, mediaType, mediaUrl, linkUrl:webUrl(a.linkUrl ?? a.href), alt:words(a.alt)};
    }),
    cards:new Map(fromArray(data.cards,400,c=>{
      const key=cardKey(c.key), imageUrl=webUrl(c.imageUrl ?? c.backgroundUrl);
      if (!key || !imageUrl) return;
      return [key,imageUrl];
    })),
    catalog:fromArray(data.catalog,2000,r=>{
      const kind=words(r.kind ?? r.area), title=words(r.title), subject=words(r.subject);
      const university=words(r.university), course=words(r.course), board=words(r.board),
        grade=words(String(r.grade ?? '')), exam=words(r.exam), stage=words(r.stage);
      const semester=integer(r.semester,18), year=integer(r.year,12);
      const access=r.access==='paid'?'paid':r.access==='free'?'free':'';
      if (!areas.has(kind) || !title || !access) return;
      if (kind==='university' && !(university && course && subject && (semester || year))) return;
      if (kind==='board' && !(board && grade && subject)) return;
      if (kind==='exam' && !(exam && subject)) return;
      return {
        id: words(r.id), materialId:words(r.materialId), publisher:words(r.publisher ?? r.publisherName,120), examYear:words(String(r.examYear ?? r.paperYear ?? ''),12), unit:words(String(r.unit ?? '')), coverage:words(r.coverage ?? r.materialScope ?? r.scope,30), practicalFormat:r.practicalFormat==='simulator'?'simulator':'', kind, title, university, course, semester, year,
        board, grade, exam, stage, subject, type:words(r.materialType ?? r.type)||'Other',
        author:words(r.author ?? (Array.isArray(r.authors)?r.authors.filter(v=>typeof v==='string').join(' · '):'')),
        imprint:words(r.imprint),edition:words(r.edition),publicationYear:integer(r.publicationYear,2200),isbn:words(r.isbn,32),
        coverUrl:webUrl(r.coverUrl),publisherUrl:webUrl(r.publisherUrl),
        description:words(r.description,800),access,pricePaise:access==='paid'?integer(r.pricePaise,100000000):0,
        imageUrl:webUrl(r.imageUrl),
        downloadUrl:access==='free'?freePdf(r.downloadUrl):''
      };
    })
  };
}
let request;
export function getContent() {
  if (!request) request=(async()=>{
    try {
      const signal=AbortSignal.timeout ? AbortSignal.timeout(9500) : undefined;
      const start=CONTENT_ORIGIN+'/app/content';
      const page=async url=>{
        const response=await fetch(url,{credentials:'omit',mode:'cors',cache:'no-store',redirect:'error',signal});
        if(!response.ok)throw new Error('Content unavailable');
        return response.json();
      };
      const first=await page(start);
      if(!first || typeof first!=='object') throw new Error('Invalid content');
      const all={...first,catalog:Array.isArray(first.catalog)?[...first.catalog]:[]};
      let next=first.nextOffset, offset=0;
      while(Number.isSafeInteger(next)&&next>offset&&next<2000&&all.catalog.length<2000){
        try {
          const data=await page(start+'?'+new URLSearchParams({offset:String(next)}));
          if(!data||!Array.isArray(data.catalog)||!data.catalog.length)break;
          all.catalog.push(...data.catalog);
          offset=next;next=data.nextOffset;
        } catch { break }
      }
      return {...parseContent(all),available:true};
    } catch {
      return {...parseContent(),available:false};
    }
  })();
  return request;
}
export function keyFor(...parts) {
  return parts.map(cardKey).filter(Boolean).join(':');
}
export function artwork(content,key) {
  return content.cards?.get(cardKey(key))||'';
}
export function periodFor(row) {
  if (row.semester) return 'Semester '+row.semester;
  if (row.year) return 'Year '+row.year;
  return '';
}
export function classFor(grade) {
  const value=words(String(grade ?? ''),40);
  return /^class\s/i.test(value) ? value : value?'Class '+value:'';
}
export function catalogueHref(kind, fields={}) {
  const p=new URLSearchParams({area:kind});
  for (const [key,value] of Object.entries(fields)) if(words(String(value ?? ''))) p.set(key,String(value));
  return './catalogue.html?'+p;
}
export function scoped(rows, fields) {
  return rows.filter(row=>Object.entries(fields).every(([key,value])=>!value ||
    (key==='course' && isBSc(value) && isBSc(row.course)) ||
    (key==='course' && isBA(value) && isBA(row.course)) ||
    (key==='course' && isBCA(value) && isBCA(row.course)) ||
    (key==='university' && isUniRaj(value) && isUniRaj(row.university)) ||
    (key==='board' && normalizedBoard(value)===normalizedBoard(row.board)) ||
    normal(row[key])===normal(value)));
}
// UniRaj's published 2025–26 BA syllabi: https://uniraj.ac.in/index.php?mid=3125
// Navigation for documented disciplines, not a promise of college combinations or uploaded PDFs.
const BA_FULL=['Dramatics','Drawing and Painting','Economics','English Literature','Geography','GPEM','Hindi Literature','History','Home Science','Indian Music (Sitar)','Indian Music (Vocal)','Mathematics','Philosophy','Physical Education','Political Science','Psychology','Public Administration','Sanskrit','Sociology','Textile Craft','Urdu'];
const BA_EARLY=['Anthropology','Rajasthani']; // I–IV in the referenced indexed rows.
const isBA=course=>/^b\.?\s*a\.?$/i.test(String(course??'').trim());
export const isUniRajBA=(course,university)=>isBA(course) && isUniRaj(university);
export function uniRajBASubjects(course,university,period,access){
  const n=/^Semester ([1-6])$/.exec(period||'');
  if(!n||!isUniRajBA(course,university)||normal(access)==='paid')return [];
  return [...BA_FULL,...(+n[1]<=4?BA_EARLY:[])].sort((a,b)=>a.localeCompare(b,'en-IN'));
}
const isBCA=v=>normal(v).replace(/[. ]/g,'')==='bca'||normal(v)==='bachelor of computer applications';
export const isUniRajBCA=(course,university)=>isBCA(course)&&isUniRaj(university);
// UniRaj UG0801 paper tables (syllabus 2025, pp. 6–8).
// Condensed navigation labels. AEC/SEC/VAC/MDC slots retain their published identifiers.
const BCA_TERMS=[
 ['C Programming','C Programming Lab','Web App Development','Web App Development Lab','Computer Basics and Office Tools','Office Tools Lab','AEC 1','SEC 1','VAC 1'],
 ['Operating Systems','Operating Systems Lab','Databases (DBMS)','Database Lab','Computer Architecture and Organization','AEC 2','SEC 2 Lab','VAC 2'],
 ['Data Structures & Algorithms','Data Structures in C Lab','Object-Oriented C++','Object-Oriented Programming Lab','Software Engineering','MDC 1','SEC 3 Lab','VAC 3'],
 ['PHP Programming','PHP Lab','Object-Oriented Java','Java Lab','Maths and Statistics','MDC 2','SEC 4','VAC 4'],
 ['AI and Machine Learning','Machine Learning Lab','Python Programming','Python Lab','Computer Networks and Data Communication','MDC 3'],
 ['C# and .NET','C# and .NET Lab','Data Science Foundations','Data Science Lab','Cloud Computing','SEC 5']
];
export function uniRajBCASubjects(course,university,period,access){
 const n=/^Semester ([1-6])$/.exec(period||'');
 return n&&isUniRajBCA(course,university)&&normal(access)!=='paid'?[...BCA_TERMS[+n[1]-1]]:[];
}
export const bcaSchemeNote='UniRaj UG0801, syllabus 2025. Schedules by entry cohort: I–II from 2025–26, III–IV from 2026–27, V–VI from 2027–28.';
export function strings(rows,key) {
  const values = new Map();
  for (const row of rows) if (row[key] && !values.has(normal(row[key]))) values.set(normal(row[key]),row[key]);
  return [...values.values()].sort((a,b)=>String(a).localeCompare(String(b),'en-IN',{numeric:true}));
}
