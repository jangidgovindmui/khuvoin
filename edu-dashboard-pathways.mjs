const QUAL = ['Class 10','Class 12','ITI / Diploma','Undergraduate student','Graduate','Postgraduate'];

const SOURCES = {
  universities: ['Explore universities', '#library?area=university'],
  boards: ['Explore school boards', '#library?area=board'],
  ugc: ['UGC university directory', 'https://www.ugc.gov.in/universitydetails'],
  training: ['DGT trade training', 'https://dgt.gov.in/en/CTS'],
  apprentice: ['DGT apprenticeship guide', 'https://dgt.gov.in/en/Apprenticeship_Training'],
  jobs: ['National Career Service', 'https://ncs.gov.in/'],
  notices: ['SSC notice board', 'https://ssc.gov.in/home/notice-board'],
};

const CAREER = [
  ['Technical trades', 'Skill training', [0,1,2], 'Explore hands-on trades and compare the work, training duration and certification before choosing an institute.', 'Shortlist a trade and check the entry requirements in your institute’s current prospectus.', ['training']],
  ['Work-based learning', 'Apprenticeships', [0,1,2,3,4], 'Explore structured training at a workplace alongside your next study or job decision.', 'Find a trade or role that matches your skills, then check the employer’s requirements, duration and terms.', ['apprentice']],
  ['Find your first role', 'Jobs & counselling', [1,2,3,4,5], 'Compare entry-level roles by sector and look for the practical skills employers ask for.', 'Save a few role descriptions, identify a skill to practise and explore career counselling if you’re unsure.', ['jobs']],
  ['Government recruitment', 'Competitive exams', [0,1,2,3,4,5], 'Explore public recruitment routes and compare role, selection stages and location before preparing.', 'Read the notice for the exact post and confirm accepted qualifications, age limits and deadlines there.', ['notices']],
  ['Further study & specialisation', 'Higher education', [1,2,3,4,5], 'Find programmes that build toward a role you want, rather than picking a subject by title alone.', 'Check recognition first, then compare course structure, prerequisites and costs on the university’s official website.', ['universities','ugc']],
  ['Research & academic routes', 'Research', [4,5], 'Explore disciplines, departments, and the research questions you might want to work on.', 'Compare supervisors or research groups and check the current admissions or fellowship notice for each programme.', ['universities','ugc']],
];

const PATHS = [
  ['School', 'Choose a school stream', 'Compare subject combinations before committing to a stream.', ['Shortlist subjects you enjoy and find out which combinations your school offers.', 'Compare those combinations with prerequisites for courses you may want later.', 'Check the board’s current syllabus and ask the school about its admission process.'], 'Check subject combinations, board syllabus, admission rules and application dates.', ['boards']],
  ['College', 'Start an undergraduate degree', 'Compare degrees by the actual subjects, practical work and projects they offer.', ['Choose a few fields and compare their semester-wise syllabi.', 'Shortlist institutions and check the specific programme’s recognition and entry route.', 'Use the institution’s current notice to confirm how and when to apply.'], 'Check qualifying subjects, minimum marks, entrance or merit route, fees and counselling steps.', ['universities','ugc']],
  ['College', 'Plan postgraduate study', 'Decide whether you want to specialise further or move into a related field.', ['Choose a specialisation and shortlist departments with relevant course content.', 'Compare their admission routes, research options and costs.', 'Check which prior degrees each programme accepts before spending time on an application.'], 'Check accepted degrees, required subjects, entrance tests, interviews and deadlines.', ['universities','ugc']],
  ['Skills', 'Train for a technical trade', 'Compare trade training and work-based learning with a degree-first route.', ['Choose a trade based on the kind of work you want to do.', 'Compare course duration, practical facilities and certification.', 'Find official admission instructions and look up related apprenticeships.'], 'Check training entry criteria, institute affiliation and the specific apprenticeship’s terms.', ['training','apprentice']],
  ['Exams', 'Prepare for an entrance exam', 'Start with the programme you want, then work backwards to the exam it requires.', ['Shortlist programmes and check the entrance routes they currently accept.', 'Read the official syllabus and selection stages.', 'Build a study plan around the official exam pattern and application window.'], 'Check age or subject rules if listed, application documents, exam format and counselling.', ['universities']],
  ['Exams', 'Prepare for a recruitment exam', 'Choose a role first so you can study for the right selection process.', ['Find a recruitment notice for a role that interests you.', 'Check every stage and download the official syllabus.', 'Plan practice and revision against the notice and its official updates.'], 'Check qualification, age or category rules, fees, test pattern and deadlines in the specific notice.', ['notices']],
  ['Research', 'Explore a research degree', 'Find programmes that match a question you’d like to investigate.', ['Shortlist a field and find departments working on related topics.', 'Compare research groups, admissions procedures and funding options.', 'Check whether the programme asks for a proposal, test or interview.'], 'Check qualifying degrees, admission stages, supervisor availability and funding terms.', ['universities','ugc']],
];

