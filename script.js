(() => {
    const semesters = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
    const params = new URLSearchParams(location.search);
    const inRoom = location.pathname.endsWith('/study-room.html');
    const fromRoom = inRoom || params.get('from') === 'study';
    const preferred = inRoom ? parseInt(JSON.parse(localStorage.getItem('studyRoomUser') || '{}').semester,10) : 3;
    const requested = Number(params.get('sem') || preferred);
    let semester = requested >= 1 && requested <= semesters.length && Number.isInteger(requested) ? requested : 3;
    const baseSubjects = ['Physics', 'Mathematics', 'Chemistry', 'Geology', 'Botany', 'Zoology'];
    const standardTypes = ['Notes', 'Syllabus', 'Previous year questions', 'Practicals'];
    const normal = value => String(value || '').trim().toLowerCase();
    const bsc = item => normal(item.course) === 'b.sc';
    const inSemester = item => bsc(item) && normal(item.semester) === semesters[semester - 1] + ' sem';
    function subjectNames() {
        const names = [...baseSubjects];
        if (semester === 3) names.push('MDC');
        for (const item of resourcesData.filter(inSemester)) {
            if (!names.some(name => normal(name) === normal(item.subject))) names.push(item.subject);
        }
        return names;
    }
    function materialType(item) {
        const key = normal(item.type);
        if (['paper','pyq','previous year questions'].includes(key)) return 'Previous year questions';
        if (key.includes('practical')) return 'Practicals';
        return key.replace(/[-_]/g,' ').replace(/^./, char => char.toUpperCase());
    }
    function route(page, fields) {
        return page + '.html?' + new URLSearchParams({sem: String(semester), ...(fromRoom ? {from:"study"} : {}), ...fields});
    }
    function element(tag, text, className) {
        const node = document.createElement(tag);
        if (text !== undefined) node.textContent = text;
        if (className) node.className = className;
        return node;
    }
    const materialIcons = {
        Notes: ['notes', '✎'],
        Syllabus: ['syllabus', '☷'],
        'Previous year questions': ['papers', '?'],
        Practicals: ['lab', '⚗'],
        Assignment: ['assignment', '✓'],
        'Important topics': ['topics', '★']
    };
    function addMaterialIcon(card, type) {
        const [theme, symbol] = materialIcons[type] || ['general', '▤'];
        card.dataset.theme = theme;
        const tile = element('span', undefined, 'material-icon');
        tile.setAttribute('aria-hidden', 'true');
        tile.append(element('span', symbol));
        card.append(tile);
    }
    function quantity(count) { return count + (count === 1 ? ' material' : ' materials'); }
    const get = id => document.getElementById(id);
    const subject = subjectNames().find(name => normal(name) === normal(params.get('subject')));
    const subjectRows = resourcesData.filter(item => inSemester(item) && normal(item.subject) === normal(subject));
    function drawBooks() {
        const shelf = get('books');
        shelf.replaceChildren();
        get('semester-caption').textContent = semesters[semester-1] + ' semester';
        for (const name of subjectNames()) {
            const count = resourcesData.filter(item => inSemester(item) && normal(item.subject) === normal(name)).length;
            const book = element('a', undefined, 'book');
            book.href = route('subject', {subject:name});
            const symbols = {Physics:'Φ', Mathematics:'∑', Chemistry:'χ', Geology:'◇', Botany:'❧', Zoology:'ζ', MDC:'⊕'};
            const symbol = element('span', symbols[name] || 'Aa', 'monogram');
            symbol.setAttribute('aria-hidden','true');
            book.append(symbol,element('strong',name),element('small',quantity(count)));
            shelf.append(book);
        }
    }
    if (get('books')) {
        const select = get('semester');
        semesters.forEach((ordinal,i) => select.add(new Option(ordinal+' semester',String(i+1))));
        select.value = String(semester);
        select.addEventListener('change', () => {
            semester = Number(select.value);
            history.replaceState(null,'',route(fromRoom ? 'study-room' : 'index',{})+'#subjects');
            drawBooks();
        });
        drawBooks();
        try {
            const saved = JSON.parse(localStorage.getItem('userRoomLibrary'));
            if (get('desk-library') && Array.isArray(saved) && saved.length) get('desk-library').textContent = saved.length+' saved in your library';
        } catch { /* Storage may be disabled. */ }
        return;
    }
    const other = params.get('course') === 'other' && !!get('results');
    const type = params.get('type');
    get('back-link').href = route(fromRoom ? 'study-room' : 'index',{})+'#subjects';
    get('context').textContent = other ? 'Course library' : 'B.Sc. · '+semesters[semester-1]+' semester';
    if (!other && !subject) {
        get('page-title').textContent = 'Choose a subject from the bookshelf';
        if (get('query')) { get('query').hidden = true; document.querySelector('.search-label').hidden = true; }
        return;
    }
    get('page-title').textContent = other ? 'Other course materials' : subject;
    document.title = get('page-title').textContent+' · M-EDUWORLD';
    if (get('types')) {
        const types = new Set([...standardTypes,...subjectRows.map(materialType)]);
        for (const name of types) {
            const card = element('a', undefined, 'type-card');
            addMaterialIcon(card, name);
            card.href = route('materials',{subject,type:name});
            card.append(element('strong',name),element('small',quantity(subjectRows.filter(item => materialType(item)===name).length)));
            get('types').append(card);
        }
        return;
    }
    if (!other) {
        get('back-link').href = route('subject',{subject});
        get('back-link').textContent = '← '+subject;
        get('context').textContent += ' · '+subject;
        get('page-title').textContent = type || 'All materials';
        document.title = get('page-title').textContent+' · '+subject+' · M-EDUWORLD';
    }
    let rows = other ? resourcesData.filter(item=>!bsc(item)) : subjectRows.filter(item=>!type || materialType(item)===type);
    function showResults() {
        const term = normal(get('query').value);
        const matches = rows.filter(item => normal([item.title,item.subject,item.type].join(' ')).includes(term));
        get('match-count').textContent = matches.length ? quantity(matches.length) :
            rows.length ? 'No matches. Try another search.' : 'No materials have been added here yet.';
        get('results').replaceChildren();
        for (const item of matches) {
            const card = element('article',undefined,'result');
            addMaterialIcon(card, materialType(item));
            card.append(element('small',item.subject+' · '+materialType(item)),element('h2',item.title));
            const linkInfo=window.eduMaterialReader?.urls(item.link);
            if (linkInfo) {
                const link = element('a',linkInfo.inline?'Read in app':'Open material ↗');
                link.href = linkInfo.original;
                if(linkInfo.inline)link.addEventListener('click',event=>{
                    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
                    if(window.eduMaterialReader.open(item,link))event.preventDefault();
                });
                else {link.target = '_blank'; link.rel = 'noopener noreferrer';}
                card.append(link);
            } else card.append(element('span','File not available yet'));
            if (fromRoom) {
                for (const [key,add,undo] of [['userRoomLibrary','Save to library','Remove from library'],['userRoomCompleted','Mark complete','Mark unread']]) {
                    const action = element('button');
                    const rows = () => JSON.parse(localStorage.getItem(key) || '[]');
                    const same = saved => saved.title === item.title && saved.subject === item.subject && saved.semester === item.semester;
                    function refresh() { action.textContent = rows().some(same) ? undo : add; }
                    action.onclick = () => {
                        const list = rows();
                        localStorage.setItem(key,JSON.stringify(list.some(same) ? list.filter(row => !same(row)) : [...list,item]));
                        refresh();
                    };
                    refresh();card.append(action);
                }
            }
            get('results').append(card);
        }
    }
    get('query').addEventListener('input',showResults);
    showResults();
    async function loadCloudMaterials(){
        if(other||!subject||!window.eduFetchMaterials)return;
        try{
            const cloud=await window.eduFetchMaterials({semester:semesters[semester-1]+' Sem',subject});
            const key=item=>normal(item.title)+'|'+item.link;
            const seen=new Set(rows.map(key));
            for(const item of cloud){
                if(type&&materialType(item)!==type)continue;
                const k=key(item);
                if(!seen.has(k)){seen.add(k);rows.push(item)}
            }
            if(cloud.length)showResults();
        }catch { /* Keep the existing public catalog if the cloud collection is unavailable. */ }
    }
    if(window.eduFetchMaterials)loadCloudMaterials();
    else window.addEventListener('edu-materials-ready',loadCloudMaterials,{once:true});
})();
