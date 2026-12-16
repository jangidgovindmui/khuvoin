const options=[
 ['upload','Upload study material','Share notes, practice papers or other resources you created or have permission to distribute.'],
 ['purchased','Sell your material','Tell us about the study material you own and would like to offer as paid content.'],
 ['university','List your university','Suggest a university listing or ask about an institutional partnership. Include the official website.'],
 ['classroom','List your coaching institute','Introduce your coaching institute and tell us which courses or exams you cover.'],
 ['library','List your publishing house','Introduce your publishing house and share a link to your catalogue.']
];
export function mountPartnerOptions(main,{elem,icon}){
 const page=elem('section','','partner-page');
 const hero=elem('header','','hero brand-card partner-hero');
 const corner=elem('span','','partner-logo'),logo=elem('img');
 logo.src='./maruty-account-mark.png';logo.alt='Maruty';logo.width=112;logo.height=112;corner.append(logo);
 const heading=elem('h1','','partner-heading');
 const partner=elem('span','','partner-title-line partner-title-partner');
 const brand=elem('span','','partner-title-line partner-wordmark');
 partner.append(elem('span','P','partner-title-cap'),'artner of');
 brand.append(elem('span','M','partner-initial'),'-Edworld');
 heading.append(partner,' ',brand);
 hero.append(corner,heading);
 const section=elem('section','','partner-options');
 section.append(elem('h2','How would you like to partner?'),elem('p','Choose an option to draft an email. Uploads, sales and listings aren’t available yet.'));
 const grid=elem('div','','partner-grid');
 for(const [symbol,title,description] of options){
  const card=elem('article','','box partner-option'),badge=elem('span','','partner-icon'),link=elem('a','Draft enquiry','btn out');
  badge.append(icon(symbol));badge.setAttribute('aria-hidden','true');
  link.href='mailto:scholarsphare2007@gmail.com?subject='+encodeURIComponent('M EDUWORLD partnership: '+title);
  link.setAttribute('aria-label','Draft enquiry: '+title);
  card.append(badge,elem('h3',title),elem('p',description),link);
  grid.append(card);
 }
 section.append(grid);page.append(hero,section);main.append(page);
}

const roles=['Student','Independent creator','University / College','Coaching institute','Publisher'];
const adminEmail='scholarsphare2007@gmail.com';
export const partnerApplicationKey=scope=>'m-eduworld:partner-application:v1:'+encodeURIComponent(scope);
const cleanText=(value,max)=>typeof value==='string'?value.replace(/[\r\n\t]+/g,' ').trim().slice(0,max):'';
function cleanApplication(raw){
 const name=cleanText(raw?.name,80),role=cleanText(raw?.role,30),organisation=cleanText(raw?.organisation,100);
 return name&&roles.includes(role)?{name,role,organisation}:null;
}
export function partnerApplicationMail({name,role,organisation}){
 const body=['M EDUWORLD partner application','','Name: '+name,'Partner type: '+role,'Organisation: '+(organisation||'Not provided'),'','Please review my application and reply to this email.'].join('\r\n');
 return 'mailto:'+adminEmail+'?subject='+encodeURIComponent('M EDUWORLD partner application')+'&body='+encodeURIComponent(body);
}
export function mountPartner(main,{elem,scope,storage}){
 const key=partnerApplicationKey(scope);
 let draft=null;
 try{draft=cleanApplication(JSON.parse(storage().getItem(key)||'null'));}catch{}
 function screen(title,label){
  const page=elem('section','','partner-page'),card=elem('section','','box partner-setup-card');
  const heading=elem('h1',title);heading.tabIndex=-1;
  card.append(elem('p',label,'partner-application-label'),heading);
  page.append(card);main.replaceChildren(page);return{card,heading};
 }
 function emailReady({focus=false,open=false,persisted=true}={}){
  const {card,heading}=screen('Send your completed application','Application Form');
  const email=elem('a','Open email draft','btn');email.href=partnerApplicationMail(draft);
  const edit=elem('button','Edit application','btn out');edit.type='button';edit.onclick=()=>showForm(true);
  const actions=elem('div','','partner-setup-actions');actions.append(email,edit);
  const note=elem('p','The recipient and form details are already filled in. Press Send in your email app. The app cannot confirm receipt or approval.','partner-setup-note');
  const approval=elem('p','Partner access stays locked until an admin approves your application.','partner-setup-note');
  card.append(note,actions,approval);
  if(!persisted)card.append(elem('p','Your browser could not save a local copy of this application.','partner-setup-note'));
  if(focus)heading.focus({preventScroll:true});
  if(open)email.click();
 }
 function showForm(focus=false){
  const {card,heading}=screen('Complete your partner profile','Application Form'),form=elem('form','','partner-setup-form');
  card.append(elem('p','Submit opens a completed email to the M EDUWORLD team. Your partner access is not active until an admin reviews and approves the application.','partner-setup-note'));
  const name=elem('input'),organisation=elem('input');
  name.type='text';name.autocomplete='name';name.required=true;name.maxLength=80;name.value=draft?.name||'';
  organisation.type='text';organisation.autocomplete='organization';organisation.maxLength=100;organisation.value=draft?.organisation||'';
  const field=(title,input)=>{const label=elem('label');label.append(elem('span',title),input);return label;};
  const picker=elem('details','','partner-type-picker');
  const summary=elem('summary',draft?.role||'Choose partner type');
  const group=elem('fieldset'),caption=elem('legend','Choose a partner type');
  group.append(caption);
  let role=draft?.role||'',firstRadio;
  for(const label of roles){
   const item=elem('label','','partner-type-option'),radio=elem('input');
   radio.type='radio';radio.name='partner-type';radio.value=label;radio.checked=role===label;
   firstRadio??=radio;
   radio.addEventListener('change',()=>{if(radio.checked){role=label;summary.textContent=label;picker.open=false;summary.focus({preventScroll:true});}});
   item.append(radio,elem('span',label));group.append(item);
  }
  picker.append(summary,group);
  form.append(field('Name',name),picker,field('Organisation (optional)',organisation));
  const status=elem('p','','partner-setup-note');status.setAttribute('role','status');
  const save=elem('button','Submit Application Form','btn');save.type='submit';
  form.append(status,save);
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const next=cleanApplication({name:name.value,role,organisation:organisation.value});
   if(!cleanText(name.value,80)){status.textContent='Enter your name.';name.focus();return;}
   if(!next){status.textContent='Choose a partner type.';picker.open=true;firstRadio.focus();return;}
   draft=next;let persisted=true;
   try{storage().setItem(key,JSON.stringify(next));}catch{persisted=false;}
   emailReady({open:true,focus:true,persisted});
  });
  card.append(form);if(focus)heading.focus({preventScroll:true});
 }
 if(draft)emailReady();else showForm();
}
