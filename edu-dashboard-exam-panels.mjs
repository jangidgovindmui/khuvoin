const portals = Object.freeze({
  universityResults: { name: 'University of Rajasthan', hint: 'Semester and annual exam results', href: 'https://result.uniraj.ac.in/' },
  sscResults: { name: 'Staff Selection Commission', hint: 'SSC recruitment exam results', href: 'https://ssc.gov.in/home/candidate-result?pfrom=news' },
  upscResults: { name: 'Union Public Service Commission', hint: 'Written and final exam results', href: 'https://www.upsc.gov.in/results/' },
  upscArchive: { name: 'Union Public Service Commission', hint: 'Written and final results archives', href: 'https://www.upsc.gov.in/archives/examination-archives/' },
  universityForms: { name: 'University of Rajasthan', hint: 'University notices and exam form portal', href: 'https://examportal.uniraj.ac.in/' },
  sscForms: { name: 'Staff Selection Commission', hint: 'Official SSC notices and applications', href: 'https://ssc.gov.in/' },
  upscForms: { name: 'Union Public Service Commission', hint: 'Official UPSC application portal', href: 'https://upsconline.nic.in/' },
  sscKeys: { name: 'Staff Selection Commission', hint: 'Official answer keys and related notices', href: 'https://ssc.gov.in/home/answer-key' },
  upscKeys: { name: 'Union Public Service Commission', hint: 'Official published exam answer keys', href: 'https://www.upsc.gov.in/exam-documents/answer-key/' },
});

const panels = Object.freeze({
  results: { title: 'Latest results', intro: 'Open a result notice directly on the exam authority’s site.', empty: 'No verified results have been added here yet.', listAction: 'Open official result', portals: [portals.universityResults, portals.sscResults, portals.upscResults] },
  'exam-forms': { title: 'Open exam forms', intro: 'Find an application and fill it out on the official exam portal.', empty: 'No verified open forms have been added here yet.', listAction: 'Open official application', portals: [portals.universityForms, portals.sscForms, portals.upscForms] },
  'answer-keys': { title: 'Latest answer keys', intro: 'Find provisional and final answer keys published by the exam authority.', empty: 'No verified answer keys have been added here yet.', listAction: 'Open official answer key', portals: [portals.sscKeys, portals.upscKeys] },
});

const archiveChoices = [
  { title: 'University of Rajasthan semester / annual exams', portal: portals.universityResults },
  { title: 'SSC recruitment exams (CGL, CHSL and others)', portal: portals.sscResults },
  { title: 'UPSC examinations (Civil Services and others)', portal: portals.upscArchive },
];

const officialHosts = new Set(['result.uniraj.ac.in', 'examportal.uniraj.ac.in', 'ssc.gov.in', 'upsc.gov.in', 'www.upsc.gov.in', 'upsconline.nic.in']);

function officialUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port && officialHosts.has(url.hostname) ? url.href : null;
  } catch {
    return null;
  }
}

function parseDate(value) {
  // Explicit time zone required for application windows and date/time values.
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value)) return NaN;
  const day = Date.parse(value.slice(0, 10));
  if (!Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== value.slice(0, 10)) return NaN;
  return Date.parse(value);
}

