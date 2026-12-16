(() => {
    const button = document.getElementById('public-install');
    const help = document.getElementById('public-install-help');
    if (!button || !help) return;
    const label = button.querySelector('span');
    const standalone = () => window.matchMedia?.('(display-mode: standalone)')?.matches || navigator.standalone === true;
    let offer;
    let installed = standalone();
    let busy = false;
    const show = (message) => {
        help.hidden = !message;
        help.textContent = message || '';
        button.setAttribute('aria-expanded', String(!!message));
    };
    const manual = () => {
        const ua = navigator.userAgent || '';
        if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1))
            return 'In Safari, open Share, tap Add to Home Screen, then Add.';
        if (/Macintosh/i.test(ua) && /Safari/i.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR/i.test(ua))
            return 'In Safari, choose File → Add to Dock, then Add.';
        if (/Android/i.test(ua))
            return 'Open this page in Chrome, then use the browser menu to choose Install app or Add to Home screen.';
        return 'Open this page in Chrome or Edge. Choose the install icon in the address bar, or look for Install in the browser menu.';
    };
    window.addEventListener('beforeinstallprompt', event => {
        if (installed) return;
        event.preventDefault();
        offer = event;
    });
    window.addEventListener('appinstalled', () => {
        installed = true;
        offer = null;
        button.disabled = true;
        label.textContent = 'App installed';
        show('Open M EDUWORLD from your device’s app list.');
    });
    button.hidden = installed;
    button.addEventListener('click', async () => {
        if (busy || installed) return;
        if (!offer) {
            show(help.hidden ? manual() : '');
            return;
        }
        const prompt = offer;
        offer = null;
        busy = true;
        show('');
        try {
            await prompt.prompt();
        } catch {
            show(manual());
        } finally {
            busy = false;
        }
    });
    if (!installed && 'serviceWorker' in navigator)
        navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
