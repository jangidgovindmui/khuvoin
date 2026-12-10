// Dependency-free admin view. Use a private admin container with owner-verified fetch.
const number=new Intl.NumberFormat('en-IN');
const labelDate=new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',timeZone:'Asia/Kolkata'});
function el(doc,tag,text,className) {
  const n=doc.createElement(tag);
  if(text!=null) n.textContent=text;
  if(className) n.className=className;
  return n;
}
function duration(v) {
  if (v == null) return 'Not measured';
  return v >= 60 ? `${Math.floor(v/60)}m ${v%60}s` : `${v}s`;
}
function segment(doc,heading,rows,details) {
  const section=el(doc,'section',null,'ea-panel');
  section.append(el(doc,'h3',heading));
  if (!rows?.length) { section.append(el(doc,'p','Not enough measured activity to show a breakdown.','ea-muted')); return section; }
  const list=el(doc,'ul',null,'ea-ranked');
  const max=Math.max(...rows.map(row=>row.users),1);
  for(const r of rows) {
    const row=el(doc,'li');
    const top=el(doc,'div');
    top.append(el(doc,'span',details(r)),el(doc,'strong',number.format(r.users)));
    const bar=el(doc,'meter');bar.min=0;bar.max=max;bar.value=r.users;
    bar.setAttribute('aria-label',details(r)+' users');
    row.append(top,bar);list.append(row);
  }
  section.append(list); return section;
}
function bars(doc,daily) {
  const section=el(doc,'section',null,'ea-panel');
  section.append(el(doc,'h3','Sessions and observed installs by day'));
  if (!daily.length) { section.append(el(doc,'p','No history collected yet.','ea-muted'));return section; }
  const graph=el(doc,'div',null,'ea-bars'); graph.setAttribute('aria-hidden','true');
  const max=Math.max(1,...daily.flatMap(r=>[r.web,r.pwa,r.installs]));
  for(const d of daily) {
    const group=el(doc,'div',null,'ea-group');
    for(const [key,caption] of [['web','web'],['pwa','app'],['installs','install']]) {
      const col=el(doc,'div',null,'ea-col ea-'+key);
      col.style.setProperty('--height',`${100*d[key]/max}%`);
      col.title=`${d.day}: ${number.format(d[key])} ${caption}`;
      group.append(col);
    }
    graph.append(group);
  }
  section.append(graph,el(doc,'p','Blue = web sessions · green = installed-app sessions · violet = observed installs','ea-muted'));
  const details=el(doc,'details');details.append(el(doc,'summary','Read daily values'));
  const table=el(doc,'table',null,'ea-table');
  const header=el(doc,'tr');
  for (const text of ['Date (IST)','Web','Installed app','Installs']){const th=el(doc,'th',text);th.scope='col';header.append(th);}
  const thead=el(doc,'thead');thead.append(header);table.append(thead);
  const tbody=el(doc,'tbody');
  for (const d of daily) {
    const r=el(doc,'tr');
    for (const item of [labelDate.format(new Date(d.day+'T00:00+05:30')),number.format(d.web),
      number.format(d.pwa),number.format(d.installs)]) r.append(el(doc,'td',item));
    tbody.append(r);
  }
  table.append(tbody);details.append(table);section.append(details);
  return section;
}
export function renderAnalytics(container, data) {
  const doc=container.ownerDocument;
  container.classList.add('ea-root');
  container.replaceChildren();
  if (data?.status==='not-enabled') {
    container.append(el(doc,'p','Live analytics is not connected.','ea-notice'));
    return;
  }
  if (data?.status==='no-observations') {
    container.append(el(doc,'p','Analytics is connected, but no opted-in activity has been measured yet.','ea-notice'));
  }
  if(!data?.summary) return;
  const s=data.summary;
  const facts=[
    ['Registered accounts',s.registrations,'Current total from Firebase Auth'],
    ['Observed installs',data.since?s.installs:null,'Supported browser install events only'],
    ['Browser sessions',data.since?s.web:null,'Sessions opened in a web browser'],
    ['Installed-app sessions',data.since?s.pwa:null,'Sessions opened from the installed app'],
    ['Average observed use',duration(s.averageSeconds),'Approximate foreground time per session'],
    ['Active users',data.since?s.activeUsers:null,'Seen in the last five minutes']
  ];
  const stats=el(doc,'div',null,'ea-facts');
  for(const [title,value,note] of facts){
    const item=el(doc,'section',null,'ea-panel');
    item.append(el(doc,'h3',title),el(doc,'strong',value==null?'Not measured':typeof value==='number'?number.format(value):value,'ea-value'),
      el(doc,'p',note,'ea-muted'));stats.append(item);
  }
  container.append(stats,bars(doc,data.daily));
  const groups=el(doc,'div',null,'ea-segments');
  groups.append(segment(doc,'Top states',data.segments.states,r=>r.label),
    segment(doc,'Top districts',data.segments.districts,r=>r.label+', '+r.state),
    segment(doc,'Top courses',data.segments.courses,r=>r.label),
    segment(doc,'Top academic levels',data.segments.levels,r=>r.label),
    segment(doc,'Most viewed materials',data.segments.popular,r=>r.title));
  container.append(groups,el(doc,'p','Usage figures cover verified users who allowed analytics. Small groups are hidden; times and activity are estimates. Earlier installs are not backfilled.','ea-muted'));
}

export async function loadAnalytics(container,{endpoint, token, days=7, fetcher=fetch}) {
  const url=new URL(endpoint,container.ownerDocument.location.href);
  if (url.protocol!=='https:'&&url.hostname!=='localhost') throw new TypeError('HTTPS analytics endpoint required.');
  url.searchParams.set('days',days===30?'30':'7');
  container.setAttribute('aria-busy','true');
  try {
    const bearer=await token();
    if(!bearer) throw new Error();
    const response=await fetcher(url,{headers:{Authorization:'Bearer '+bearer},credentials:'omit',cache:'no-store'});
    if(!response.ok) throw new Error();
    renderAnalytics(container,await response.json());
  } catch {
    container.replaceChildren(el(container.ownerDocument,'p','Live analytics could not be loaded. Try again.','ea-notice'));
  } finally { container.removeAttribute('aria-busy'); }
}