// Feed schema is optional. Feed publishers must verify authority, dates and exact URLs.
// Dates are ISO 8601. Forms require explicit opening/closing times including timezone.
export function selectExamListings(kind, listings, now = Date.now()) {
  if (!Object.hasOwn(panels, kind) || !Array.isArray(listings) || !Number.isFinite(now)) return [];
  const items = [];
  for (const row of listings) {
    if (!row || (row.kind && row.kind !== kind) || typeof row.title !== 'string' || !row.title.trim() || typeof row.authority !== 'string' || !row.authority.trim()) continue;
    const href = officialUrl(row.href);
    const published = parseDate(row.publishedAt);
    if (!href || !Number.isFinite(published) || published > now) continue;
    const opens = parseDate(row.opensAt), closes = parseDate(row.closesAt);
    if (kind === 'exam-forms' && (!(opens <= now && now < closes) || !row.opensAt.includes('T') || !row.closesAt.includes('T'))) continue;
    const stage = row.stage === 'provisional' ? 'Provisional' : row.stage === 'final' ? 'Final' : null;
    items.push({ title: row.title.trim(), authority: row.authority.trim(), href, stage, published, closes });
  }
  items.sort((a, b) => kind === 'exam-forms' ? a.closes - b.closes : b.published - a.published);
  const seen = new Set();
  return items.filter((item) => {
    const key = `${item.href} ${item.title}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const dayFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });
const deadlineFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
let mountCounter = 0;

export function mountExamHub(container, { kind, listings, now = Date.now() } = {}) {
  if (!container?.ownerDocument || !Object.hasOwn(panels, kind)) return null;
  const cfg = panels[kind];
  const doc = container.ownerDocument;
  const id = `edu-exam-hub-${++mountCounter}`;
  const el = (tag, css, label) => {
    const node = doc.createElement(tag);
    if (css) node.className = css;
    if (label) node.textContent = label;
    return node;
  };
  const link = (label, href, css = 'eduExamHub__action') => {
    const a = el('a', css, label);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    const glyph = el('span', 'eduExamHub__external', '↗');
    glyph.setAttribute('aria-hidden', 'true');
    a.append(glyph);
    return a;
  };
  const section = (name, key, intro) => {
    const sectionNode = el('section', 'eduExamHub__section');
    const heading = el('h2', 'eduExamHub__title', name);
    heading.id = `${id}-${key}`;
    sectionNode.setAttribute('aria-labelledby', heading.id);
    sectionNode.append(heading, el('p', 'eduExamHub__help', intro));
    return sectionNode;
  };
  const panel = el('div', 'eduExamHub');
  const entriesSection = section(cfg.title, 'entries', cfg.intro);
  const entries = selectExamListings(kind, listings, now);
  if (entries.length) {
    const list = el('ul', 'eduExamHub__list');
    for (const entry of entries) {
      const li = el('li', 'eduExamHub__row');
      const meta = [entry.authority];
      if (kind === 'answer-keys' && entry.stage) meta.push(entry.stage);
      meta.push(kind === 'exam-forms' ? `Closes ${deadlineFormat.format(entry.closes)} IST` : `Published ${dayFormat.format(entry.published)}`);
      const action = link(cfg.listAction, entry.href);
      action.setAttribute('aria-label', `${cfg.listAction}: ${entry.title} (opens in a new tab)`);
      li.append(el('h3', 'eduExamHub__rowTitle', entry.title), el('p', 'eduExamHub__help', meta.join(' · ')), action);
      list.append(li);
    }
    entriesSection.append(list);
  } else {
    entriesSection.append(el('p', 'eduExamHub__empty', `${cfg.empty} You can check the official portals below.`));
  }
  panel.append(entriesSection);

  if (kind === 'results') {
    const archive = section('Check old results', 'archive', 'Choose an exam group to open its official results directory. Search for the exam and year there.');
    const label = el('label', 'eduExamHub__label', 'Exam group');
    const select = el('select', 'eduExamHub__select');
    select.id = `${id}-archive-picker`;
    label.htmlFor = select.id;
    const prompt = el('option', null, 'Select an exam group');
    prompt.value = '';
    select.append(prompt);
    archiveChoices.forEach(({ title }, index) => {
      const option = el('option', null, title);
      option.value = String(index);
      select.append(option);
    });
    const launch = el('div', 'eduExamHub__launch');
    select.addEventListener('change', () => {
      const choice = select.value === '' ? null : archiveChoices[Number(select.value)];
      launch.replaceChildren();
      if (choice) launch.append(link('Open official results directory', choice.portal.href));
    });
    archive.append(label, select, launch);
    panel.append(archive);
  }

  const portalSection = section('Official portals', 'portals', 'These are official site shortcuts, not individual listings. Links open in a new tab.');
  const portalList = el('ul', 'eduExamHub__list');
  for (const portal of cfg.portals) {
    const row = el('li', 'eduExamHub__row');
    row.append(el('h3', 'eduExamHub__rowTitle', portal.name), el('p', 'eduExamHub__help', portal.hint), link(`Open ${portal.name}`, portal.href));
    portalList.append(row);
  }
  portalSection.append(portalList);
  panel.append(portalSection);
  container.append(panel);
  return panel;
}
