// Session flag for the HTML prototype. It contains no account credentials.
const forecastSession = {
  key: 'webforecast:demo-session',
  active() {
    try { if (sessionStorage.getItem(this.key) === '1') return true; } catch {}
    try { return localStorage.getItem(this.key) === '1'; } catch { return false; }
  },
  start(remember) {
    this.end();
    try {
      (remember ? localStorage : sessionStorage).setItem(this.key, '1');
      return true;
    } catch { return false; }
  },
  end() {
    try { sessionStorage.removeItem(this.key); } catch {}
    try { localStorage.removeItem(this.key); } catch {}
  },
  loginHref() {
    const inPages = location.pathname.includes('/pages/');
    const relative = inPages ? '../login.html' : 'login.html';
    return relative;
  }
};
if (document.currentScript?.hasAttribute('data-protected')) {
  const ensureSession = () => {
    if (!forecastSession.active()) location.replace(forecastSession.loginHref());
  };
  ensureSession();
  addEventListener('pageshow', ensureSession);
}
