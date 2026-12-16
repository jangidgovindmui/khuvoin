// Complete state and union territory list, independent of catalogue coverage.
export const indiaRegions=[
 'Andaman and Nicobar Islands','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chandigarh','Chhattisgarh',
 'Dadra and Nagar Haveli and Daman and Diu','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu and Kashmir',
 'Jharkhand','Karnataka','Kerala','Ladakh','Lakshadweep','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram',
 'Nagaland','Odisha','Puducherry','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh',
 'Uttarakhand','West Bengal'
];
const centralUniversities=new Set([
 'University of Delhi','Jawaharlal Nehru University','Jamia Millia Islamia','Banaras Hindu University',
 'Aligarh Muslim University','University of Allahabad','University of Hyderabad','North-Eastern Hill University',
 'Indira Gandhi National Open University'
]);
export function universityRegion(row){
 if(row?.type==='Central'||centralUniversities.has(row?.name))return 'Central';
 if(row?.state==='Rajasthan')return 'Rajasthan';
 return row?.state?'Other':'Unclassified';
}
export function regionMatches({group,state},region,selectedState){
 if(region==='All')return true;
 if(region!=='Other')return region===group;
 if(selectedState==='Rajasthan')return group==='Rajasthan'&&state===selectedState;
 return group==='Other'&&(!selectedState||state===selectedState);
}
