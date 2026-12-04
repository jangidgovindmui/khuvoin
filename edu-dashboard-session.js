const signOutButton = document.getElementById('dashboardSignOut');
const signOutStatus = document.getElementById('dashboardSignOutStatus');

signOutButton?.addEventListener('click', async () => {
    if (signOutButton.disabled) return;
    signOutButton.disabled = true;
    signOutStatus.textContent = 'Signing out…';

    try {
        const [{ default: config }, app, sdk] = await Promise.all([
            import('./edu-auth-config.js'),
            import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
            import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js')
        ]);
        if (!config) throw new Error('Firebase config unavailable');
        const client = app.getApps().length ? app.getApp() : app.initializeApp(config);
        const auth = sdk.getAuth(client);
        await auth.authStateReady();
        await sdk.signOut(auth);
        try { sessionStorage.removeItem('meduworld.entry'); } catch {}
        location.replace(new URL('account.html?from=home', location.href).href);
    } catch {
        signOutStatus.textContent = 'Could not sign out. Please try again.';
        signOutButton.disabled = false;
    }
});