const make = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
};

function actions(ids) {
  const row = make('div', '', 'mep-actions');
  for (const id of ids) {
    const [label, url] = SOURCES[id];
    const link = make('a', url.startsWith('#') ? label : `${label} ↗`, 'mep-link');
    link.href = url;
    if (!url.startsWith('#')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', `${label} (opens in a new tab)`);
    }
    row.append(link);
  }
  return row;
}

function careerCard([title, tag, , intro, next, urls]) {
  const card = make('article', '', 'mep-card');
  const lead = make('p', '', 'mep-next');
  lead.append(make('strong', 'Next step: '), document.createTextNode(next));
  card.append(make('span', tag, 'mep-tag'), make('h3', title), make('p', intro), lead, actions(urls));
  return card;
}

function pathCard([tag, title, intro, steps, requirements, urls]) {
  const card = make('details', '', 'mep-card mep-details');
  const head = make('summary', '', 'mep-summary');
  const group = make('span', '', 'mep-summary-title');
  group.append(make('span', tag, 'mep-tag'), make('strong', title), make('span', intro, 'mep-intro'));
  head.append(group);
  const body = make('div', '', 'mep-body');
  const list = make('ol');
  steps.forEach(step => list.append(make('li', step)));
  body.append(make('h3', 'How to get started'), list, make('h3', 'What to check'), make('p', requirements), make('p', 'Student ratings: Not available yet.', 'mep-rating'), actions(urls));
  card.append(head, body);
  return card;
}

export function mountPathExplorer(container, {kind = 'career'} = {}) {
  if (kind !== 'career' && kind !== 'study-path') throw new TypeError('Unknown pathways view');
  const career = kind === 'career';
  const panel = make('section', '', 'mep-explorer');
  panel.setAttribute('aria-label', career ? 'Career pathways' : 'Study pathways');
  const filter = make('label', career ? 'Your qualification' : 'Path category', 'mep-filter');
  const select = make('select');
  const options = career ? QUAL : ['School','College','Skills','Exams','Research'];
  [[career ? 'All qualifications' : 'All paths',''], ...options.map((value, i) => [value, String(i)])].forEach(([label,value]) => {
    const option = make('option', label);
    option.value = value;
    select.append(option);
  });
  filter.append(select);
  const status = make('p', '', 'mep-status');
  status.setAttribute('role','status');
  const grid = make('div', '', 'mep-grid');
  function show() {
    const selected = select.value;
    const chosen = (career ? CAREER : PATHS).filter(row => selected === '' || (career ? row[2].includes(Number(selected)) : row[0] === options[Number(selected)]));
    status.textContent = `${chosen.length} ${chosen.length === 1 ? 'route' : 'routes'} to explore`;
    grid.replaceChildren(...chosen.map(career ? careerCard : pathCard));
  }
  select.addEventListener('change', show);
  panel.append(make('p', career ? 'Pick your qualification to explore jobs, training and further study in India.' : 'Compare study routes and see how to start, what to check, and where to go next.', 'mep-lede'), filter, status, grid, make('p', 'These are starting points, not eligibility decisions. Check the latest official notice before applying.', 'mep-disclaimer'));
  container.append(panel);
  show();
  return panel;
}
