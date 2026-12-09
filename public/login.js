const form = document.querySelector('#loginForm');
const errorBox = document.querySelector('#loginError');
const button = document.querySelector('#loginButton');

const requestedPath = new URLSearchParams(window.location.search).get('next') || '/';
const returnPath = requestedPath.startsWith('/') && !requestedPath.startsWith('//') ? requestedPath : '/';

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.textContent = '';
  button.disabled = true;
  button.textContent = 'Signing in...';
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: document.querySelector('#usernameInput').value,
        password: document.querySelector('#passwordInput').value,
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Sign in failed.');
    window.location.assign(returnPath);
  } catch (error) {
    errorBox.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Let's sign in";
  }
});
