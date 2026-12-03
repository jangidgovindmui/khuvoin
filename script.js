let filteredData = []; 
let visibleCount = 6;

window.filterResources = function() {
    visibleCount = 6;
    const data = (typeof resourcesData !== 'undefined') ? resourcesData : [];

    const searchInput = document.getElementById('materialSearch');
    const courseSelect = document.getElementById('courseFilter');
    const semSelect = document.getElementById('semFilter');
    const typeSelect = document.getElementById('typeFilter');
    const subjectSelect = document.getElementById('subjectFilter'); // FIX: Added subject element

    const searchText = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const selectedCourse = courseSelect ? courseSelect.value : 'all';
    const selectedSem = semSelect ? semSelect.value : 'all';
    const selectedType = typeSelect ? typeSelect.value : 'all';
    const selectedSubject = subjectSelect ? subjectSelect.value : 'all'; // FIX: Get subject value

    // Mobile sync
    if (document.getElementById('courseFilterMobile')) document.getElementById('courseFilterMobile').value = selectedCourse;
    if (document.getElementById('semFilterMobile')) document.getElementById('semFilterMobile').value = selectedSem;
    if (document.getElementById('typeFilterMobile')) document.getElementById('typeFilterMobile').value = selectedType;
    if (document.getElementById('subjectFilterMobile')) document.getElementById('subjectFilterMobile').value = selectedSubject; // FIX: Sync mobile select

    const filtered = data.filter(item => {
        const matchesSearch = !searchText || 
            (item.title && item.title.toLowerCase().includes(searchText)) ||
            (item.subject && item.subject.toLowerCase().includes(searchText));

        const matchesCourse = selectedCourse === 'all' || (item.course && item.course === selectedCourse);

        const matchesSem = selectedSem === 'all' || (item.semester && item.semester.toLowerCase() === selectedSem.toLowerCase());

        const itemType = item.type || '';
        const matchesType = selectedType === 'all' || (itemType.toLowerCase() === selectedType.toLowerCase());

        // FIX: Added case-insensitive matching for subject
        const itemSubject = item.subject || '';
        const matchesSubject = selectedSubject === 'all' || (itemSubject.toLowerCase() === selectedSubject.toLowerCase());

        return matchesSearch && matchesCourse && matchesSem && matchesType && matchesSubject;
    });

    filteredData = filtered;
    renderGrid(filtered);
};

function renderGrid(items) {
    const grid = document.getElementById('resourcesGrid');
    const noResults = document.getElementById('noResults');
    const loadMoreContainer = document.getElementById('loadMoreContainer');
    const loadMoreCount = document.getElementById('loadMoreCount');

    if (!grid) return;

    const oldCards = grid.querySelectorAll('.card');
    oldCards.forEach(card => card.remove());

    if (items.length === 0) {
        if (noResults) noResults.style.display = 'block';
        if (loadMoreContainer) loadMoreContainer.style.display = 'none';
        return;
    }

    if (noResults) noResults.style.display = 'none';
    const itemsToShow = items.slice(0, visibleCount);

    itemsToShow.forEach(item => {
        const card = document.createElement('div');
        card.className = 'card';

        let tagClass = 'tag-notes';
        const typeLower = (item.type || '').toLowerCase();
        if (typeLower.includes('pyq') || typeLower.includes('paper')) tagClass = 'tag-pyq';
        if (typeLower.includes('syllabus')) tagClass = 'tag-syllabus';
        if (typeLower.includes('series') || typeLower.includes('ows')) tagClass = 'tag-ows';
        if (typeLower.includes('practical') || typeLower.includes('file')) tagClass = 'tag-file';

        const targetLink = item.link || '#';

        card.innerHTML = `
            <div>
                <span class="card-tag ${tagClass}">${item.type || 'Material'}</span>
                <h3 class="card-title">
                    <a href="${targetLink}" target="_blank" rel="noopener noreferrer" class="card-title-link">${item.title || 'Untitled Resource'}</a>
                </h3>
                <div class="card-meta">
                    📍 ${item.course || 'N/A'} - ${item.semester || 'N/A'}<br>
                    📚 Subject: ${item.subject || 'General'}
                </div>
            </div>
            <div class="card-actions">
                <a href="${targetLink}" target="_blank" rel="noopener noreferrer" class="action-btn btn-view">View</a>
                <a href="${targetLink}" target="_blank" rel="noopener noreferrer" class="action-btn btn-download">Download</a>
            </div>
        `;
        if (!targetLink.trim() || targetLink === '#') {
            card.querySelector('.card-title').textContent = item.title;
            card.querySelector('.card-actions').textContent = 'Abhi uplabdh nahi';
        }
        grid.appendChild(card);
    });

    if (items.length > visibleCount) {
        if (loadMoreContainer) loadMoreContainer.style.display = 'block';
        if (loadMoreCount) loadMoreCount.innerText = `Showing ${itemsToShow.length} of ${items.length} items`;
    } else {
        if (loadMoreContainer) loadMoreContainer.style.display = 'none';
    }
}

window.loadMoreCards = function() {
    visibleCount += 6;
    renderGrid(filteredData);
};
window.addEventListener('DOMContentLoaded', () => {
    window.filterResources();
    document.getElementById('catalogue-total').textContent = resourcesData.length + ' resources';
    try {
        const library = JSON.parse(localStorage.getItem('userRoomLibrary'));
        if (Array.isArray(library) && library.length) {
            document.getElementById('desk-library').textContent = library.length + ' saved in your library';
        }
    } catch { /* Keep the default shortcut label if storage is unavailable. */ }
});
