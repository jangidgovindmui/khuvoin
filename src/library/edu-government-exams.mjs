const authoritySites={
 RPSC:'https://rpsc.rajasthan.gov.in/',
 RSSB:'https://rssb.rajasthan.gov.in/',
 RBSE:'https://rajeduboard.rajasthan.gov.in/',
 RajasthanPolice:'https://www.police.rajasthan.gov.in/',
 UPSC:'https://www.upsc.gov.in/exam-notification/',
 SSC:'https://ssc.gov.in/',
 RRB:'https://www.rrbajmer.gov.in/',
 IBPS:'https://www.ibps.in/',
 CBSE:'https://ctet.nic.in/',
 NTA:'https://cuet.nta.nic.in/',
 MSCE:'https://mahatet.in/',
 UPPSC:'https://uppsc.up.nic.in/',
 BPSC:'https://bpsc.bihar.gov.in/',
 MPPSC:'https://mppsc.mp.gov.in/',
 MPSC:'https://mpsc.gov.in/',
 GPSC:'https://gpsc.gujarat.gov.in/',
 HPSC:'https://hpsc.gov.in/',
 HPPSC:'https://www.hppsc.hp.gov.in/',
 PPSC:'https://ppsc.gov.in/',
 UKPSC:'https://psc.uk.gov.in/',
 TNPSC:'https://www.tnpsc.gov.in/',
 KPSC:'https://kpsc.kar.nic.in/',
 WBPSC:'https://psc.wb.gov.in/'
};
// Directory labels, not recruitment notices, application links, or claims of open vacancies.
const data=[
 ['Rajasthan State and Subordinate Services (RAS)','Rajasthan','Rajasthan','RAS','RPSC','RTS Rajasthan Administrative Service RAS RTS'],
 ['Rajasthan CET — Graduation Level','Rajasthan','Rajasthan','CET','RSSB','RSMSSB Common Eligibility Test graduate'],
 ['Rajasthan CET — Senior Secondary Level','Rajasthan','Rajasthan','CET','RSSB','RSMSSB Common Eligibility Test 12th'],
 ['Rajasthan Eligibility Examination for Teachers (REET)','Rajasthan','Rajasthan','REET','RBSE','BSER RBSE Level 1 Level 2 teacher eligibility'],
 ['Rajasthan Police Sub-Inspector','Rajasthan','Rajasthan','SI','RPSC','RPSC SI Platoon Commander Police'],
 ['Rajasthan School Lecturer','Rajasthan','Rajasthan','1st','RPSC','RPSC First Grade Grade 1 School Lecturer'],
 ['Rajasthan Senior Teacher','Rajasthan','Rajasthan','2nd','RPSC','RPSC Second Grade Grade 2 Sr Teacher'],
 ['Rajasthan Patwari','Rajasthan','Rajasthan','PAT','RSSB','RSMSSB Land Records'],
 ['Rajasthan Village Development Officer (VDO)','Rajasthan','Rajasthan','VDO','RSSB','RSMSSB Gram Vikas Adhikari'],
 ['Rajasthan Police Constable','Rajasthan','Rajasthan','PC','RajasthanPolice','Police Constable राजस्थान पुलिस'],
 ['UPSC Civil Services Examination','National','India','CSE','UPSC','IAS IPS IFS Union PSC civil services'],
 ['UPSC National Defence Academy & Naval Academy','National','India','NDA','UPSC','NDA NA UPSC'],
 ['UPSC Combined Defence Services','National','India','CDS','UPSC','CDS UPSC'],
 ['SSC Combined Graduate Level','National','India','CGL','SSC','SSC CGL graduate Staff Selection Commission'],
 ['SSC Combined Higher Secondary Level','National','India','CHSL','SSC','SSC CHSL 12th Staff Selection Commission'],
 ['SSC Multi-Tasking Staff','National','India','MTS','SSC','SSC MTS multi tasking Havaldar'],
 ['SSC Constable (General Duty)','National','India','GD','SSC','SSC GD CAPF Constable'],
 ['Railway RRB Non-Technical Popular Categories','National','India','NTPC','RRB','RRB NTPC Railways Railway Recruitment Board'],
 ['Railway RRB Level 1 (Group D)','National','India','RRB','RRB','Railways RRB Group D Level 1'],
 ['IBPS Probationary Officer','National','India','IBPS','IBPS','IBPS PO MT public sector bank'],
 ['Central Teacher Eligibility Test (CTET)','National','India','CTET','CBSE','CBSE teacher eligibility'],
 ['Uttar Pradesh PCS','Other','Uttar Pradesh','UPPSC','UPPSC','UPPSC Combined State Upper Subordinate Services UP PCS'],
 ['Bihar Combined Competitive Examination','Other','Bihar','BPSC','BPSC','BPSC CCE Bihar PCS'],
 ['Madhya Pradesh State Service Examination','Other','Madhya Pradesh','MPPSC','MPPSC','MPPSC SSE MP PCS'],
 ['Maharashtra State Services Examination','Other','Maharashtra','MPSC','MPSC','MPSC Rajyaseva State Service'],
 ['Gujarat Administrative Service Examination','Other','Gujarat','GPSC','GPSC','GPSC GAS Gujarat Civil Services Class 1 2'],
 ['Haryana Civil Services Examination','Other','Haryana','HPSC','HPSC','HPSC HCS Haryana PCS'],
 ['Himachal Pradesh Administrative Service Examination','Other','Himachal Pradesh','HPPSC','HPPSC','HPPSC HPAS HP PCS'],
 ['Punjab State Civil Services Examination','Other','Punjab','PPSC','PPSC','PPSC Punjab PCS PSCSCCE'],
 ['Uttarakhand Combined State Civil Services Examination','Other','Uttarakhand','UKPSC','UKPSC','UKPSC Uttarakhand PCS'],
 ['Tamil Nadu Combined Civil Services (Group I)','Other','Tamil Nadu','TNPSC','TNPSC','TNPSC Group 1 Tamil Nadu'],
 ['Karnataka Gazetted Probationers Examination','Other','Karnataka','KPSC','KPSC','KPSC KAS Karnataka Administrative Service'],
 ['West Bengal Civil Service Examination','Other','West Bengal','WBCS','WBPSC','WBPSC WBCS West Bengal PCS'],
 ['Common University Entrance Test (CUET UG)','National','India','CUET','NTA','NTA undergraduate admissions CUET UG','entrance'],
 ['Maharashtra Teacher Eligibility Test (MAHATET)','Other','Maharashtra','TET','MSCE','MAHA TET Maharashtra MSCE teacher eligibility','entrance'],
];
const fold=v=>String(v??'').normalize('NFKC').toLocaleLowerCase('en-IN').trim().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const examDivisions={entrance:'GVT Entrance Exams',competitive:'GVT Competitive Exams'};
const eligibility=new Set(['CET','REET','CTET']);
export const governmentExams=data.map(([name,group,state,short,agency,aliases,division])=>({
 name,group,state,short,agency,aliases,site:authoritySites[agency],
 division:division??(eligibility.has(short)?'entrance':agency==='IBPS'?'banking':'competitive')
}));
export function examMatches(row,query){
 const bag=fold([row.name,row.state,row.short,row.agency,row.aliases].join(' '));
 return fold(query).split(' ').filter(Boolean).every(term=>bag.includes(term));
}
export function governmentExam(name){return governmentExams.find(x=>fold(x.name)===fold(name))||null;}
export function examList(known=[],division=''){
 if(division)return governmentExams.filter(row=>row.division===division);
 const byName=new Map(governmentExams.map(row=>[fold(row.name),row]));
 for(const name of known)if(!byName.has(fold(name)))byName.set(fold(name),{name,group:'Unclassified',state:'',short:'',agency:'',aliases:''});
 return [...byName.values()];
}
export function examIdentity(){return null;}
