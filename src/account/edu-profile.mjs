export const LEARNER_COLLECTION='learnerProfiles';
export const COURSES=['B.Sc','B.A','B.Com','B.C.A','B.B.A','B.Tech','B.Ed','M.Sc','M.A','M.Com','M.C.A','M.B.A','Other'];
export const STATES=['Andaman and Nicobar Islands','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chandigarh','Chhattisgarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu and Kashmir','Jharkhand','Karnataka','Kerala','Ladakh','Lakshadweep','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Puducherry','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];
export function normalizeLearner(input) {
 const clean=k=>String(input[k]??'').trim().replace(/\s+/g,' ');
 const num=k=>Number(clean(k)||0);
 const kind=clean('kind');
 const mobile=String(input.mobile??'').replace(/[\s()-]/g,'').replace(/^\+91(?=\d{10}$)/,'');
 const academic=kind==='college'||kind==='self', school=kind==='school';
 const p={displayName:clean('displayName'),mobile,kind,board:school?clean('board'):'',university:academic?clean('university'):'',institution:school||kind==='college'?clean('institution'):'',grade:school?num('grade'):0,course:academic?clean('course'):'',semester:academic?num('semester'):0,year:academic?num('year'):0,exam:kind==='exam'?clean('exam'):'',district:clean('district'),state:clean('state')};
 if(p.displayName.length<2||p.displayName.length>60)throw Error('Enter a name between 2 and 60 characters.');
 if(!/^[6-9]\d{9}$/.test(p.mobile))throw Error('Enter a valid 10-digit Indian mobile number. This does not send an OTP.');
 if(!STATES.includes(p.state))throw Error('Select your state or union territory.');
 if(p.district.length>80||['board','university','institution','exam'].some(k=>p[k].length>100))throw Error('One of the fields is too long.');
 if(school&&(!p.board||!p.institution||!Number.isInteger(p.grade)||p.grade<1||p.grade>12))throw Error('Enter your board and school, then choose your class.');
 if(academic&&(!COURSES.includes(p.course)||(kind==='college'&&(!p.institution||!p.university))||!Number.isInteger(p.semester)||!Number.isInteger(p.year)||p.semester<0||p.semester>12||p.year<0||p.year>6||(!p.semester===!p.year)||(p.course==='B.Sc'&&p.semester>6)))throw Error('Enter your institution details where required, choose your course and select one valid semester or year.');
 if(kind==='exam'&&!p.exam)throw Error('Enter the government exam you’re preparing for.');
 if(!['school','college','self','exam'].includes(kind))throw Error('Choose how you study.');
 return p;
}
export function legacyLearner(input) {
 if(!input||typeof input!=='object')return null;
 return {displayName:input.displayName||'',institution:input.college||'',kind:input.college?'college':'self',course:input.course||'B.Sc',semester:Number(input.semester)||0};
}
export async function readLearner(firestore,db,uid) {
 const current=await firestore.getDoc(firestore.doc(db,LEARNER_COLLECTION,uid));
 if(current.exists())return {profile:current.data(),modern:true};
 const original=await firestore.getDoc(firestore.doc(db,'students',uid));
 return {profile:original.exists()?legacyLearner(original.data()):null,modern:false};
}
