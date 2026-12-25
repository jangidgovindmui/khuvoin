(() => {
    const semesters = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
    const params = new URLSearchParams(location.search);
    const inRoom = location.pathname.endsWith('/study-room.html');
    const fromRoom = inRoom || params.get('from') === 'study';
    const requestedAccess = params.get('access');
    let access = !fromRoom && ['free','paid'].includes(requestedAccess) ? requestedAccess : '';
    const preferred = inRoom ? parseInt(JSON.parse(localStorage.getItem('studyRoomUser') || '{}').semester,10) : 3;
    const requested = Number(params.get('sem') || preferred);
    let semester = requested >= 1 && requested <= semesters.length && Number.isInteger(requested) ? requested : 3;
    const baseSubjects = ['Physics', 'Mathematics', 'Chemistry', 'Botany', 'Zoology'];
    const standardTypes = ['Notes', 'Syllabus', 'Previous year questions', 'Practicals'];
    const normal = value => String(value || '').trim().toLowerCase();
    const bsc = item => normal(item.course) === 'b.sc';
    const hasLink = item => typeof item.link==='string' && /^(?:https:\/\/|\.\/|\/[^/])/i.test(item.link.trim());
    const inSemester = item => bsc(item) && normal(item.semester) === semesters[semester - 1] + ' sem';
    const paidItem = item => normal(item.access)==='paid';
    // Paid rows must be explicitly published. Their reader URLs are never used here.
    const visibleIn = item => paidItem(item) ? !fromRoom && access !== 'free' && item.status==='published' : access !== 'paid';
    const listable = item => paidItem(item) ? item.status==='published' : hasLink(item);
    function subjectNames() {
        const names = access==='paid' ? [] : [...(!fromRoom && typeof uorBscSubjects!=='undefined' ? uorBscSubjects : baseSubjects)];
        if (semester === 3 && access!=='paid') names.push('MDC');
        for (const item of resourcesData.filter(item=>inSemester(item)&&visibleIn(item)&&listable(item))) {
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
        return page + '.html?' + new URLSearchParams({sem: String(semester), ...(fromRoom ? {from:"study"} : {}), ...(access ? {access} : {}), ...fields});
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
    const subjectRows = resourcesData.filter(item => visibleIn(item) && inSemester(item) && normal(item.subject) === normal(subject));
    function drawBooks() {
        const shelf = get('books');
        shelf.replaceChildren();
        get('semester-caption').textContent = semesters[semester-1] + ' semester';
        const names = subjectNames();
        const feedback = get('material-filter-status');
        if (feedback) {
            feedback.hidden = !access;
            feedback.textContent = access==='paid'
              ? names.length ? 'Showing paid materials.' : 'No paid materials have been published for this semester yet.'
              : access==='free' ? 'Showing free materials.' : '';
        }
        for (const link of document.querySelectorAll('[data-material-filter]')) {
            const selected = access===link.dataset.materialFilter;
            link.setAttribute('aria-current',String(selected));
            link.href='index.html?'+new URLSearchParams({sem:String(semester),...(!selected ? {access:link.dataset.materialFilter} : {})})+'#subjects';
        }
        for (const name of names) {
            const count = resourcesData.filter(item => visibleIn(item) && listable(item) && inSemester(item) && normal(item.subject) === normal(name)).length;
            const book = element('a', undefined, 'book');
            book.href = !fromRoom && !baseSubjects.includes(name) && typeof uorBscSubjects!=='undefined' && uorBscSubjects.includes(name) ? 'catalogue.html?' + new URLSearchParams({area:'university',university:'University of Rajasthan',course:'B.Sc',period:'Semester '+semester,subject:name,...(access?{access}:{})}) : route('subject', {subject:name});
            const symbols = {Physics:'Φ', Mathematics:'∑', Chemistry:'χ', Botany:'❧', Zoology:'ζ', MDC:'⊕'};
            const symbol = element('span', symbols[name] || 'Aa', 'monogram');
            symbol.setAttribute('aria-hidden','true');
            book.append(symbol,element('strong',name),element('small',!fromRoom&&count===0&&typeof uorBscSubjects!=='undefined'&&uorBscSubjects.includes(name)?'Browse subject':quantity(count)));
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
        for (const link of document.querySelectorAll('[data-material-filter]')) {
            link.addEventListener('click', event => {
                if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                access = access===link.dataset.materialFilter ? '' : link.dataset.materialFilter;
                history.replaceState(null,'',route('index',{})+'#subjects');
                drawBooks();
                get('subjects')?.scrollIntoView();
            });
        }
        drawBooks();
        try {
            const saved = JSON.parse(localStorage.getItem('userRoomLibrary'));
            if (get('desk-library') && Array.isArray(saved) && saved.length) get('desk-library').textContent = saved.length+' saved in your library';
        } catch { /* Storage may be disabled. */ }
        return;
    }
    const materialsNav = get('materials-nav-context');
    const subjectNav = get('subject-nav-context');
    const topLink = (link,label,href) => {
        if (!link) return;
        link.textContent = label;
        link.href = href;
    };
    if(get('results')&&params.has('download')){
        topLink(materialsNav,'← Downloads','./downloads.html');
        return;
    }
    const other = params.get('course') === 'other' && !!get('results');
    const type = params.get('type');
    const bookshelf = route(fromRoom ? 'study-room' : 'index',{})+'#subjects';
    const subjectPage = subject && route('subject',{subject});
    topLink(subjectNav,'← Bookshelf',bookshelf);
    if (materialsNav) {
        if (!other && subjectPage) topLink(materialsNav,'← '+subject,subjectPage);
        else topLink(materialsNav,'← Bookshelf',bookshelf);
    }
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
            card.append(element('strong',name),element('small',quantity(subjectRows.filter(item => listable(item)&&materialType(item)===name).length)));
            get('types').append(card);
        }
        return;
    }
    if (!other) {
        get('context').textContent += ' · '+subject;
        get('page-title').textContent = type || 'All materials';
        document.title = get('page-title').textContent+' · '+subject+' · M-EDUWORLD';
    }
    let rows = other ? resourcesData.filter(item=>!bsc(item)&&visibleIn(item)) : subjectRows.filter(item=>!type || materialType(item)===type);
    function showResults() {
        const term = normal(get('query').value);
        const eligible=rows.filter(item=>paidItem(item) ? listable(item) : window.eduMaterialReader?.urls(item.link));
        const matches = eligible.filter(item => normal([item.title,item.subject,item.type].join(' ')).includes(term));
        get('match-count').textContent = matches.length ? quantity(matches.length) :
            eligible.length ? 'No matches. Try another search.' : 'No materials have been added here yet.';
        get('results').replaceChildren();
        for (const item of matches) {
            const card = element('article',undefined,'result');
            addMaterialIcon(card, materialType(item));
            card.append(element('small',item.subject+' · '+materialType(item)),element('h2',item.title));
            if (paidItem(item)) {
                const price = Number.isSafeInteger(item.price_paise) && item.price_paise>0
                    ? new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(item.price_paise/100) : '';
                card.append(element('span','Paid material'+(price?' · '+price:'')+' · Purchasing is not available yet.'));
                get('results').append(card);
                continue;
            }
            const reader=window.eduMaterialReader, linkInfo=reader?.urls(item.link);
            if (linkInfo) {
                card.classList.add('material-card-open');
                const actions=element('div',undefined,'material-card-actions');
                const open=element('button','Open','material-open');open.type='button';
                open.setAttribute('aria-label','Open '+item.title);
                open.onclick=()=>reader.open(item,open);
                card.onclick=event=>{if(!event.target.closest('button,a,input,select,textarea'))reader.open(item,open)};
                const save=element('button','Download','material-save');save.type='button';
                save.setAttribute('aria-label','Download '+item.title);
                const feedback=element('span',undefined,'material-download-status');feedback.setAttribute('role','status');
                save.onclick=async()=>{
                    save.disabled=true;save.textContent='Downloading…';feedback.textContent='';
                    try{const result=await reader.download(item);save.textContent='Downloaded';feedback.textContent=result.offlineReady?'Saved to Downloads on this device.':'PDF saved. Open it once from Downloads while online to finish preparing offline reading.'}
                    catch(e){save.disabled=false;save.textContent='Download';feedback.textContent=e?.message||'Could not download this file.'}
                };
                actions.append(open,save,feedback);card.append(actions);
            } else card.append(element('span','File not available in the reader.'));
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
    if(window.eduMaterialReader)showResults();
    else window.addEventListener('edu-material-reader-ready',showResults,{once:true});
    let openedRequested=false;
    function openRequested(){
        const wanted=params.get('open');if(!wanted||openedRequested||!window.eduMaterialReader)return;
        const item=rows.find(row=>!paidItem(row)&&normal(row.title)===normal(wanted)&&window.eduMaterialReader?.urls(row.link));
        if(item){openedRequested=window.eduMaterialReader.open(item,materialsNav||subjectNav);}
    }
    if(window.eduMaterialReader)openRequested();
    else window.addEventListener('edu-material-reader-ready',openRequested,{once:true});
    async function loadCloudMaterials(){
        if(other||access==='paid'||!subject||!window.eduFetchMaterials)return;
        try{
            const cloud=await window.eduFetchMaterials({semester:semesters[semester-1]+' Sem',subject});
            const key=item=>normal(item.title)+'|'+item.link;
            const seen=new Set(rows.map(key));
            for(const item of cloud){
                if(type&&materialType(item)!==type)continue;
                const k=key(item);
                if(!seen.has(k)){seen.add(k);rows.push(item)}
            }
            if(cloud.length){showResults();openRequested()}
        }catch { /* Keep the existing public catalog if the cloud collection is unavailable. */ }
    }
    if(window.eduFetchMaterials)loadCloudMaterials();
    else window.addEventListener('edu-materials-ready',loadCloudMaterials,{once:true});
})();
