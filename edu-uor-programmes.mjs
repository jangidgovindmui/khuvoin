import {isUniRaj} from './edu-content.mjs?v=programmes-1';
import {entries} from './edu-uor-programme-data.mjs?v=programmes-1';

export const courseKey=v=>String(v??'').trim().toLowerCase().replace(/[.\s]+/g,'');
const key=v=>String(v??'').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const programmeId=record=>key(record.variant)||'general';
export function programmeTracks(university,course){
 if(!isUniRaj(university))return [];
 return entries.filter(r=>!course||courseKey(r.course)===courseKey(course));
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
