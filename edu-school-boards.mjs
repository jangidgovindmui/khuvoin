const data=[
 ['Board of Secondary Education, Rajasthan','Rajasthan','Rajasthan','RBSE BSER Ajmer Rajasthan Board','https://rajeduboard.rajasthan.gov.in/'],
 ['Central Board of Secondary Education','Central','India','CBSE Kendriya Delhi','https://www.cbse.gov.in/'],
 ['Rajasthan State Open School','Rajasthan','Rajasthan','RSOS Jaipur open schooling','https://rsosadmission.rajasthan.gov.in/'],
 ['National Institute of Open Schooling','Central','India','NIOS National Open School NOS','https://www.nios.ac.in/'],
 ['Board of Secondary Education, Andhra Pradesh','Other','Andhra Pradesh','BSEAP AP SSC','https://www.bse.ap.gov.in/'],
 ['Board of Intermediate Education, Andhra Pradesh','Other','Andhra Pradesh','BIEAP AP Intermediate','https://bie.ap.gov.in/'],
 ['Assam State School Education Board','Other','Assam','ASSEB SEBA AHSEC HSLC Division I II','https://asseb.in/'],
 ['Bihar School Examination Board','Other','Bihar','BSEB Bihar Board Patna','https://biharboardonline.bihar.gov.in/'],
 ['Chhattisgarh Board of Secondary Education','Other','Chhattisgarh','CGBSE CG Raipur','https://cgbse.nic.in/'],
 ['Goa Board of Secondary and Higher Secondary Education','Other','Goa','GBSHSE Goa Board','https://www.gbshse.in/'],
 ['Gujarat Secondary and Higher Secondary Education Board','Other','Gujarat','GSEB GSHSEB Gujarat Board Gandhinagar','https://www.gseb.org/'],
 ['Board of School Education Haryana','Other','Haryana','BSEH HBSE Haryana Bhiwani','https://bseh.org.in/'],
 ['Himachal Pradesh Board of School Education','Other','Himachal Pradesh','HPBOSE HP Board Dharamshala','https://hpbose.org/'],
 ['Jammu and Kashmir Board of School Education','Other','Jammu and Kashmir','JKBOSE J&K Kashmir','https://jkbose.nic.in/'],
 ['Jharkhand Academic Council','Other','Jharkhand','JAC Ranchi Jharkhand','https://jac.jharkhand.gov.in/jac/'],
 ['Karnataka School Examination and Assessment Board','Other','Karnataka','KSEAB KSEEB SSLC PUC Bengaluru','https://kseab.karnataka.gov.in/'],
 ['Kerala Board of Public Examinations','Other','Kerala','KBPE Kerala Pareeksha Bhavan SSLC','https://pareekshabhavan.kerala.gov.in/'],
 ['Directorate of General Education, Higher Secondary Wing, Kerala','Other','Kerala','DHSE Kerala Plus Two HSE','https://dhsekerala.gov.in/'],
 ['Board of Secondary Education, Madhya Pradesh','Other','Madhya Pradesh','MPBSE MP Board Bhopal','https://mpbse.nic.in/'],
 ['Maharashtra State Board of Secondary and Higher Secondary Education','Other','Maharashtra','MSBSHSE Maharashtra SSC HSC Pune','https://mahahsscboard.in/'],
 ['Board of Secondary Education, Manipur','Other','Manipur','BOSEM BSEM Manipur','https://bsem.nic.in/'],
 ['Council of Higher Secondary Education, Manipur','Other','Manipur','COHSEM Manipur Higher Secondary','https://cohsem.nic.in/'],
 ['Meghalaya Board of School Education','Other','Meghalaya','MBOSE Meghalaya Tura Shillong','https://www.mbose.in/'],
 ['Mizoram Board of School Education','Other','Mizoram','MBSE Mizoram Aizawl','https://www.mbse.edu.in/'],
 ['Nagaland Board of School Education','Other','Nagaland','NBSE Nagaland Kohima','https://nbsenl.edu.in/'],
 ['Board of Secondary Education, Odisha','Other','Odisha','BSE Odisha Orissa Cuttack HSC','https://www.bseodisha.ac.in/'],
 ['Council of Higher Secondary Education, Odisha','Other','Odisha','CHSE Odisha Orissa Bhubaneswar','https://chseodisha.nic.in/'],
 ['Punjab School Education Board','Other','Punjab','PSEB Punjab Mohali','https://www.pseb.ac.in/'],
 ['Directorate of Government Examinations, Tamil Nadu','Other','Tamil Nadu','TNDGE DGE Tamil Nadu State Board SSLC HSC','https://dge.tn.gov.in/'],
 ['Board of Secondary Education, Telangana','Other','Telangana','BSE Telangana BSE TS TG SSC','https://www.bse.telangana.gov.in/'],
 ['Telangana Board of Intermediate Education','Other','Telangana','TGBIE TSBIE Telangana Intermediate','https://tgbie.cgg.gov.in/'],
 ['Tripura Board of Secondary Education','Other','Tripura','TBSE Tripura Agartala','https://tbse.tripura.gov.in/'],
 ['Uttar Pradesh Madhyamik Shiksha Parishad','Other','Uttar Pradesh','UPMSP UP Board Uttar Pradesh Prayagraj','https://upmsp.edu.in/'],
 ['Uttarakhand Board of School Education','Other','Uttarakhand','UBSE Uttarakhand Ramnagar','https://ubse.uk.gov.in/'],
 ['West Bengal Board of Secondary Education','Other','West Bengal','WBBSE West Bengal Madhyamik','https://wbbse.wb.gov.in/'],
 ['West Bengal Council of Higher Secondary Education','Other','West Bengal','WBCHSE West Bengal Higher Secondary','https://wbchse.wb.gov.in/']
];
const norm=s=>String(s??'').normalize('NFKC').toLocaleLowerCase('en-IN').trim();
export const schoolBoards=data.map(([name,group,state,aliases,site])=>({name,group,state,aliases,site}));
const commonAliases=new Map([
 ['rbse',0],['bser',0],['rajasthan board',0],['cbse',1],['rsos',2],['nios',3],['seba',6],['ahsec',6],['asseb',6],['bseh',11],['hbse',11],['up board',32],['upmsp',32]
]);
export function schoolBoard(name){
 const key=norm(name);
 return schoolBoards.find(x=>norm(x.name)===key)|| (commonAliases.has(key)?schoolBoards[commonAliases.get(key)]:null);
}
export function schoolBoardIdentity(){return null;}
export function boardMatches(row,query){const bag=norm([row.name,row.state,row.aliases].join(' '));
 return norm(query).split(/\s+/).filter(Boolean).every(w=>bag.includes(w));
}
export function boardList(known=[]){
 const rows=[...schoolBoards];
 for(const raw of known){
  if(!schoolBoard(raw)&&!['rbse','bser','cbse','nios','rsos','seba','ahsec','asseb'].includes(norm(raw)))
   rows.push({name:raw,group:'Other',state:'',aliases:'',site:''});
 }
 return rows;
}
