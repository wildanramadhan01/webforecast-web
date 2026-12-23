const loginForm = document.getElementById('login-form');
const usernameField = document.getElementById('username');
const passwordField = document.getElementById('password');
const passwordToggle = document.getElementById('password-toggle');
const loginButton = loginForm.querySelector('[type="submit"]');
const errorMessage = document.getElementById('login-error');

const syncLogin = () => {
  loginButton.disabled = !usernameField.value.trim() || !passwordField.value;
  errorMessage.hidden = true;
};
loginForm.addEventListener('input', syncLogin);
syncLogin();
passwordToggle.addEventListener('click', () => {
  const show = passwordField.type === 'password';
  passwordField.type = show ? 'text' : 'password';
  passwordToggle.setAttribute('aria-pressed', String(show));
  passwordToggle.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
  document.getElementById('eye-slash').hidden = !show;
});
loginForm.addEventListener('submit', event => {
  event.preventDefault();
  if (loginButton.disabled || !loginForm.checkValidity()) return;
  if (!forecastSession.start(document.getElementById('remember').checked)) {
    errorMessage.textContent = 'Sesi tidak dapat disimpan. Aktifkan penyimpanan browser.';
    errorMessage.hidden = false;
    return;
  }
  passwordField.value = '';
  location.replace('index.html');
});
