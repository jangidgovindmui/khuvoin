import {isUniRaj,normal} from './edu-content.mjs?v=programmes-1';
import {entries} from './edu-uor-programme-data.mjs?v=programmes-1';

import {kotaEntries,mdsuEntries} from './edu-regional-programme-data.mjs?v=2';

import {nationalProgrammes} from './edu-national-programme-data.mjs?v=23';

const nationalByUniversity=new Map();
for(const row of nationalProgrammes){
 const institution=normal(row.university);
 const existing=nationalByUniversity.get(institution)||[];
 existing.push(row);nationalByUniversity.set(institution,existing);
}
const regionalCatalogue=new Map([
 ['university of kota',kotaEntries],
 ['kota university',kotaEntries],
 ['maharshi dayanand saraswati university',mdsuEntries],
 ['maharshi dayanand saraswati university ajmer',mdsuEntries]
]);
export const courseKey=v=>String(v??'').trim().toLowerCase().replace(/[.\s]+/g,'');
const key=v=>String(v??'').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const programmeId=record=>key(record.routeId||record.variant)||'general';
export function programmeTracks(university,course){
 const catalogue=isUniRaj(university)?entries:(regionalCatalogue.get(normal(university))||nationalByUniversity.get(normal(university))||[]);
 return catalogue.filter(r=>!course||courseKey(r.course)===courseKey(course));
}
export const programmeCatalogueCourse=r=>r.variant? r.course+' ('+r.variant+')':r.course;
export function selectedTrack(tracks,variant){
 if(!tracks.length)return null;
 if(variant)return tracks.find(r=>programmeId(r)===variant)||null;
 return tracks.length===1?tracks[0]:null;
}
export function matchesProgrammeMaterial(row,rec){
 const withVariant=courseKey(programmeCatalogueCourse(rec)), stored=courseKey(row.course);
 return stored===withVariant || (!rec.variant&&stored===courseKey(rec.course));
}
