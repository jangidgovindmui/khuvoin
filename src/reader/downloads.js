import { deleteDownload, listDownloads } from './offline-store.js';

const list = document.getElementById('downloads-list');
const empty = document.getElementById('downloads-empty');
const status = document.getElementById('download-status');
const retry = document.getElementById('downloads-retry');
const confirm = document.getElementById('download-confirm');
const detail = document.getElementById('download-confirm-detail');
const confirmStatus = document.getElementById('download-confirm-status');
const cancel = document.getElementById('download-cancel');
const remove = document.getElementById('download-delete');
const heading = document.querySelector('h1');

let downloads = [];
let requested;
let deleting = false;
let loadTicket = 0;

function makeEl(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
}

function fileDetails(file) {
    const fields = [file.subject, file.semester && ('Semester ' + file.semester)].filter(Boolean);
    const bytes = Number(file.size);
    if (Number.isFinite(bytes) && bytes > 0) {
        fields.push(bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.ceil(bytes / 1024) + ' KB');
    }
    if (file.savedAt) {
        const date = new Date(file.savedAt);
        if (!Number.isNaN(date.getTime())) {
            fields.push('Saved ' + date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }));
        }
    }
    return fields.join(' · ');
}

function askToRemove(file, trigger) {
    if (confirm.open) return;
    requested = { file, trigger };
    detail.textContent = 'Remove “' + file.title + '” from this device? You can download it again from the bookshelf.';
    confirmStatus.hidden = true;
    confirm.showModal();
}

function render() {
    const cards = downloads.map(file => {
        const card = makeEl('li', 'download-card');
        const icon = makeEl('span', 'download-file-icon', 'PDF');
        icon.setAttribute('aria-hidden', 'true');

        const description = makeEl('div');
        description.append(makeEl('h2', '', file.title), makeEl('small', 'download-meta', fileDetails(file)));

        const actions = makeEl('div', 'download-actions');
        const open = makeEl('a', 'download-btn download-btn-primary', 'Open PDF');
        const params = new URLSearchParams({ download: file.id, from: 'downloads' });
        open.href = './materials.html?' + params.toString();
        open.setAttribute('aria-label', 'Open PDF: ' + file.title);

        const trigger = makeEl('button', 'download-btn', 'Remove');
        trigger.type = 'button';
        trigger.setAttribute('aria-label', 'Remove download: ' + file.title);
        trigger.addEventListener('click', () => askToRemove(file, trigger));

        actions.append(open, trigger);
        card.append(icon, description, actions);
        return card;
    });
    list.replaceChildren(...cards);
    empty.hidden = downloads.length !== 0;
    status.textContent = downloads.length ? downloads.length + (downloads.length === 1 ? ' saved PDF' : ' saved PDFs') : '';
}

async function load() {
    const ticket = ++loadTicket;
    retry.hidden = true;
    status.textContent = 'Loading your downloads…';
    try {
        const items = await listDownloads();
        if (ticket !== loadTicket) return;
        downloads = Array.from(items)
            .filter(item => item && typeof item.id === 'string' && item.id);
        downloads.sort((a, b) => (new Date(b.savedAt).getTime() || 0) - (new Date(a.savedAt).getTime() || 0));
        downloads = downloads.map(file => ({ ...file, title: typeof file.title === 'string' && file.title.trim() ? file.title : 'PDF document' }));
        render();
    } catch {
        if (ticket !== loadTicket) return;
        empty.hidden = true;
        retry.hidden = false;
        status.textContent = 'Downloads could not be loaded. Try again.';
    }
}

retry.addEventListener('click', load);
cancel.addEventListener('click', () => confirm.close());
confirm.addEventListener('cancel', event => { if (deleting) event.preventDefault(); });
confirm.addEventListener('close', () => {
    const trigger = requested?.trigger;
    requested = undefined;
    if (trigger?.isConnected) trigger.focus();
    else heading?.focus();
});
remove.addEventListener('click', async () => {
    if (!requested || deleting) return;
    const file = requested.file;
    deleting = true;
    cancel.disabled = true;
    remove.disabled = true;
    confirmStatus.hidden = false;
    confirmStatus.textContent = 'Removing download…';
    try {
        await deleteDownload(file.id);
        downloads = downloads.filter(item => item.id !== file.id);
        render();
        status.textContent = 'Download removed from this device.';
        confirm.close();
    } catch {
        confirmStatus.textContent = 'Could not remove this download. Try again.';
    } finally {
        deleting = false;
        cancel.disabled = false;
        remove.disabled = false;
    }
});

window.addEventListener('pageshow', event => { if (event.persisted && !confirm.open) void load(); });
void load();
